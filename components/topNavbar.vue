<template>
  <view class="navbar" :style="{ paddingTop: statusBarHeight + 'px' }">
    <!-- 状态栏占位 -->
    <view class="status-bar"></view>

    <!-- 导航栏内容 -->
    <view class="navbar-content">
      <!-- 左侧区域 -->
      <view class="navbar-left" @click="handleLeftClick">
        <slot name="left">
          <view v-if="showBack" class="back-btn">
            <view class="back-icon">
              <image src="@/static/icon/toBack.svg" class="head-icon-left" mode="scaleToFill" />
            </view>
            <view v-if="backText" class="back-text">{{ backText }}</view>
          </view>
        </slot>
      </view>

      <!-- 中间标题区域 -->
      <view class="navbar-center">
        <slot name="center">
          <view class="navbar-title">{{ title }}</view>
        </slot>
      </view>

      <!-- 右侧区域 -->
      <view class="navbar-right" @click="handleRightClick">
        <slot name="right">
          <!-- <text class="share-icon"><image src="@/static/icon/share.svg" class="head-icon-left" mode="scaleToFill"  /></text> -->
          <text v-if="rightText" class="right-text">
            <!-- {{ rightText }} -->
            <image src="@/static/icon/share.svg" class="head-icon-left" mode="scaleToFill" />
          </text>
        </slot>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'

// Props 定义
const props = defineProps({
  // 标题
  title: {
    type: String,
    default: '标题'
  },
  // 是否显示返回按钮
  showBack: {
    type: Boolean,
    default: true
  },
  // 返回按钮文字
  backText: {
    type: String,
    default: ''
  },
  // 右侧文字
  rightText: {
    type: String,
    default: ''
  },
  // 背景色
  backgroundColor: {
    type: String,
    default: '#ffffff'
  },
  // 文字颜色
  textColor: {
    type: String,
    default: '#333333'
  },
  // 是否固定定位
  fixed: {
    type: Boolean,
    default: true
  },
  // 是否显示底部边框
  border: {
    type: Boolean,
    default: true
  },
  useHandleLeftClick: {
    type: Boolean,
    default: false
  }
})

// Emits 定义
const emit = defineEmits(['leftClick', 'rightClick'])

// 响应式数据
const statusBarHeight = ref(0)

// 获取系统信息
onMounted(() => {
  // 获取系统状态栏高度
  const systemInfo = uni.getSystemInfoSync()
  statusBarHeight.value = systemInfo.statusBarHeight || 0
})

// 计算属性
const navbarStyle = computed(() => {
  return {
    backgroundColor: props.backgroundColor,
    color: props.textColor,
    position: props.fixed ? 'fixed' : 'relative',
    borderBottom: props.border ? '1px solid #e5e5e5' : 'none'
  }
})

// 方法
const handleLeftClick = () => {
  console.log('handleLeftClick', props.useHandleLeftClick);

  if (!props.useHandleLeftClick) {
    // 默认返回上一页
    uni.navigateBack({
      delta: 1
    })
  } else {
    emit('leftClick')
  }
}

const handleRightClick = () => {
  emit('rightClick')
}
</script>

<style scoped>
.navbar {
  width: 100%;
  top: 0;
  left: 0;
  z-index: 999;
  background-color: #ffffff;
  box-sizing: border-box;
  position: fixed;
  z-index: 99999;
}

.status-bar {
  width: 100%;
  background-color: inherit;
}

.navbar-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 44px;
  padding: 0 15px;
  position: relative;
}

.navbar-left {
  width: 64rpx;
  height: 100%;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  min-width: 60px;
  position: relative;
}

.navbar-center {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 0 10px;
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}

.navbar-right {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 60px;
}

.back-btn {
  display: flex;
  align-items: center;
  padding: 5px 0;
}

.back-icon {
  font-size: 24px;
  font-weight: bold;
  color: #007aff;
  margin-right: 2px;
  position: relative;
  display: flex;
  align-items: center;
}

.head-icon-left {
  width: 34rpx;
  height: 68rpx;
  padding-top: 8rpx;
}

.back-text {
  font-size: 16px;
  color: #007aff;
}

.navbar-title {
  font-size: 17px;
  font-weight: 600;
  color: #333333;
  width: 50vw;
  min-width: 120rpx;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}


.right-text {
  font-size: 16px;
  color: #007aff;
}

/* 不同平台适配 */
/* #ifdef APP-PLUS */
.navbar {
  /* App 平台特殊样式 */
}

/* #endif */

/* #ifdef H5 */
.navbar {
  /* H5 平台特殊样式 */
}

/* #endif */

/* #ifdef MP-WEIXIN */
.navbar {
  /* 微信小程序特殊样式 */
}

/* #endif */

/* #ifdef MP-ALIPAY */
.navbar {
  /* 支付宝小程序特殊样式 */
}

/* #endif */

/* 暗黑模式适配 */
/* @media (prefers-color-scheme: dark) {
  .navbar {
    background-color: #1c1c1e;
    border-bottom-color: #38383a;
  }
  
  .navbar-title {
    color: #ffffff;
  }
} */
</style>