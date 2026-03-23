<!-- 安全区域 -->
<template>
    <view class="safe-area" :class="[
        `safe-area--${position}`,
        { 'safe-area--custom-height': customHeight }
    ]" :style="safeAreaStyle">
        <slot></slot>
    </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/userStore'
const userStore = useUserStore()
// import uni from 'uni-app' // Declare the uni variable

// 定义组件属性
const props = defineProps({
    // 位置：top 或 bottom
    position: {
        type: String,
        default: 'top',
        validator: (value) => ['top', 'bottom'].includes(value)
    },
    // 自定义高度（单位：px）
    height: {
        type: [Number, String],
        default: null
    },
    // 背景图片
    backgroundImage: {
        type: String,
        default: ''
    },
    // 背景颜色
    backgroundColor: {
        type: String,
        default: 'transparent'
    }
})

// 响应式数据
const systemInfo = ref({})
const safeAreaHeight = ref(0)

// 是否使用自定义高度
const customHeight = computed(() => {
    return props.height !== null && props.height !== undefined
})

// 获取实际使用的高度
const actualHeight = computed(() => {
    if (customHeight.value) {
        return typeof props.height === 'string' ? parseInt(props.height) : props.height
    }
    return safeAreaHeight.value
})

// 计算样式
const safeAreaStyle = computed(() => {
    const styles = {
        height: `${actualHeight.value}px`
    }

    // 背景图片优先级高于背景颜色
    if (props.backgroundImage) {
        styles.backgroundImage = `url(${props.backgroundImage})`
        styles.backgroundSize = 'cover'
        styles.backgroundPosition = 'center'
        styles.backgroundRepeat = 'no-repeat'
    } else if (props.backgroundColor) {
        styles.backgroundColor = props.backgroundColor
    }

    return styles
})

// 获取系统信息和安全区域高度
const getSystemInfo = () => {
    try {
        const info = uni.getSystemInfoSync()
        systemInfo.value = info

        // 计算安全区域高度
        if (props.position === 'top') {
            // 顶部安全区域高度 = 状态栏高度
            safeAreaHeight.value = info.statusBarHeight ? info.statusBarHeight + 40 : 0
            userStore.safeTop = safeAreaHeight.value
        } else {
            // 底部安全区域高度 = 屏幕高度 - 安全区域底部位置
            const safeAreaBottom = info.safeArea ? info.safeArea.bottom : info.screenHeight
            safeAreaHeight.value = info.screenHeight - safeAreaBottom
            userStore.safeBottom = safeAreaHeight.value
        }
    } catch (error) {
        console.warn('获取系统信息失败:', error)
        safeAreaHeight.value = 0
    }
}

// 组件挂载时获取系统信息
onMounted(() => {
    getSystemInfo()
})

// 暴露给父组件的方法和数据
defineExpose({
    systemInfo,
    safeAreaHeight,
    actualHeight
})
</script>

<style lang="scss" scoped>
.safe-area {
    width: 100%;
    position: relative;

    &--top {
        // 顶部安全区域默认样式
        z-index: 999;
    }

    &--bottom {
        // 底部安全区域默认样式
        z-index: 998;
    }

    &--custom-height {
        // 自定义高度时的样式
        flex-shrink: 0;
    }
}

// 适配不同平台
/* #ifdef APP-PLUS */
.safe-area {
    &--top {
        // App端顶部安全区域
        padding-top: constant(safe-area-inset-top);
        padding-top: env(safe-area-inset-top);
    }

    &--bottom {
        // App端底部安全区域
        padding-bottom: constant(safe-area-inset-bottom);
        padding-bottom: env(safe-area-inset-bottom);
    }
}

/* #endif */

/* #ifdef H5 */
.safe-area {
    &--top {
        // H5端顶部安全区域
        padding-top: constant(safe-area-inset-top);
        padding-top: env(safe-area-inset-top);
    }

    &--bottom {
        // H5端底部安全区域
        padding-bottom: constant(safe-area-inset-bottom);
        padding-bottom: env(safe-area-inset-bottom);
    }
}

/* #endif */

/* #ifdef MP */
.safe-area {

    // 小程序端使用计算出的高度
    &--top,
    &--bottom {
        // 小程序端的安全区域处理
    }
}

/* #endif */
</style>