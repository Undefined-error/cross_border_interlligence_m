import request from '@/utils/request'

/**
 * 获取对话列表
 * @param data
 * @returns {*}
 */
export function getDialogueList(data) {
    return request({
        url: '/ai/dialogue/title/pc/list',
        method: 'get',
        params: data
    })
}

/**
 * 修改标题
 * @param data
 * @returns {*}
 */
export function updateDialogueTitle(data) {
    return request({
        url: '/ai/dialogue/title/pc/update',
        method: 'post',
        data
    })
}

/**
 * 删除对话
 * @param data
 * @returns {*}
 */
export function deleteDialogue(data) {
    return request({
        url: '/ai/dialogue/title/pc/delete',
        method: 'post',
        data
    })
}

/**
 * 列表详情
 * @param id
 * @returns {*}
 */
export function getInfo(id) {
    return request({
        url: `/ai/dialogue/title/pc/getInfo/${id}`,
        method: 'get',
    })
}