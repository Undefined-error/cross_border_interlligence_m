<template>
  <tn-notify ref="notifyRef" :offset-top="statusHeight" />
  <view class="bg"></view>
  <view class="nav-bar" ref="headerRef">
    <!-- <view class="nav-bar-tip">
      <view class="nav-bar-left">
        <view class="iconfont icon-back" @click="goBack">
          <image src="/static/icon/toBack.svg"></image>
        </view>
      </view>
      <view class="nav-bar-title">{{ jobBox.jobTitle }}</view>
      <view class="nav-bar-right"></view>
    </view> -->

    <topNavbar :title="jobBox.jobTitle" :useHandleLeftClick="true" @leftClick='goBack'></topNavbar>
    <view class="input-box" v-if="stepIndex != 2">
      <SecurityZone />
      <view class="paddingTop" style="padding-top: 40rpx;"></view>
      <view class="input-content iconfont">
        <!-- <text class="input-text">我的职业是研究员，帮我写一篇关于2025年2月宏观金融月度监控报告的研究报告。</text> -->
        <tn-input v-model="clueStr" :placeholder="'\ue722 输入创作主题'" height="150" type="textarea" :border="false" />
      </view>
      <view class="input-actions">
        <view class="search-btn" @click="polish">
          <image src="/static/icon/touch.svg" mode="aspectFit" style="width: 24rpx;height: 42rpx;margin-top: 4rpx;">
          </image>
          <text class="search-text">
            润色
          </text>
        </view>
        <view style="color:#666" v-if="thinkTime > 0">已深度思考{{ thinkTime }}s</view>
        <view style="color:#666" v-else>{{ syllabusItem?.toolType }}</view>
      </view>
    </view>
  </view>
  <!-- <view class="input-box-zw" v-if="stepIndex != 2" style="height: 30px;  background-color: #f5f5f5;"></view> -->
  <view class="report-container" v-if="stepIndex != 2">
    <view class="syllabusBox" v-if="jobBox.jobEnd">
      <view class="textbox">
        <mp-html :content="md.render(shiftStr(syllabusItem?.text), { msgContext: syllabusItem })" />
      </view>
    </view>

    <view class="waitting" v-else>
      <tn-loading show animation color="#666" />
      <view>&nbsp;&nbsp;请耐心等待</view>
    </view>
  </view>

  <scroll-view class="message-list" :scroll-top="scrollViewTop" @scroll="handleScroll"
    :scroll-y="syllabusItem?.text && !jobBox.isWaitingForResponse || stepIndex == 2" v-if="stepIndex == 2"
    :style="{ height: scrollViewHeight + 'px', prosition: 'fixed', top: mtHeight + 'px', background: '#f5f5f5' }">
    <view class="conclusionsMain" v-if="stepIndex == 2">
      <SecurityZone />
      <view class="paddingTop" style="padding-top: 60rpx;"></view>

      <view class="tip" :class="{ active: !inOpen }">
        <image src="/static/icon/starIcon.svg" class="tipIcon"></image><text>已深度思考 <text class="thinkTip">{{ thinkTime
        }}s</text></text>
        <view class="foldBtn" @click="inOpen = !inOpen">
          <image src="/static/icon/toBack.svg" :class="{ active: !inOpen }"></image>
        </view>
      </view>
      <view ref="conclusionsItemBox" class="conclusions">
        <view class="thinkBox" v-if="inOpen">
          <view class="stopBit">
            <view class="stopBit_icon"></view>
            <view class="stopBit_text"></view>
          </view>
          <view class="thinkContext">
            <mp-html :content="md.render(shiftStr(conclusions.think), { msgContext: conclusions })" />
          </view>
        </view>

        <view class="textbox">
          <mp-html :content="md.render(shiftStr(conclusions.text), { msgContext: conclusions })" />
        </view>
        <SecurityZone position="bottom" />
        <view class="paddingTop" style="padding-top: 60rpx;"></view>

      </view>
    </view>
  </scroll-view>

  <view class="bottom-actions" ref="footerRef">
    <view class="action-left">
      <view class="action-item" @click="copyBtn">
        <view class="action-icon">
          <image src="/static/icon/copy.svg" alt="Refresh" />
        </view>
        <view class="action-text">复制</view>
      </view>
      <!-- <view class="action-item">
          <text class="action-icon">&#xe615;</text>
          <text class="action-text">分享</text>
        </view> -->
    </view>
    <view class="action-right">
      <view class="refresh-btn" @click="sendMsg" v-if="stepIndex == 1">
        <view class="refresh-icon">
          <image src="/static/icon/again.svg" alt="Refresh" />
        </view>
      </view>
      <view class="generate-btn" @click="writing">
        <text class="generate-text">{{ stepIndex == 2 ? '重新生成' : '基于大纲生成文档' }}</text>
      </view>
    </view>
  </view>

</template>

<script setup>
import { ref, watch, nextTick, onMounted, computed } from 'vue';
import { jobStore } from '@/store/jobStore.js'
const jobBox = jobStore()
import markDownIt from '../markDownConfig'
import mpHtml from 'mp-html/dist/uni-app/components/mp-html/mp-html'; // 导入 mp-html 组件
import topNavbar from '@/components/topNavbar.vue'
import SecurityZone from '@/components/securityZone.vue';

const md = markDownIt
const stepIndex = ref(1)
const inOpen = ref(true)
// 计算属性
const mtHeight = computed(() => {
  return stepIndex.value !== 2 ? 30 : 0
})
const autoScrollEnabled = ref(true); // 默认开启自动滚动
const headerRef = ref(null); // 头部 ref
const footerRef = ref(null); // 底部 ref
const scrollViewHeight = ref(0); // scroll-view 计算出的高度
const scrollViewTop = ref(50); // scroll-view 的 scroll-top 值
const notifyRef = ref()
const clueStr = ref(jobBox.jobTitle)
const timer = ref(null)
const thinkTime = ref(0)
const statusHeight = ref(0)

const goBack = () => {
  uni.switchTab({
    url: '/pages/toolboxes/index/index'
  })
};

const syllabusItem = ref({})
const conclusions = ref({})

function extractTextFromMarkdown(markdownText) {
  if (typeof markdownText !== 'string') {
    console.error("输入必须是一个字符串");
    return "";
  }

  // 移除标题标记 (例如: ###, ####)
  let text = markdownText.replace(/#+\s*/g, "");

  // 移除列表标记 (例如: - )
  text = text.replace(/^\s*-\s*/gm, "");

  // 移除可能存在的空行
  text = text.replace(/^\s*[\r\n]+/gm, "");

  return text.trim();
}
const shiftStr = (val) => {
  if (!val) return ''
  return val.toString().replace(/<br>/g, '\n')
}

const copyBtn = () => {
  if (jobBox.isWaitingForResponse) {
    uni.showToast({
      title: '请等待生成完成',
      icon: 'none',
      duration: 2000
    })
    return
  }
  let data
  if (stepIndex.value == 2) {
    data = conclusions.value.text
  } else {
    data = syllabusItem.value.text
  }

  uni.setClipboardData({
    data: extractTextFromMarkdown(data),
    success: function () {
      uni.showToast({
        title: '复制成功',
        icon: 'success',
        duration: 2000
      });
    }
  });
}

// 计算 scroll-view 高度的方法
const calculateScrollViewHeight = () => {
  uni.getSystemInfo({
    success: (res) => {
      const screenHeight = res.windowHeight;
      const query = uni.createSelectorQuery();
      query.select('.nav-bar').boundingClientRect();
      query.select('.bottom-actions').boundingClientRect();

      query.exec((data) => {
        const headerHeight = data[0] ? data[0].height : 0;
        const footerHeight = data[1] ? data[1].height : 0;
        // 计算 scroll-view 的高度
        // #ifndef MP-WEIXIN
        scrollViewHeight.value = screenHeight - headerHeight - footerHeight;
        // #endif

        // #ifdef MP-WEIXIN
        scrollViewHeight.value = screenHeight - headerHeight * .3 - footerHeight * .3;
        // #endif
      });
    }
  });
};

const handleScroll = (e) => {
  const { scrollTop, scrollHeight, clientHeight } = e.detail;
  // 用户距离底部的距离
  // 
  let distanceToBottom
  distanceToBottom = scrollHeight - scrollTop - scrollViewHeight.value;

  // 判断用户是否手动向上滚动超过一定阈值（比如 100px）
  if (distanceToBottom > 50) {
    autoScrollEnabled.value = false; // 取消自动滚动
  } else {
    autoScrollEnabled.value = true; // 用户已经在底部，可以继续自动滚动
  }
  // #ifndef MP-WEIXIN
  scrollViewTop.value = scrollTop
  // #endif

  // #ifndef MP-WEIXIN
  if (scrollViewTop.value < scrollTop) {
    scrollViewTop.value = scrollTop
  }
  // #endif
}


// 滚动到底部的方法
const scrollToBottom = (toZero = false) => {
  if (!autoScrollEnabled.value) return; // 用户手动滚动中，不自动滚动
  const query = uni.createSelectorQuery();

  if (!toZero) {
    nextTick(() => {
      query.select('.message-list').boundingClientRect(contentRect => {
        if (contentRect) {
          scrollViewTop.value += 50; // 设置 scroll-top 为内容总高度
        }
      }).exec();
    })
  } else {
    nextTick(() => {
      query.select('.message-list').boundingClientRect(contentRect => {
        scrollViewTop.value = 0; // 设置 scroll-top 为内容总高度
      }).exec();
    })
  }
};

const setTimer = () => {
  thinkTime.value = 1
  timer.value = setInterval(() => {
    thinkTime.value++
  }, 1000)
}

const closeTimer = () => {
  clearInterval(timer.value)
}

const stop = () => {
  clearInterval(timer.value)
}


const polish = () => {
  if (!clueStr.value || clueStr.value == '') {
    notifyRef.value?.show({
      msg: '输入内容不能为空',
      type: 'warning',
    })
    return
  }
  if (jobBox.isWaitingForResponse) {
    notifyRef.value?.show({
      msg: '请等待当前输出完成',
      type: 'warning',
    })
    return
  } else {
    nextTick(() => {
      stepIndex.value = 0
      jobBox.$patch({ jobStep: '0' })
      jobBox.sendMsg(clueStr.value)
    })
  }
}

const sendMsg = () => {
  scrollToBottom(true)
  setTimeout(() => {
    if (jobBox.isWaitingForResponse) {
      stop()
    } else {
      if (!clueStr.value || clueStr.value == '') {
        notifyRef.value?.show({
          msg: '输入内容不能为空',
          type: 'warning',
        })
        return
      }
      nextTick(() => {
        // jobBox.$patch({ bindPage: syllabusItemBox.value })
        stepIndex.value = 1
        jobBox.$patch({ jobStep: '1' })
        jobBox.sendMsg(clueStr.value)
        autoScrollEnabled.value = true
      })
    }
    jobBox.$patch({ jobTitle: clueStr.value })
    setTimer()
  })

}


const writing = () => {
  console.log(syllabusItem.value.text, 'writing');

  if (jobBox.isWaitingForResponse) {
    notifyRef.value?.show({
      msg: '请等待当前输出完成',
      type: 'warning',
    })
  } else {
    stepIndex.value = 2
    jobBox.$patch({ jobStep: '2' })
    jobBox.sendMsg(syllabusItem.value.text)
    setTimeout(() => {
      calculateScrollViewHeight()
      autoScrollEnabled.value = true
    })
    setTimer()
  }
}


watch(
  () => jobBox.messageList,

  (newVal, oldVal) => {
    if (syllabusItem.value && newVal[newVal.length - 1]?.type == 'end') {
      closeTimer()
    }

    if (stepIndex.value == 1) {
      syllabusItem.value = newVal[newVal.length - 1]
      // scrollToBottom()
    } else if (stepIndex.value == 0) {
      clueStr.value = newVal[newVal.length - 1].text
    } else if (stepIndex.value == 2) {
      conclusions.value = newVal[newVal.length - 1]
      scrollToBottom()
    }
  },
  { immediate: true, deep: true }
)

// watch(
//   // isWaitingForResponse
//   () => jobBox.jobEnd,
//   (newVal, oldVal) => {
//     if (newVal) {
//       // scrollToBottom()
//       syllabusItem.text = '服务繁忙请稍后再试'
//     }
//   },
//   { deep: true }
// )

onMounted(() => {
  calculateScrollViewHeight()

  uni.getSystemInfo({
    success: function (res) {
      statusHeight.value = parseInt(res.statusBarHeight, 10)
    }
  });
})

</script>

<style lang="scss" scoped>
@import '@/static/iconfont/iconfont.css';

.uni-textarea-placeholder {
  color: #4d6bfe !important;
  font-size: 28rpx;
}

.bg {
  background-color: #f5f5f5;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: -1;
  height: 100vh;
}


.report-container {
  display: flex;
  flex-direction: column;
  //min-height: 100vh;
  background-color: #f5f5f5;
  font-family: PingFang SC, Helvetica Neue, Arial, sans-serif;
}

/* 导航栏样式 */
.nav-bar {
  position: sticky;
  top: 0;
  z-index: 100;

  .nav-bar-tip {
    display: flex;
    align-items: center;
    height: 44px;
    padding: 0 16px;
    background-color: #fff;

    .nav-bar-left {
      width: 24px;
      margin-top: 6rpx;

      .icon-back {
        image {
          width: 32rpx;
          height: 32rpx;
        }

      }
    }

    .nav-bar-title {
      flex: 1;
      text-align: center;
      font-size: 18px;
      font-weight: 500;
      margin: 6rpx 0;

      // 单行溢出省略号
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .nav-bar-right {
      width: 24px;
    }
  }
}



/* 报告描述 */
.syllabusBox {
  margin: 0 auto;
  margin-top: 12rpx;
  margin-bottom: 160rpx;
  padding: 2rpx 36rpx 36rpx;
  width: 92%;
  background: #fff;
  border-radius: 12rpx;

  view.textbox {
    padding-top: 12px;
  }


}

.waitting {
  width: 82%;
  margin: 0 auto;
  height: 50vh;
  // background: rgba(#4d6bfe, .8);
  margin-top: 32rpx;
  color: #666;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8rpx;
}

.report-description {
  padding: 16px;
  background-color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;

  .description-text {
    flex: 1;
    font-size: 16px;
    line-height: 1.5;
    color: #333;
  }

  .edit-btn {
    color: #666;
    font-size: 14px;
    margin-left: 8px;
  }
}

/* 思考进度 */
.thought-progress {
  margin: 8px 16px;
  padding: 12px 16px;
  background-color: #fff;
  border-radius: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;

  &-left {
    display: flex;
    align-items: center;

    .thought-icon {
      font-size: 18px;
      margin-right: 8px;
    }

    .thought-text {
      font-size: 14px;
      color: #333;
    }

    .thought-count {
      margin-left: 8px;
      font-size: 14px;
      color: #666;
    }
  }

  .thought-arrow {
    font-size: 16px;
    color: #999;
  }
}

/* 提示信息 */
.hint-box {
  margin: 0 16px 16px;
  padding: 12px 16px;
  background-color: #fff;
  border-radius: 8px;

  .hint-text {
    font-size: 14px;
    line-height: 1.5;
    color: #666;
  }
}

/* 标题输入框 */
.title-input {
  margin: 0 16px;
  padding: 12px 16px;
  background-color: #fff;
  border-radius: 8px;
  display: flex;
  align-items: center;

  .title-label {
    font-size: 14px;
    font-weight: 500;
    color: #333;
  }

  .title-content {
    flex: 1;
    font-size: 14px;
    color: #333;
  }
}

/* 报告大纲 */
.outline-section {
  margin: 16px;

  .outline-item {
    margin-bottom: 16px;
    background-color: #fff;
    border-radius: 8px;
    overflow: hidden;
  }

  .outline-header {
    padding: 12px 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #f0f0f0;

    .outline-title {
      font-size: 16px;
      font-weight: 500;
      color: #333;
    }

    .outline-actions {
      display: flex;
      align-items: center;

      .action-minus,
      .action-plus {
        font-size: 18px;
        color: #999;
        padding: 0 6px;
      }
    }
  }

  .outline-subitem {
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .subitem-header {
      padding: 12px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .subitem-title {
        font-size: 15px;
        color: #333;
      }

      .subitem-actions {
        display: flex;
        align-items: center;

        .action-minus,
        .action-plus {
          font-size: 18px;
          color: #999;
          padding: 0 6px;
        }
      }
    }
  }

  .content-points {
    padding: 0 16px 12px;

    .content-point {
      display: flex;
      margin-bottom: 8px;

      &:last-child {
        margin-bottom: 0;
      }

      .point-number {
        margin-right: 4px;
        color: #333;
        font-size: 14px;
      }

      .point-text {
        flex: 1;
        font-size: 14px;
        line-height: 1.5;
        color: #333;
      }
    }
  }

  .add-title-input {
    margin: 16px 0;
    padding: 12px 16px;
    background-color: #fff;
    border-radius: 8px;
    border: 1px solid #e0e0e0;

    .title-input-field {
      width: 100%;
      height: 40px;
      font-size: 14px;
      color: #333;
      border: none;
      outline: none;
    }

    .input-hint {
      font-size: 12px;
      color: #999;
    }
  }

  .add-section-btn {
    margin-top: 16px;
    height: 48px;
    background-color: #fff;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;

    .add-icon {
      font-size: 20px;
      color: #4080ff;
      margin-right: 8px;
    }

    .add-text {
      font-size: 14px;
      color: #4080ff;
    }
  }
}

view.conclusionsMain {
  padding: 12rpx;
  margin-bottom: 160rpx;
  background: #fff;

  view.tip {
    width: 100%;
    padding: 12px 8px;
    font-size: 36rpx;
    font-weight: 600;
    color: #333;
    background: #F5F6FA;
    border-bottom: #e6e1e1 1px solid;
    display: flex;
    align-items: center;
    position: relative;

    &.active {
      border-radius: 16rpx;
      border-bottom: none;

    }

    .foldBtn {
      position: absolute;
      right: 12rpx;
      top: 50%;
      transform: translateY(-50%);

      image {
        width: 32rpx;
        height: 32rpx;
        transform: rotate(270deg);
        transition: all .3s;
      }

      .active {
        transform: rotate(180deg);
      }
    }



    .tipIcon {
      width: 48rpx;
      height: 48rpx;
      margin-right: 12rpx;
    }

    .thinkTip {
      color: #ACA6A3;
      font-size: 24rpx;
      font-weight: 500;
    }

  }

  view.conclusions {
    view.textbox {
      width: 92%;
      margin: 0 auto;

      mp-html {}
    }



    view.thinkContext {
      margin: 0 auto;
      color: #666666;
      background: #F5F6FA;
      padding: 16rpx;
      border-radius: 12rpx;
      margin-bottom: 12rpx;
      width: 97%;
      grid-row: 1;

      mp-html {}
    }
  }
}

view.thinkBox {
  width: 100%;
  padding: 12px;
  color: #333333;
  // border-left: 4px solid $color-secondary;
  background: #F5F6FA;
  // background: $color-secondary;
  border-top-right-radius: 8px;
  border-bottom-right-radius: 8px;

  display: grid;
  grid-template-columns: 3fr 97fr;


  view.stopBit {
    width: 3%;
    grid-row: 1;
    padding: 6px 12px;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;

    view.stopBit_icon {
      width: 2px;
      height: 2px;
      padding: 3px;
      box-shadow: 0px 0px 10px 2px #4d6bfe;
      background: #4d6bfe;
      border-radius: 50%;
      // margin: 0 auto;
    }

    view.stopBit_text {
      margin: 0 auto;
      border: #dbd6d68a .1px solid;
      width: .1px;
      height: 100%;
    }
  }
}

/* 底部操作栏 */
.bottom-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  margin-top: auto;
  padding: 12px 16px;
  // #ifdef MP-WEIXIN
  padding-bottom: 32px;
  // #endif
  background-color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #f0f0f0;

  .action-left {
    display: flex;
    align-items: center;

    .action-item {
      display: flex;
      // flex-direction: column;
      align-items: center;
      margin-right: 24px;

      .action-icon {
        image {
          width: 32rpx;
          height: 32rpx;
        }

        margin-top: 4rpx;
        color: #666;
      }

      .action-text {
        margin-left: 4rpx;
        font-size: 28rpx;
        color: #666;
      }
    }
  }

  .action-right {
    display: flex;
    align-items: center;

    .refresh-btn {
      width: 40px;
      height: 40px;
      border-radius: 20px;
      background-color: #f0f0f0;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 12px;

      .refresh-icon {
        image {
          width: 42rpx;
          height: 42rpx;
        }

        color: #666;
      }
    }

    .generate-btn {
      height: 40px;
      padding: 0 16px;
      background-color: #4080ff;
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;

      .generate-icon {
        font-size: 18px;
        color: #fff;
        margin-right: 4px;
      }

      .generate-text {
        font-size: 14px;
        color: #fff;
      }
    }
  }
}


.input-box {
  background-color: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  border: 2rpx solid #e0e7ff;
}

.input-hint {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 20rpx;
  text-align: center;
}

.input-content {
  background-color: #f8f9fc;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.input-text {
  font-size: 28rpx;
  color: #333;
  line-height: 1.5;
}

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-btn {
  display: flex;
  align-items: center;
  gap: 10rpx;
  border: #ebe4e4 1rpx solid;
  border-radius: 16rpx;
  padding: 6rpx 12rpx;
  font-size: 28rpx;
  cursor: pointer;
}

.search-text {
  font-size: 28rpx;
  color: #666;
}

.alert-image {
  margin-top: 6rpx;
  width: 68rpx;
  height: 68rpx;
}

.alert-btn {
  width: 60rpx;
  height: 60rpx;
  /* background-color: #4080ff; */
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
}
</style>