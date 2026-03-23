import { defineStore } from 'pinia'
import { reactive, computed, ref } from 'vue'
import SocketService from '@/utils/websocketService'
import { aiMsgListSave } from '@/api/aiQA'

// 获取当前用户 ID 的帮助函数
const getUserId = () => {
  const user = uni.getStorageSync('userInfo')
  if (!user) return null
  return user.userId
}

export const useAiQAStore = defineStore('aiQA', () => {
  // —— State ——
  let socket = null                                  // WebSocket 实例
  const messages = reactive([])                      // 聊天消息列表
  const showOverlay = ref(false)                     // 是否显示遮罩
  const isDeepThink = ref(false)                     // 是否深度思考模式
  const isOnline = ref(false)                        // 是否在线模式
  const thinkTimeMap = new Map()                     // 记录思考开始时间的 Map
  const anserStatus = ref(0)                         // 回答状态：0 未回答 1 回答中 2 已回答 3 思考中
  const currentMsgListId = ref(null)                 // 当前消息列表在后端的 ID
  const assistantStatus = ref(true)                  // 辅助状态，可根据业务调整

  const userId = getUserId()                         // 获取用户 ID
  const SOCKET_URL = userId
    ? import.meta.env.VITE_APP_WSS_URL + userId     // 拼接 WebSocket 地址
    : null

  // 防抖：防止短时间内重复处理 'begin' 或 'end' 事件
  let lastBeginTimestamp = 0
  let lastEndTimestamp = 0

  // —— Getters ——
  const getMessages = computed(() => messages)
  const getOverlayStatus = computed(() => showOverlay.value)
  const getIsDeepThink = computed(() => isDeepThink.value)
  const getIsOnline = computed(() => isOnline.value)
  const getAnserStatus = computed(() => anserStatus.value)
  const getAssistantStatus = computed(() => assistantStatus.value)
  const getSocketStatus = computed(() => (socket?.isConnected || false))

  // —— 设置回答状态 ——
  function setAnserStatus(status) {
    const validStatuses = [0, 1, 2, 3]
    if (validStatuses.includes(status)) {
      anserStatus.value = status
    } else {
      console.warn(`无效的 anserStatus 值: ${status}`)
    }
  }

  // —— 消息处理入口 ——
  function handleMessage(data) {
    const now = Date.now()
    const last = messages[messages.length - 1]

    // 处理 'begin' 消息
    if (data.type === 'begin') {
      // 如果 1.5s 内重复，忽略
      if (now - lastBeginTimestamp < 1500) return
      lastBeginTimestamp = now
      handleBeginMessage()
      return
    }

    // 处理 'end' 消息
    if (data.type === 'end') {
      // 如果 1s 内重复，忽略
      if (now - lastEndTimestamp < 1000) return
      lastEndTimestamp = now

      // 严格检查：必须有上一条 assistant 消息
      if (!last || last.role !== 'assistant') {
        console.warn('收到 end，但没有可结束的 assistant 消息，忽略。')
        return
      }

      handleEndMessage(data, last)
      handleHistorySave()
      return
    }

    // 下面只处理 normal 类型，且必须是 assistant 的上下文
    if (!last || last.role !== 'assistant') return
    if (data.type === 'normal') {
      handleNormalMessage(data, last)
    }
  }

  // —— 处理 begin 阶段 ——
  function handleBeginMessage() {
    setAnserStatus(1)

    // 创建新的 assistant 消息对象
    const newMsg = {
      id: Date.now().toString(),     // 简单生成唯一 ID
      prompt: '',                     // 请求内容
      text: '',                       // 回复文本
      think: '',                      // 思考文本
      relLink: '',                    // 相关链接
      type: '',                       // 自定义类型
      role: 'assistant',             // 角色
      toolType: isDeepThink.value ? '正在思考中' : '无需思考',
      thinkDuration: null,            // 思考时长（秒）
      data_select: [],                // 可选数据
      isSavedHistory: false           // 是否已保存过历史
    }
    messages.push(newMsg)

    // 如果是深度思考模式，记录起始时间
    if (isDeepThink.value) {
      thinkTimeMap.set(newMsg.id, Date.now())
    }
  }

  // —— 处理 normal 阶段 ——
  function handleNormalMessage(data, last) {
    // 如果带有 think 字段，且当前处于思考中
    if (data.think && last.toolType === '正在思考中') {
      setAnserStatus(3)
      last.think += data.think
    }
    // 普通文本
    else if (data.text) {
      setAnserStatus(1)
      if (last.toolType === '无需思考') {
        // 无需思考直接拼接文本
        last.text += data.text
      } else {
        // 结束思考，计算时长
        const start = thinkTimeMap.get(last.id)
        if (start) {
          last.thinkDuration = Math.round((Date.now() - start) / 1000)
          thinkTimeMap.delete(last.id)
        }
        // 标记完成思考
        last.toolType = '已完成思考：' + last.thinkDuration + 's'
        last.text += data.text
      }
    }
  }

  // —— 处理 end 阶段 ——
  function handleEndMessage(data, last) {
    // 防护：last 不存在就跳过
    if (!last) {
      console.warn('handleEndMessage: last is undefined，跳过处理')
      return
    }

    setAnserStatus(2)
    // 如果仍在思考中，则先结束思考计时
    if (last.toolType === '正在思考中') {
      const start = thinkTimeMap.get(last.id)
      if (start) {
        last.thinkDuration = Math.round((Date.now() - start) / 1000)
        thinkTimeMap.delete(last.id)
      }
      last.toolType = '已完成思考：' + last.thinkDuration + 's'
    }
    // 最终文本以服务端 content 为准
    last.text = data.content || last.text
  }

  // —— 保存历史消息 ——
  async function handleHistorySave() {
    // 仅在已回答状态下保存一次
    if (getAnserStatus.value !== 2) return
    const last = messages[messages.length - 1]
    if (last.isSavedHistory) return

    // 准备参数
    const params = { msgList: getMessages.value }
    if (getMessages.value.length > 2) {
      params.id = currentMsgListId.value
    }

    // 调用后端接口保存
    const res = await aiMsgListSave(params)
    if (res?.code === 200) {
      currentMsgListId.value = res.msg || null
      last.isSavedHistory = true
    }
  }

  // —— 发送消息 ——
  function setMsg(content) {
    // 延迟创建 WebSocket 连接
    if (!socket && SOCKET_URL) setSocketReConnect()

    const tcpObj = {
      prompt: content,
      role: 'user',
      model: isDeepThink.value ? 'deepseek' : 'qwen-max',
      online: isOnline.value,
      file_names: []
    }
    messages.push(tcpObj)
    socket.send(tcpObj)
  }

  // —— 强制手动立马断开重连 ——
  function setSocketReConnect() {
    if (socket) {
      socket.close({ clearReconnect: true })
      socket._reconnect(false)
      console.log('已断开重连：', SOCKET_URL)
      return
    }

    if (!socket && SOCKET_URL) {
      socket = new SocketService(SOCKET_URL)
      socket.on('message', handleMessage)
    }
    console.log('连接地址：', SOCKET_URL)
  }

  // —— 重置对话 ——
  function setStopMsg() {
    setSocketReConnect()
    const lastIdx = messages.length - 1
    if (lastIdx >= 0 && messages[lastIdx].role === 'assistant') {
      const lastMsg = messages[lastIdx]
      if (lastMsg.toolType === '正在思考中') {
        const start = thinkTimeMap.get(lastMsg.id)
        if (start) {
          lastMsg.thinkDuration = Math.round((Date.now() - start) / 1000)
          thinkTimeMap.delete(lastMsg.id)
        }
        lastMsg.toolType = '已完成思考：' + lastMsg.thinkDuration + 's'
      }
      lastMsg.isEnded = true
    }
    setAnserStatus(2)
  }

  // —— 回显历史会话 ——
  function setHistory(msgList) {
    // 替换历史记录
    messages.length = 0
    msgList.forEach(msg => messages.push(msg))
  }

  // —— 设置遮罩状态 ——
  function setOverlay(status) {
    showOverlay.value = status
  }

  // —— 设置是否深度思考 ——
  function setDeepThink(status) {
    isDeepThink.value = status
  }

  // —— 设置是否联网 ——
  function setOnline(status) {
    isOnline.value = status
  }

  // —— 设置助手当前回答状态 ——
  function setAssistantStatus(status) {
    assistantStatus.value = status
  }

  // —— 暴露 Store 接口 ——
  return {
    getMessages,
    getOverlayStatus,
    getIsDeepThink,
    getIsOnline,
    getAnserStatus,
    getAssistantStatus,
    getSocketStatus,
    setMsg,
    setOverlay,
    setDeepThink,
    setOnline,
    setHistory,
    setStopMsg,
    setAnserStatus,
    setAssistantStatus,
    setSocketReConnect
  }
})
