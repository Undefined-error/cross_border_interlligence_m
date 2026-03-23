export const getImageBase64 = objectKey => {
  return new Promise((resolve, reject) => {
    uni.request({
      url:
        import.meta.env.VITE_APP_BASE_URL +
        ':' +
        import.meta.env.VITE_APP_BASE_PORT +
        `/e-station-api/oss/file/readMedia?objectKey=${objectKey}`,
      method: 'GET',
      responseType: 'arraybuffer',
      success: res => {
        const base64Img = 'data:image/jpeg;base64,' + uni.arrayBufferToBase64(res.data)
        resolve(base64Img)
      },
      fail: err => {
        reject(err)
      }
    })
  })
}
