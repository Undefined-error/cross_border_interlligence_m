import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: uni.getStorageSync('token') || '',
    userInfo: uni.getStorageSync('userInfo') || {},
    safeTop: 0,
    safeBottom: 0
  }),
  actions: {
    setUserInfo(data) {
      this.userInfo = data
    },
    setToken(token) {
      this.token = token
    },
    logout() {
      this.token = ''
      this.userInfo = {}
      uni.removeStorageSync('token')
      uni.removeStorageSync('userInfo')
    }
  }
})
