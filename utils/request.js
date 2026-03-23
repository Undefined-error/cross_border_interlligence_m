// import {
// 	getClientType
// } from '/utils/index'
function getPlainData(data) {
  if (typeof data === 'object' && data !== null && ('_rawValue' in data || '_value' in data)) {
    return data._rawValue || data._value
  }
  return data
}

export default (opts = {}, data = {}) => {
  if (!opts.url) {
    console.error('!url')
    return false
  }

  // if (opts.alone) {

  // }

  // const clientType = getClientType()
  const clientType = 'APP'

  // const urlBase = import.meta.env.VITE_APP_BASE_URL
  const urlBase = import.meta.env.VITE_APP_BASE_URL + ':' + import.meta.env.VITE_APP_BASE_PORT + import.meta.env.VITE_APP_BASE_API
  let url = opts.alone ? opts.url : urlBase + opts.url
  const targetStr = 'https://qhqie.com/e-station-api/oss/file/readMedia?objectKey='
  if (!opts.url.includes(targetStr)) {
    url = opts.alone ? opts.url : urlBase + opts.url
  } else {
    url = opts.url
  }
  const token = uni.getStorageSync('token')
  // console.log('token', token, opts.Accept)
  const method = opts.method || 'GET'
  const rawData = getPlainData(opts.data)
  const data1 = (data = JSON.stringify(rawData))
  const contentType = 'application/json; charset=UTF-8'
  const header = {
    Authorization: token,
    'X-Requested-With': 'XMLHttpRequest',
    Accept: opts.Accept || 'application/json',
    'Content-Type': contentType,
    'X-Client-Type': clientType
  }

  if (method === 'GET') {
    Reflect.deleteProperty(header, 'Accept')
    if (opts.params) {
      const queryString = Object.entries(opts.params)
        .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
        .join('&')
      if (queryString) {
        const separator = url.includes('?') ? '&' : '?'
        url += `${separator}${queryString}`
      }
    }
  }
  if (!token) {
    Reflect.deleteProperty(header, 'token')
  }

  const httpDefaultOpts = {
    url,
    data: data1,
    method,
    header,
    dataType: opts.Accept ? 'arraybuffer' : 'json'
  }
  // console.log('data', opts.data)
  const promise = new Promise((resolve, reject) => {
    // console.log('发起请求:', httpDefaultOpts) // 添加日志记录请求信息
    uni
      .request(httpDefaultOpts)
      .then(res => {
        if (res.statusCode == 401) {
          uni.$u.toast('账号被禁用或账号已被注销')
          // #ifndef MP-WEIXIN
          uni.$u.route('/pages/login/index')
          // #endif
          uni.removeStorageSync('token')
          uni.removeStorageSync('userInfo')
          uni.removeStorageSync('organizationList')
          uni.removeStorageSync('userId')
          return
        }
        let responseData = res.data
        if (!opts.Accept) {
          // 处理非二进制响应数据，保持原有逻辑
          responseData = res.data
          switch (responseData.code) {
            case 200:
              resolve(responseData)
              break
            case 401:
              uni.removeStorageSync('token')
              uni.removeStorageSync('userInfo')
              uni.removeStorageSync('organizationList')
              uni.removeStorageSync('userId')
              uni.$u.toast('您还未登录')
              // #ifndef MP-WEIXIN
              uni.$u.route('/pages/login/index')
              // #endif
              resolve(responseData)
              break
            case 500:
              if (responseData.msg) {
                uni.showToast({
                  title: responseData.msg,
                  icon: 'none'
                })
              }
              break
            case 601:
              resolve(responseData)
              break
            default:
              uni.showToast({
                title: '系统繁忙，请稍后重试',
                icon: 'none'
              })
              reject(responseData)
              break
          }
          return
        }

        resolve(responseData)
      })
      .catch(err => {
        console.log(err)
        uni.showToast({
          title: '系统繁忙，请稍后重试',
          icon: 'none'
        })
        reject('系统繁忙')
      })
  })
  return promise
}
