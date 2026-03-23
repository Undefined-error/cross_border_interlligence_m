<template>
  <view class="keyBord_footer" :class="{ focused: getOverlayStatus }"
    :style="{ 'padding-bottom': (keyboardHeight) + 'rpx' }">
    <!-- Input area -->
    <view class="input-area">
      <image class="img" src="https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/star.svg"></image>
      <!-- Convert the object to a string -->
      <textarea :adjust-position="false" :auto-height="true" type="textarea" v-model="inputText"
        @keyup.enter="sendMsgFn" :placeholder-style="`color: #909fe98e; font-size: 30rpx;`" placeholder="有什么问题，问问AI吧"
        class="input-box" :style="{ padding: systemInfo.platform === 'ios' ? '0 20rpx' : '10rpx 20rpx' }" @focus="onFocus"
        @blur="onBlur" show-confirm-bar="{{false}}" />
    </view>

    <!-- 功能区域 -->
    <view class="handleArea">
      <view class="left">
        <!-- 深度思考-R1 -->
        <view class="item" :class="isActive({ name: '深度思考-R1' })" @click="clickType({ name: '深度思考-R1' })">
          <image class="img"
            :src="`https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/${getIsDeepThink ? 'blueJ' : 'ds'}.svg`">
          </image>
          <text>深度思考-R1</text>
        </view>
        <!-- 联网搜索 -->
        <view class="item" :class="isActive({ name: '联网搜索' })" @click="clickType({ name: '联网搜索' })">
          <image class="img"
            :src="`https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/${getIsOnline ? 'blueOnline' : 'net'}.svg`">
          </image>
          <text>联网搜索</text>
        </view>
        <!-- 文件 -->
        <view v-if="false" class="item"
          :class="isActive({ name: null, icon: 'https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/file.svg' })"
          @click="clickType({ name: null, icon: 'https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/file.svg' })">
          <image class="img" src="https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/file.svg">
          </image>
        </view>
      </view>
      <view class="right">
        <view class="send-button" v-if="![1, 3].includes(getAnserStatus)" @click="sendMsgFn">
          <image v-if="!inputText" class="sendStyle" src="/static/icon/sendBtn_0.svg" mode="widthFix"></image>
          <image v-else class="sendStyle" src="/static/icon/sendBtn_1.svg" mode="widthFix"></image>
        </view>
        <view class="send-button doing" v-else @click="stopMsg">
          <view style="width: 26rpx;height: 26rpx;background-color: white;border-radius: 6rpx;"></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { useAiQAStore } from '@/store/aiQA'
import { storeToRefs } from 'pinia';
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import TnIcon from '@/uni_modules/tuniaoui-vue3/components/icon/src/icon.vue';
const props = defineProps({
  title: String,
  changeTitle: Function
})

// 变量区域
const { getOverlayStatus, getIsDeepThink, getIsOnline, getAnserStatus } = storeToRefs(useAiQAStore())
const { setMsg, setOverlay, setDeepThink, setOnline, setStopMsg, setAnserStatus, setAssistantStatus } = useAiQAStore()
const inputText = ref('')
const keyboardHeight = ref(0)
const systemInfo = uni.getSystemInfoSync();
// 方法区域
function onFocus() {
  setOverlay(true)
}
function onBlur() {
  setOverlay(false)
}
function isActive(item) {
  if (item.name == '深度思考-R1') {
    return getIsDeepThink.value ? 'active' : ''
  } else if (item.name == '联网搜索') {
    return getIsOnline.value ? 'active' : ''
  } else {
    return ''
  }
}
function clickType(item) {
  if (item.name == '深度思考-R1') {
    setDeepThink(!getIsDeepThink.value)
  } else if (item.name == '联网搜索') {
    setOnline(!getIsOnline.value)
  }
}
function sendMsgFn({ question = '' } = {}) {
  if (!inputText.value && !question) {
    return uni.showToast({ title: '请输入内容', icon: 'none' })
  }
  if (props.title == "新的对话") {
    props.changeTitle(inputText.value)
  }
  setMsg(inputText.value || question)
  inputText.value = '';
  setAssistantStatus(true)
  setAnserStatus(getIsDeepThink.value ? 3 : 1);
}
function stopMsg() {
  setStopMsg();
  // 清空输入框
  inputText.value = '';
  // 关闭覆盖层
  setOverlay(false);
  // 关闭深度思考
  setDeepThink(false);
  // 关闭联网搜索
  setOnline(false);
  // 重置回答状态
  setAnserStatus(0);
  // 关闭动画
  setAssistantStatus(false)
}

// 监听键盘高度变化（小程序 & App 通用）
onShow(() => {
  uni.onKeyboardHeightChange(res => {
    const screenWidth = uni.getSystemInfoSync().windowWidth
    keyboardHeight.value = Math.round((res.height * 750) / screenWidth)
  })
})

// 使用 defineExpose 暴露方法
defineExpose({
  stopMsg,
  sendMsgFn,
});
</script>

<style lang="scss" scoped>
@use "./index.scss"
</style>