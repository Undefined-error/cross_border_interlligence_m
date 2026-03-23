import { defineStore } from 'pinia'
import { ref, watch, nextTick } from 'vue'
import { useUserStore } from './userStore'
const userStore = useUserStore()
// import _, { get } from 'lodash'
import { jobBox } from '@/utils/jobs.js'

const hc = uni.getStorageSync('tcpConfig')
export const jobStore = defineStore('job', () => {
  const tcpConfig = ref(false)
  if (hc) {
    tcpConfig.value = JSON.parse(hc)
  }

  const jobKey = ref('')
  const jobName = ref('')
  const jobStep = ref(0)
  const jobEnd = ref(false)
  const jobConfig = ref({})
  const jobTitle = ref('')
  const socket = ref(null)
  const title = ref('')

  const historyList = ref([])

  const messageList = ref([])
  const msgId = ref('')
  const fileShow = ref(null)
  const upLoadFile = ref({})
  const receiveMsgNow = ref({ text: '', think: '' })

  const bindPage = ref(null)
  const leftBoxShow = ref(false)
  const isWaitingForResponse = ref(false)
  const streaming = ref(false)
  const isAutoScroll = ref(true)
  const deepThink = ref(false)
  const stopAi = ref(false)

  const thinkTime = ref(1)
  const timer = ref(null)

  const scrollLock = ref(false)
  const scrollLockGap = ref(0)

  const upLoadingState = ref(false)
  const onLine = ref(false)
  let userId = uni.getStorageSync('userInfo') ? uni.getStorageSync('userInfo')?.userId : false
  // console.log(userId, '---------------')

  const autoExpand = ref(true)
  const loading = ref(null)
  const loading_think = ref(false)
  const previewOpening = ref(false)

  const initWebSocket = async () => {
    // loading.value = ElLoading.service({
    //   lock: true,
    //   text: '链接初始化中...',
    //   background: 'rgba(0, 0, 0, 0.7)'
    // })
    uni.showLoading({
      title: '链接初始化中...',
      mask: true // 显示透明蒙层，防止触摸穿透
    })
    userId = uni.getStorageSync('userInfo') ? uni.getStorageSync('userInfo').userId : false
    // console.log(userId, '------------jobName')
    if (userId) {
      if (jobName.value) {
        const tcpJobForm = uni.getStorageSync('jobForm')
        if (!tcpConfig.value && tcpJobForm) {
          jobConfig.value = tcpConfig[jobName.value]
          // console.log(jobConfig.value, '------------jobConfig')
          uni.showToast({
            title: '当前为临时配置',
            icon: 'success',
            duration: 2000 // 显示2秒
          })
        } else {
          jobConfig.value = jobBox[jobName.value]
          // console.log(jobConfig.value, '------------jobConfig')
        }
      }
      // socket.value = new WebSocket(import.meta.env.VITE_APP_WSS_URL + jobName.value + userId)
      socket.value = uni.connectSocket({
        url: import.meta.env.VITE_APP_WSS_URL + jobName.value + userId,
        success: () => {
          // receiveMsg()
          console.log('WebSocket 连接创建成功')
          // closeLoading()
        },
        fail: err => {
          // receiveMsg()
          console.error('WebSocket 连接失败:', err)
          // closeLoading()
        }
      })

      messageList.value.push({
        role: 'user',
        prompt: jobConfig.value?.systems
      })

      linkBroken()

      socket.value.onOpen(() => {
        receiveMsg()
        console.log(socket.value, '------------初始化socket')
        closeLoading()
      })
    } else {
      closeLoading()

      // socket.value = new WebSocket(import.meta.env.VITE_APP_WSS_URL + jobName.value + '1881640412410544128')
      // uni.showModal({
      //   title: '提示',
      //   content: '您尚未登录请先登录',
      //   showCancel: false, // 不显示取消按钮
      //   success: function (res) {
      //     if (res.confirm) {
      //       uni.navigateTo({
      //         url: '/pages/login/index'
      //       })
      //       closeLoading()
      //     }
      //   }
      // })
      return
    }
  }

  const receiveMsg = () => {
    console.log('receiveMsg执行了')

    socket.value.onMessage(async event => {
      const response = JSON.parse(event.data)
      // console.log(response, '------------response')

      if (response?.text?.startsWith('报错啦') || response?.text === 'end') {
        uni.showToast({
          title: '系统繁忙,请稍后再试',
          icon: 'error',
          duration: 2000 // 显示2秒
        })
        streaming.value = false
        isWaitingForResponse.value = false
        jobEnd.value = true
        clearInterval(timer.value)
        timer.value = null

        messageList.value.push({
          role: 'assistant',
          text: '系统繁忙,请稍后再试',
          type: 'end',
          jobStep: jobStep.value,
          toolType: `已停止思考 (共耗时${thinkTime.value}秒)`
        })
        return
      } else {
        response.role = 'assistant'
        response.relLink = response.data
        response.jobStep = jobStep.value
        if (response.data_select) {
          try {
            messageList.value[messageList.value.length - 1].data_select = response.data_select
          } catch (error) {
            uni.showToast({
              title: error,
              icon: 'error',
              duration: 2000 // 显示2秒
            })
          }
        }

        if (!streaming.value) {
          streaming.value = true
          messageList.value.push(response)
          if (messageList.value[messageList.value.length - 1].role == 'assistant') {
            messageList.value[messageList.value.length - 1].text = ''
            messageList.value[messageList.value.length - 1].think = ''
          }

          timer.value = setInterval(() => {
            thinkTime.value++
            messageList.value[messageList.value.length - 1].toolType = `深度思考中 (已耗时${thinkTime.value}秒)`
          }, 1000)
        } else {
          if (response.type === 'end') {
            messageList.value[messageList.value.length - 1].think = convertToFootnotesFromIndex(
              messageList.value[messageList.value.length - 1],
              'think'
            )
            messageList.value[messageList.value.length - 1].text = convertToFootnotesFromIndex(
              messageList.value[messageList.value.length - 1],
              'text'
            )
            footnotes.value = new Map()
            console.log(messageList.value)
            clearInterval(timer.value)
            timer.value = null
            messageList.value[messageList.value.length - 1].toolType = `已完成思考 (共耗时${thinkTime.value}秒)`
            messageList.value[messageList.value.length - 1].type = `end`
            thinkTime.value = 1
            streaming.value = false
            isWaitingForResponse.value = false
            jobEnd.value = true
            // sessionSave()
            // scrollToBottom()
          } else if (response.type === 'normal' || response.type === 'citation') {
            // closeLoading()
            // console.log(response)
            if (response.think) {
              let tcpObj = { ...messageList.value[messageList.value.length - 1] }
              if (response.type === 'citation') {
                tcpObj.think += `[==${response.ref_number}==] `
              } else {
                tcpObj.think += response.think
              }
              tcpObj.type = response.type
              messageList.value[messageList.value.length - 1] = tcpObj
            }

            if (response.text) {
              let tcpObj = { ...messageList.value[messageList.value.length - 1] }
              if (response.type === 'citation') {
                tcpObj.text += `[==${response.ref_number}==] `
              } else {
                tcpObj.text += response.text
              }
              messageList.value[messageList.value.length - 1] = tcpObj
            }
            scrollToBottom()
          }
        }
      }
    })
  }

  const linkBroken = () => {
    socket.value.onError(() => {
      uni.showToast({
        title: '连接已断开哦',
        duration: 2000 // 显示2秒
      })
      isWaitingForResponse.value = false
      closeLoading()
      uni.showModal({
        title: '提示',
        content: '链接断开,是否重新连接？',
        success: function (res) {
          if (res.confirm) {
            initWebSocket()
          } else if (res.cancel) {
            stopAi.value = true
          }
        }
      })
    })
    socket.value.onClose(() => {
      if (stopAi.value) {
        console.log('WebSocket连接已关闭')
        isWaitingForResponse.value = false
        closeLoading()
        initWebSocket()

        if (messageList.value.length > 0) {
          if (messageList.value[messageList.value.length - 1].role == 'assistant') {
            messageList.value[messageList.value.length - 2].toolType = '已中止会话'
          }
          messageList.value[messageList.value.length - 1].toolType = '已中止会话'
          console.log(messageList.value, '已中止会话')
        }
        stopAi.value = false
      } else {
        isWaitingForResponse.value = false
        closeLoading()
      }
    })
  }

  const sendMsg = async msgText => {
    console.log(msgText, 'msgText')
    if (!socket.value) {
      await initWebSocket()
    }

    if (socket.value?.readyState == '3') {
      await initWebSocket()
    }

    if (!msgText) {
      uni.showToast({
        title: ' 输入有问题哦',
        duration: 2000 // 显示2秒
      })
      return
    }

    if (isWaitingForResponse.value) {
      uni.showToast({
        title: '请稍等，上一条消息正在处理中，稍后再试发送消息哦。',
        duration: 2000 // 显示2秒
      })
      stopSession()
      return
    }
    let tcpObj = {}

    try {
      tcpObj = {
        prompt: msgText + jobConfig.value.steps[jobStep.value].promptWords,
        role: 'user',
        model: jobConfig.value.steps[jobStep.value].think ? 'deepseek' : 'qwen-max',
        online: jobConfig.value.steps[jobStep.value].online,
        file_names: [],
        jobStep: jobStep.value
      }
    } catch (error) {
      return
    }
    jobEnd.value = false
    autoExpand.value = true
    isWaitingForResponse.value = true

    const tcpHistory = historyCollate()
    if (tcpHistory) {
      tcpObj.history = tcpHistory
    }

    if (JSON.stringify(upLoadFile.value) !== '{}') {
      tcpObj.file_names = [upLoadFile.value.file_name]
    }
    console.log(tcpObj.prompt.trim() == '')

    if (tcpObj.prompt.trim() == '' && tcpObj.file_names.length == 0) {
      uni.showToast({
        title: '请输入内容',
        duration: 2000 // 显示2秒
      })
      isWaitingForResponse.value = false
      return
    } else if (tcpObj.prompt.trim() == '' && tcpObj.file_names && tcpObj.file_names?.length > 0) {
      tcpObj.prompt = '请帮我分析一下文件内容'
    }

    if (messageList.value.length == 0) {
      title.value = msgText
    }
    console.log(socket.value?.readyState, 'socket.value?.readyState')

    if (socket.value?.readyState == '1') {
      const data = JSON.stringify(tcpObj)
      socket.value.send({ data })
      if (JSON.stringify(upLoadFile.value) !== '{}') {
        tcpObj.fileType = upLoadFile.value.fileType
      }
      messageList.value.push(tcpObj)
      upLoadFile.value = {}
      // 加载动画
      loading_think.value = true
      isAutoScroll.value = true
      scrollToBottom()
    } else {
      uni.showToast({
        title: '报错啦, 请重新问一下问题或者联系管理员！',
        duration: 2000 // 显示2秒
      })

      if (JSON.stringify(upLoadFile.value) !== '{}') {
        tcpObj.fileType = upLoadFile.value.fileType
      }
      messageList.value.push(tcpObj)
    }
  }

  const stopSession = () => {
    if (socket.value) {
      isWaitingForResponse.value = false
      streaming.value = false
      stopAi.value = true
      thinkTime.value = 1
      if (timer.value) {
        clearInterval(timer.value)
        timer.value = null
      }
      socket.value.close(1000, '客户端主动断开')
    }
  }

  const historyCollate = () => {
    if (messageList.value.length >= 1) {
      let history = messageList.value
      let historyArr = []
      history.forEach(item => {
        if (item.toolType == '已中止会话') {
          return false
        } else {
          if (item.role == 'user') {
            const tcpObj = {
              role: 'user',
              content: item.prompt
            }
            if (item.file_names) {
              if (item.file_names.length > 0) {
                tcpObj.file_names = item.file_names
                tcpObj.content = item.prompt
              }
            }
            historyArr.push(tcpObj)
          } else {
            historyArr.push({
              role: 'assistant',
              content: item.text
            })
          }
        }
      })
      return historyArr
    } else {
      return false
    }
  }

  const footnotes = ref(new Map())

  function convertToFootnotesFromIndex(tcpObj, type) {
    const currentMessage = tcpObj
    const dataSelect = currentMessage?.data_select || []
    let context

    if (type == 'text') {
      context = currentMessage.text
    } else if (type == 'think') {
      context = currentMessage.think
    }

    const newText = context.replace(/\[==(\d+)==\]/g, (match, indexStr) => {
      console.log(match, '---------match')

      const index = parseInt(indexStr, 10)
      const arrayIndex = index - 1

      const footnoteContent = dataSelect[arrayIndex]?.file_name ? dataSelect[arrayIndex]?.file_name : dataSelect[arrayIndex]?.title

      console.log(footnoteContent, '---------footnoteContent')

      if (!footnotes.value.has(index) && dataSelect[arrayIndex].file_name) {
        console.log('---------footnoteContent1')

        footnotes.value.set(
          index,
          ` [^${index}]: [[${index}] ${footnoteContent}](${
            import.meta.env.VITE_APP_PREVIEW_FILE +
            '/preview/onlinePreview?url=' +
            encodeURIComponent(
              uni.arrayBufferToBase64(
                String.fromCharCode(
                  ...new TextEncoder().encode(import.meta.env.VITE_APP_FILE_STORAGE + '/workspace/all/' + footnoteContent)
                )
              )
            )
          })`
        )
      } else if (!footnotes.value.has(index) && dataSelect[arrayIndex].file_names) {
        console.log('---------footnoteContent2')

        footnotes.value.set(
          index,
          ` [^${index}]: [[${index}] ${footnoteContent}](${
            import.meta.env.VITE_APP_PREVIEW_FILE +
            '/preview/onlinePreview?url=' +
            encodeURIComponent(
              uni.arrayBufferToBase64(
                String.fromCharCode(
                  ...new TextEncoder().encode(
                    import.meta.env.VITE_APP_FILE_STORAGE + '/workspace/all/' + dataSelect[arrayIndex].file_names[0]
                  )
                )
              )
            )
          })`
        )
      } else if (!footnotes.value.has(index)) {
        console.log('---------footnoteContent3')
        footnotes.value.set(index, ` [^${index}]: [[${arrayIndex + 1}] ${footnoteContent}](${dataSelect[arrayIndex].link})`)
      }

      return `[^${index}]`
    })

    const sortedFootnotes = Array.from(footnotes.value.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([_, content]) => content)

    // console.log(`${newText}\n\n${sortedFootnotes.join('\n')}`)
    // if (type == 'text') {
    //   return `${newText}\n\n${sortedFootnotes.join('\n')}`
    // } else {
    //   return `${newText}`
    // }
    return `${newText}\n\n${sortedFootnotes.join('\n')}`
  }

  const changeLeftBox = () => {
    leftBoxShow.value = !leftBoxShow.value
  }

  const closeLoading = () => {
    try {
      uni.hideLoading()
    } catch (error) {}

    if (loading_think.value) {
      loading_think.value = false
    }
  }

  const scrollToBottom = () => {
    // console.log(isAutoScroll.value, bindPage.value, '---------scrollToBottom')
    if (isAutoScroll.value && bindPage.value) {
      nextTick(() => {
        const container = bindPage.value
        container.scrollTop = container.scrollHeight
        console.log(bindPage.value, container.scrollTop, container.scrollHeight, '---------scrollToBottom')
      })
    }
  }

  const initData = async () => {
    stopSession()

    // setTimeout(() => {
    isWaitingForResponse.value = false
    streaming.value = false
    isAutoScroll.value = true
    stopAi.value = false
    thinkTime.value = 1

    title.value = ''
    historyList.value = []
    messageList.value = []
    msgId.value = ''
    // }, 500)
  }

  const reset = () => {
    jobName.value = ''
    jobStep.value = 0
    jobConfig.value = {}
    jobTitle.value = ''
    socket.value = null
    title.value = ''

    initData()
  }

  watch(
    () => onLine.value,
    newVal => {
      console.log(newVal, '监听onLine')
    }
  )

  watch(
    () => tcpConfig.value,
    newVal => {
      console.log(newVal, '监听tcpConfig')
      uni.setStorageSync('tcpConfig', JSON.stringify(newVal))
    }
  )

  return {
    tcpConfig,
    jobName,
    jobKey,
    jobEnd,
    jobStep,
    jobTitle,
    socket,
    msgId,
    title,
    timer,
    messageList,
    isWaitingForResponse,
    onLine,
    deepThink,
    leftBoxShow,
    historyList,
    bindPage,
    upLoadFile,
    isAutoScroll,
    autoExpand,
    loading_think,
    previewOpening,
    reset,
    initWebSocket,
    initData,
    changeLeftBox,
    sendMsg,
    stopSession
  }
})
