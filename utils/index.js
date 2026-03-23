import { fileIcon_64_Record } from './configure'
import { shareUrl } from '@/api/user'
//  #ifdef H5
import wx from 'weixin-js-sdk'
// #endif
//获取图片资源
export function readMedia(buckets) {
  const imgUrl = import.meta.env.VITE_BASE_API + '/oss/file/readMedia?objectKey=' + buckets

  return buckets && buckets != '' ? imgUrl : false
}

//获取图片资源_临时
export function readMedia_D(buckets) {
  return 'https://www.qhqie.com' + import.meta.env.VITE_API_PREFIX + '/oss/file/readMedia?objectKey=' + buckets
}

// 判断当前用户平台
export const getClientType = () => {
  const systemInfo = uni.getSystemInfoSync()
  const platform = systemInfo.platform
  const browserName = systemInfo.browserName
  // 因为ios 微信直接打开链接 请求的是App 目前先写死

  const alipay = true

  if (alipay) {
    // #ifdef H5
    return 'H5'
    // #endif
  }

  if (alipay) {
    // #ifdef MP-WEIXIN
    return 'WECHAT'
    // #endif
  }

  if (alipay) {
    // #ifdef APP
    return 'APP'
    // #endif
  }

  // 根据平台判断类型

  // if (browserName || browserName != '') {
  //   return 'H5' // 在浏览器环境
  // } else if (platform === 'mp-weixin') {
  //   return 'WECHAT' // 在微信小程序环境
  // } else if (platform === 'mp-alipay') {
  //   return 'ALIPAY' // 在支付宝小程序环境
  // } else if (platform === 'ios' || platform === 'android') {
  //   return 'APP' // 在 iOS 或 Android App 上
  // } else {
  //   return 'H5' // 未知平台
  // }
}

// 格式化字节大小
export function convertBytes(bytes) {
  if (!bytes || bytes === 0) {
    return '0 B'
  }
  const kb = bytes / 1024
  const mb = bytes / (1024 * 1024)
  const gb = bytes / (1024 * 1024 * 1024)
  if (gb >= 1) {
    return `${gb.toFixed(2)} GB`
  } else if (mb >= 1) {
    return `${mb.toFixed(2)} MB`
  } else if (kb >= 1) {
    return `${kb.toFixed(2)} KB`
  } else {
    return `${bytes} B`
  }
}

// 判断当前用户平台
export const getClientType_D = () => {
  const systemInfo = uni.getSystemInfoSync()
  const platform = systemInfo.platform
  const browserName = systemInfo.browserName
  // 根据平台判断类型

  if (browserName || browserName != '') {
    return 'H5' // 在浏览器环境
  } else if (platform === 'mp-weixin') {
    return 'WECHAT' // 在微信小程序环境
  } else if (platform === 'mp-alipay') {
    return 'ALIPAY' // 在支付宝小程序环境
  } else if (platform === 'ios' || platform === 'android') {
    return 'APP' // 在 iOS 或 Android App 上
  } else {
    return 'UNKOWN' // 未知平台
  }
}

//获取头像 没有则返回默认头像
export function getCoverAvatar(avatar) {
  return avatar ? readMedia(avatar) : false
}

// 时间转换函数
export function formatTime(dateStr, type = '/', dataType = 'YYYY-MM-DD') {
  if (!dateStr) return
  let date = new Date(dateStr)
  let formattedDate = undefined
  if (dataType == 'YYYY-MM-DD') {
    let year = date.getFullYear()
    let month = date.getMonth() + 1 // getMonth() 返回的月份是从0开始的
    let day = date.getDate()
    month = month < 10 ? '0' + month : month
    day = day < 10 ? '0' + day : day
    formattedDate = `${year}${type}${month}${type}${day}`
  } else if (dataType == 'YYYY-MM-DD HH:mm') {
    let year = date.getFullYear()
    let month = date.getMonth() + 1 // getMonth() 返回的月份是从0开始的
    let day = date.getDate()
    let hours = date.getHours()
    let minutes = date.getMinutes()
    month = month < 10 ? '0' + month : month
    day = day < 10 ? '0' + day : day
    hours = hours < 10 ? '0' + hours : hours
    minutes = minutes < 10 ? '0' + minutes : minutes
    formattedDate = `${year}${type}${month}${type}${day} ${hours}:${minutes}`
  } else if (dataType == 'YYYY-MM-DD HH:mm:ss') {
    let year = date.getFullYear()
    let month = date.getMonth() + 1 // getMonth() 返回的月份是从0开始的
    let day = date.getDate()
    let hours = date.getHours()
    let minutes = date.getMinutes()
    let seconds = date.getSeconds()
    month = month < 10 ? '0' + month : month
    day = day < 10 ? '0' + day : day
    hours = hours < 10 ? '0' + hours : hours
    minutes = minutes < 10 ? '0' + minutes : minutes
    seconds = seconds < 10 ? '0' + seconds : seconds
    formattedDate = `${year}${type}${month}${type}${day} ${hours}:${minutes}:${seconds}`
  }
  // console.log(formattedDate, 'formattedDate')

  return formattedDate
}

// 对比传入日期
export function isBeforeToday(dateStr) {
  let today = new Date()
  today.setHours(0, 0, 0, 0)
  let date = new Date(dateStr)
  // console.log(date < today)

  return date < today
}

//去除html标签和实体字符
export function removeHtmlTagsAndEntities(str) {
  // 去除 HTML 标签
  let text = str.replace(/<\/?[^>]+(>|$)/g, '')
  // 去除 HTML 实体
  text = text.replace(/&[^;]+;/g, '')
  return text
}

//选择文件类型的图标(下载)
export function getFileIcon(mimeType) {
  console.log(mimeType)

  switch (mimeType) {
    case 'application/x-zip-compressed':
    case 'application/zip':
    case 'application/x-zip':
    case 'zip':
      return fileIcon_64_Record.zip
    case 'application/pdf':
    case 'pdf':
      return fileIcon_64_Record.pdf
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    case 'application/vnd.ms-word':
    case 'application/msword':
    case 'docx':
    case 'doc':
      return fileIcon_64_Record.word
    case 'application/vnd.ms-excel':
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
    case 'xlsx':
    case 'xls':
      return fileIcon_64_Record.xsl
    case 'application/x-rar-compressed':
    case 'application/x-compressed':
    case 'application/vnd.rar':
    case 'application/octet-stream':
      return fileIcon_64_Record.rar
    case 'application/vnd.ms-powerpoint':
      return fileIcon_64_Record.ppt
    case 'application/vnd.openxmlformats-officedocument.presentationml.presentation':
      return fileIcon_64_Record.ppt
    default:
      return fileIcon_64_Record.other
  }
}
// suffix
export function getFileSuffix(mimeType) {
  console.log(mimeType)

  switch (mimeType) {
    case 'application/x-zip-compressed':
    case 'application/zip':
    case 'application/x-zip':
      return '.zip'
    case 'application/pdf':
      return '.pdf'
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    case 'application/vnd.ms-word':
    case 'application/msword':
      return '.word'
    case 'application/vnd.ms-excel':
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
      return '.xsl'
    case 'application/x-rar-compressed':
    case 'application/x-compressed':
    case 'application/vnd.rar':
    case 'application/octet-stream':
      return '.rar'
    case 'application/vnd.ms-powerpoint':
      return '.ppt'
    case 'application/vnd.openxmlformats-officedocument.presentationml.presentation':
      return '.ppt'
    default:
      return false
  }
}

// 时间转换函数  带小时和分钟
export function newTimeStr(dateStr, type = '/') {
  if (!dateStr) return
  let date = new Date(dateStr)
  let year = date.getFullYear()
  let month = ('0' + (date.getMonth() + 1)).slice(-2)
  let day = ('0' + date.getDate()).slice(-2)
  let hour = ('0' + date.getHours()).slice(-2)
  let minute = ('0' + date.getMinutes()).slice(-2)
  let newTime = year + '-' + month + '-' + day + ' ' + hour + ':' + minute
  return newTime
}

export function toShare(id, type = 'normal') {
  let shareLink
  if (type == 'maneuver') {
    shareLink = `${import.meta.env.VITE_BASE_URL}/pagesA/articleDetail/index?id=${id}&type=${type}`
  } else if (type == 'link') {
    shareLink = id
  } else {
    shareLink = import.meta.env.VITE_BASE_URL + '/pagesA/articleDetail/index?id=' + id
  }
  uni.setClipboardData({
    data: shareLink,
    success: function () {
      if (type == 'link') {
        uni.$u.toast('已复制链接,请在浏览器中打开')
      } else {
        uni.$u.toast('已复制链接')
      }
    },
    fail: function () {
      uni.$u.toast('链接复制失败')
    }
  })
}

export function getENVIR() {
  let text = 'App'
  // #ifdef H5
  let ua = navigator.userAgent.toLowerCase()
  if (ua.match(/MicroMessenger/i) == 'micromessenger') {
    wx.miniProgram.getEnv(res => {
      if (res.miniprogram) {
        //小程序环境
        text = 'wx'
      } else {
        //微信环境
        text = 'noWxH5'
      }
    })
  } else {
    // 其他浏览器
    text = 'noWx'
  }
  console.log(text, '------text')
  // #endif

  // #ifdef MP-WEIXIN
  text = 'wx'
  // #endif

  return text
}

export const setShareConfig = async config => {
  // '5832d656-e1c5-4ff1-8850-6d448ce4391a' --生产
  // '0154a494-d283-4906-8e29-41038469902d' --测试

  const keyUrl = 'https://qhqie.com/resources/logo/logo.png'
  const urlStr = encodeURIComponent(location.href.split('#')[0])
  const shareConfig = {
    title: config?.title ?? '深圳·前海e站通',
    link: config?.path ? import.meta.env.VITE_BASE_URL + config?.path : import.meta.env.VITE_BASE_URL + '/pages/home/index',
    imgUrl: config?.imageUrl ? config?.imageUrl : keyUrl,
    desc: config?.desc ?? '要出海,找前海 要出海,到前海'
  }
  // 配置默认的全局分享内容
  const configureWeChatShare = () => {
    // 配置默认的全局分享内容
    wx.updateAppMessageShareData(shareConfig)
    wx.updateTimelineShareData(shareConfig)
  }
  const shareUrlRes = await shareUrl(urlStr)
  // console.log(shareUrlRes, '--------------------shareUrlRes')
  if (shareUrlRes.code === 200) {
    const res = shareUrlRes.data
    wx.config({
      // debug: true,
      debug: false,
      appId: res.appid,
      timestamp: res.timestamp,
      nonceStr: res.noncestr,
      signature: res.signature,
      jsApiList: ['updateAppMessageShareData', 'updateTimelineShareData']
    })
    wx.ready(() => {
      configureWeChatShare()
    })
    wx.error(err => {
      console.error('微信 JS-SDK 配置失败:', err)
    })
  }
}

//点击量获取用户平台
export const getClientTypeHis = () => {
  const alipay = true
  if (alipay) {
    // #ifdef H5
    return 'H5'
    // #endif
  }

  if (alipay) {
    // #ifdef MP-WEIXIN
    return 'MINI'
    // #endif
  }

  if (alipay) {
    // #ifdef APP
    return 'APP'
    // #endif
  }
}

export const pageCurrentUrl = () => {
  let pages = getCurrentPages()
  let currentPage = pages[pages.length - 1]
  return currentPage.route
}

//富文本上传图片视频
export const editorFile = fileUrl => {
  let url = import.meta.env.VITE_BASE_API
  return new Promise(resolve => {
    uni.uploadFile({
      url: url + '/oss/file/wangEditorMedia',
      filePath: fileUrl,
      name: 'file',
      header: {
        Authorization: 'Bearer ' + uni.getStorageSync('token').data,
        'X-Client-Type': getClientType()
      },
      formData: {},
      success(res) {
        let data = JSON.parse(res.data)
        if (data.code == 200) {
          resolve(data.fileName)
        }
      },
      fail(err) {
        console.log(err, '------err')
      }
    })
  })
}

//获取线上静态资源地址
export function readMediaAssets(buckets) {
  const imgUrl = import.meta.env.VITE_BASE_API + '/oss/file/media/assets/' + buckets
  return buckets && buckets != '' ? imgUrl : false
}

let timeout = null

/**
 * 防抖原理：一定时间内，只有最后一次操作，再过wait毫秒后才执行函数
 *
 * @param {Function} func 要执行的回调函数
 * @param {Number} wait 延时的时间
 * @param {Boolean} immediate 是否立即执行
 * @return null
 */
export function debounce(func, wait = 500, immediate = false) {
  // 清除定时器
  if (timeout !== null) clearTimeout(timeout)
  // 立即执行，此类情况一般用不到
  if (immediate) {
    const callNow = !timeout
    timeout = setTimeout(() => {
      timeout = null
    }, wait)
    if (callNow) typeof func === 'function' && func()
  } else {
    // 设置定时器，当最后一次操作后，timeout不会再被清除，所以在延时wait毫秒后执行func回调方法
    timeout = setTimeout(() => {
      typeof func === 'function' && func()
    }, wait)
  }
}

//外链跳转
export const linkUrl = (url, slogan = '链接复制成功') => {
  // #ifdef APP-PLUS
  plus.runtime.openURL(url)
  // #endif
  // #ifdef H5
  window.open(url, '_blank', 'noopener=yes,noreferrer=yes')
  // #endif
  // #ifdef MP-WEIXIN
  uni.setClipboardData({
    data: url,
    success: () => {
      uni.$u.toast(slogan)
    }
  })
  // #endif
}

// 拆分url后的参数
export const splitUrl = (url, reUrl) => {
  console.log(url, '--------splitUrl')
  const urlArr = url.split('?')
  const urlParams = urlArr[1].split('&')
  const paramsObj = {}
  urlParams.forEach(item => {
    const arr = item.split('=')
    paramsObj[arr[0]] = arr[1]
  })
  for (let key in paramsObj) {
    if (paramsObj[key].trim() !== '') {
      reUrl += `${key}=${paramsObj[key]}&`
    }
  }
  return reUrl
}

// PC端链接重定向到站内地址输出
export const linkRedirect = url => {
  // 截取域名后的所有内容
  const reg = url.replace(/(http|https):\/\/[^/]+/, '')
  let reUrl
  // 匹配到 文章
  const articleDetailReg = /articleDetail/
  // 匹配到 需求
  const demandDetailReg = /demand\/detail/
  // 匹配到 活动
  const eventInvitationDetailReg = /eventInvitationDetail/
  // 匹配到 服务
  const serviceMallDetailReg = /serviceMall\/detail/
  // 匹配到 精选资源
  const handpickDetailReg = /handpick\/detail/
  // 匹配到 专家
  const expertAdviceDetailReg = /expertAdvice_page\/detail/
  // 匹配到 企业主页
  const organizationReg = /home/
  // 匹配到 organization_detail
  const organizationDetailReg = /organization_detail/

  console.log(articleDetailReg.test(reg))

  // 调用正则匹配各关键字

  if (articleDetailReg.test(reg)) {
    reUrl = '/pagesA/articleContent/index?'
    const reUrlStr = splitUrl(url, reUrl)
    uni.navigateTo({
      url: reUrlStr
    })
  } else if (demandDetailReg.test(reg)) {
    reUrl = '/pagesB/demandDetail/index?'
    const reUrlStr = splitUrl(url, reUrl)
    uni.navigateTo({
      url: reUrlStr
    })
  } else if (eventInvitationDetailReg.test(reg)) {
    reUrl = '/pagesA/articleDetail/index?'
    const reUrlStr = splitUrl(url, reUrl) + '&type=maneuver'
    uni.navigateTo({
      url: reUrlStr
    })
  } else if (serviceMallDetailReg.test(reg)) {
    reUrl = '/pagesC/mallDetail/index?'
    const reUrlStr = splitUrl(url, reUrl)
    uni.navigateTo({
      url: reUrlStr
    })
  } else if (handpickDetailReg.test(reg)) {
    reUrl = '/pagesA/articleContent/index?'
    const reUrlStr = splitUrl(url, reUrl) + '&type=6'
    uni.navigateTo({
      url: reUrlStr
    })
  } else if (expertAdviceDetailReg.test(reg)) {
    reUrl = '/pagesA/overseasExpertList/expertDetail?'
    const reUrlStr = splitUrl(url, reUrl)
    uni.navigateTo({
      url: reUrlStr
    })
  } else if (organizationReg.test(reg)) {
    reUrl = '/pagesC/companyHome/index?'
    const reUrlStr = splitUrl(url, reUrl)
    uni.navigateTo({
      url: reUrlStr
    })
  } else if (organizationDetailReg.test(reg)) {
    reUrl = '/pagesC/companyHome/index?'
    // const reUrlStr = splitUrl(url, reUrl)
    const urlArr = url.split('?')
    const urlParams = urlArr[1].split('&')
    const paramsObj = {}
    urlParams.forEach(item => {
      const arr = item.split('=')
      paramsObj[arr[0]] = arr[1]
    })

    if (paramsObj.type == '1') {
      uni.navigateTo({
        url: '/pagesA/articleContent/components/articleVideo?id' + paramsObj.id + '&type=1'
      })
    } else if (paramsObj.type == '2') {
      uni.navigateTo({
        url: '/pagesA/articleContent/components/articleCase?id' + paramsObj.id + '&type=2'
      })
    } else if (paramsObj.type == '3') {
      uni.navigateTo({
        url: '/pagesA/articleContent/components/articleEasy?id' + paramsObj.id + '&type=3'
      })
    } else if (paramsObj.type == '4') {
      uni.navigateTo({
        url: '/pagesA/articleContent/components/articleCase?id' + paramsObj.id + '&type=4'
      })
    }
  }

  console.log(url, reg, '--------linkRedirect')

  // return resUrl
}

/* 对比版本号1.0.0 */
export const compareVersions = (v1, v2) => {
  const arr1 = v1.split('.').map(Number)
  const arr2 = v2.split('.').map(Number)
  for (let i = 0; i < Math.max(arr1.length, arr2.length); i++) {
    const num1 = arr1[i] || 0
    const num2 = arr2[i] || 0
    if (num1 > num2) {
      return 1
    } else if (num1 < num2) {
      return -1
    }
  }
  return 0
}

/*** 新开窗口预览文件
 * @param {String} fileName 文件名称
 *
 */
export function openWindowPreviewFile(fileName, fileKey) {
  const domainName = import.meta.env.VITE_BASE_EXTERNAL
  let fileUrl = `${domainName}/e-station-api/oss/file/read/${fileName}?objectKey=${fileKey}`
  uni.redirectTo({
    url:
      `${domainName}/preview/onlinePreview?url=` +
      encodeURIComponent(uni.arrayBufferToBase64(String.fromCharCode(...new TextEncoder().encode(fileUrl))))
  })
}
//判断文件安全类型
export function checkFileTypeSafe(fileType) {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/jpg',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-powerpoint',
    'application/vnd.mspowerpoint',
    'application/mspowerpoint',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-word',
    'application/vnd.msword',
    'application/msword',
    'application/vnd.ms-excel',
    'application/vnd.msexcel',
    'application/msexcel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/openxmlformats-officedocument.spreadsheetml.sheet',
    'application/pdf'
  ]
  if (allowedTypes.includes(fileType)) {
    return true
  } else {
    return false
  }
}

//价格整理万元
export const priceSorting = num => {
  return num / 10000
}
