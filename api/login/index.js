import request from '@/utils/request.js'

// 发送登录验证码
export function sendLoginCode(phoneNumber) {
  return request({
    url: `/sms/sendCode`,
    method: 'GET',
    params: {
      zoneCode: '+86',
      type: 1,
      phoneNumber
    }
  })
}
// 验证码登录
export function loginByPhone(data) {
  return request({
    url: '/ai/loginByPhone',
    method: 'POST',
    data
  })
}

// 退出
export function logout() {
  return request({
    url: '/logout',
    method: 'POST'
  })
}
