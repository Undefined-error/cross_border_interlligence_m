<template>
	<SecurityZone position="top" :height="systemInfo.statusBarHeight + 'px'" />
	<view class="box">
		<image class="topBg-icon"
			src="https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/topBg.svg" mode="widthFix" />
		<view class="navTile">
			<!-- <view style="width: 80rpx;"></view> -->
			<view class="textTip">蓝海路书AI小助手</view>
			<image @click="goTo(2)" class="history-icon"
				src="https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/history.svg"
				mode="widthFix" />
		</view>
		<view class="chatRoomContainer">
			<!-- 空状态 -->
			<view class="empty-state">
				<image class="logo-icon"
					src="https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/logo.svg"
					mode="widthFix" />
				<text class="phone-number" v-if="!isLogin">主人，你好哇~</text>
				<text class="phone-number" v-else>{{ userInfo.nickName }}，你好哇~</text>
				<text class="assistant-message">
					我是您的私人出海小助手，<span v-if="!isLogin">立即登录，</span>出海问题都可以问我哦！
				</text>
			</view>

			<!-- 推荐问题 -->
			<view class="recommandQA">
				<view class="itemHead">
					<image class="img"
						src="https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/star.svg"></image>
					<text class="title">
						猜你想问
					</text>
				</view>
				<view class="itemQA" @click="goToQA(item)" v-for="(item, index) in recommandQA" :key="index">
					<image class="img"
						src="https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/item.svg"></image>
					<text class="title">{{ item }}</text>
				</view>
			</view>

			<view class="btn">
				<TnButton v-if="!isLogin" @click="goTo(0)" width="100%" height="100rpx" bg-color="rgb(77, 107, 254)"
					text-color="#fff">立即登录</TnButton>
				<TnButton v-else @click="goTo(1)" width="100%" height="100rpx" bg-color="rgb(77, 107, 254)"
					text-color="#fff">开始对话</TnButton>
			</view>
		</view>
		<Tabbar :current='1'></Tabbar>
	</view>
</template>

<script setup>
import TnButton from '@/uni_modules/tuniaoui-vue3/components/button/src/button.vue'
import Tabbar from '@/components/tabbar.vue'
import { onShow } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import { useAiQAStore } from '@/store/aiQA';
import SecurityZone from '@/components/securityZone.vue';
const { setHistory } = useAiQAStore();
const systemInfo = uni.getSystemInfoSync();
const styleSecond = ref(false)
// 使用 ref 来让 userInfo 变为响应式
const userInfo = ref(uni.getStorageSync('userInfo') || {});

const isLogin = computed(() => {
	return userInfo.value && userInfo.value.nickName;
})

const recommandQA = ref([
	'制定3C数码产品进入东南亚市场营销策路?',
	'东南亚市场上有哪些成功的3C数码产品案例?',
	'推荐一些东南亚3C数码产品的供应商',
	'3C数码产品如何迅速有效的抢占东南亚市场?',
	'东南亚3C数码产品的市场竞争情况如何?',
])

if (systemInfo.platform === 'ios') {
	console.log('当前平台是 iOS');
} else if (systemInfo.platform === 'android') {
	console.log('当前平台是 Android');
} else if (systemInfo.platform === 'devtools') {
	console.log('当前平台是开发工具');
	styleSecond.value = true
}
else if (systemInfo.platform === 'mp-weixin') {
	console.log('当前平台是微信小程序');
	styleSecond.value = true
}
else {
	console.log('当前平台是：', systemInfo.platform);
}


onShow(() => {
	// 每次进入页面时更新用户信息
	userInfo.value = uni.getStorageSync('userInfo') || {};
})

function goToQA(item) {
	if (!isLogin.value) {
		uni.navigateTo({ url: '/pages/login/index' })
		return
	}
	uni.navigateTo({ url: `/pages/conversations/index/chatRoom/index?question=${item}` })
}

function goTo(type) {
	const goTo = {
		0: '/pages/login/index',
		1: '/pages/conversations/index/chatRoom/index',
		2: '/pages/conversations/index/historyRoom/index'
	}
	if (!isLogin.value) {
		uni.navigateTo({ url: goTo[0] })
		return
	}
	if (type == 1) {
		// 清空历史记录
		setHistory([])
	}
	uni.navigateTo({ url: goTo[type] })
}
</script>

<style lang="scss" scoped>
@use "./index.scss"
</style>