import request from '@/utils/request.js'

// 获取首页内容
export function getArticleList(data) {
  return request({
    url: '/ai/article/list',
    method: 'POST',
    data: data
  })
}

export function readMediaAssets(data) {
  return request({
    url: `https://qhqie.com/e-station-api/oss/file/readMedia?objectKey=${data}`,
    method: 'GET',
    Accept: 'application/octet-stream'
  })
}

// http://localhost:5555/e-station-api/ai/article/detail
export function getArticleDetail(data) {
  return request({
    url: '/ai/article/detail?id=' + data,
    method: 'get'
  })
}
