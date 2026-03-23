import request from '@/utils/request'

/**
 * 保存AI对话标题
 * @param {Object} data - 对话数据
 * @param {number} data.id - 对话ID
 * @param {Array} data.msgList - 消息列表
 * @param {Array} data.msgList[].data_select - 数据选择
 * @param {string} data.msgList[].model - 模型名称
 * @param {boolean} data.msgList[].online - 在线状态
 * @param {string} data.msgList[].prompt - 提示词
 * @param {string} data.msgList[].role - 角色
 * @param {string} data.msgList[].text - 文本内容
 * @param {string} data.msgList[].think - 思考内容
 * @param {string} data.msgList[].tool - 工具
 * @param {string} data.msgList[].toolType - 工具类型
 * @returns {Promise} 返回保存结果的Promise对象
 */
export function aiMsgListSave(data) {
    return request({
      url: '/ai/dialogue/title/pc/save',
      method: 'POST',
      data
    })
  }