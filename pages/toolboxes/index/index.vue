<template>
	<tn-notify ref="notifyRef" :offset-top="statusHeight" />
	<view class="container">
		<SecurityZone />
		<!-- Header Section -->
		<view class="header">
			<text class="title">智研</text>
		</view>

		<view class="input-section">
			<view class="ai-icon">
				<image src="/static/icon/jobLogo.svg" mode="aspectFit" class="icon-image"></image>
				<text class="input-hint">AI帮您定主题、写大纲、做调研、写报告</text>
			</view>
			<view class="input-box">
				<view class="input-content iconfont">
					<!-- <text class="input-text">我的职业是研究员，帮我写一篇关于2025年2月宏观金融月度监控报告的研究报告。</text> -->
					<text class="input-text">{{ jobBox.messageList[jobBox.messageList.length - 1]?.toolType }}</text>
					<tn-input v-model="clueStr" :placeholder="'\ue722 输入创作主题'" height="150" type="textarea"
						:border="false" />
				</view>
				<view class="input-actions">
					<view class="search-btn" @click="polish">
						<image src="/static/icon/touch.svg" mode="aspectFit"
							style="width: 24rpx;height: 42rpx;margin-top: 4rpx;">
						</image>
						<text class="search-text">
							润色
						</text>
					</view>
					<image src="/static/icon/sendBtn_0.svg" mode="aspectFit" class="alert-image"
						v-if="clueStr?.length == 0"></image>

					<image src="/static/icon/sendBtn_1.svg" mode="aspectFit" class="alert-image"
						v-else-if="clueStr?.length > 0" @click="sendMsg"></image>
				</view>
			</view>
		</view>

		<view class="history-section">
			<view v-for="(item, index) in historyList" :key="index" class="history-item" @click="toFill(item)">
				<view class="history-content">
					<view class="history-icon">
						<text class="emoji-icon">{{ item.icon }}</text>
					</view>
					<view class="history-title">
						<text class="title-text">{{ item.title }}</text>
					</view>
				</view>
				<view class="history-stats">
					<view class="stat-item">
						<text class="stat-icon">👁️</text>
						<text class="stat-value">{{ item.views }}</text>
					</view>
					<view class="stat-item">
						<text class="stat-icon">👍</text>
						<text class="stat-value">{{ item.likes }}</text>
					</view>
				</view>
			</view>
			<Tabbar :current='2'></Tabbar>
		</view>
	</view>

</template>

<script setup>
import { ref, watch, onMounted, nextTick } from 'vue';
import { onShow } from '@dcloudio/uni-app'
import Tabbar from '@/components/tabbar.vue'
// import markDownIt from './markDownConfig'
import { jobStore } from '@/store/jobStore.js'
import SecurityZone from '@/components/securityZone.vue';

const jobBox = jobStore()
jobBox.$patch({ jobName: 'compiler', jobStep: '0' })

const clueStr = ref('')
const notifyRef = ref()
const historyList = ref([
	{
		icon: '📊',
		title: '2025年2月宏观金融月度监控报告',
		views: '8562',
		likes: '7724'
	},
	{
		icon: '🏭',
		title: '2025年2月化工行业月度监控报告',
		views: '8562',
		likes: '7724'
	},
	{
		icon: '🚗',
		title: '2025年2月新能源汽车行业月度监控',
		views: '8562',
		likes: '7724'
	},
]);

const toFill = (e) => {
	clueStr.value = e.title
}


const polish = () => {
	const user = uni.getStorageSync('userInfo')
	if (user && user != '') {
		if (!clueStr.value || clueStr.value == '') {
			notifyRef.value?.show({
				msg: '输入内容不能为空',
				type: 'warning',
			})
			return
		}
		if (jobBox.isWaitingForResponse) {
			notifyRef.value?.show({
				msg: '请耐心等待当前输出完成',
				type: 'warning',
			})
		} else {
			notifyRef.value?.show({
				msg: '开始润色',
				type: 'success',
			})
			nextTick(() => {
				jobBox.$patch({ jobStep: '0' })
				jobBox.sendMsg(clueStr.value)
			})
		}
	} else {
		verificationLogin()
		return
	}




}

const sendMsg = () => {
	const user = uni.getStorageSync('userInfo')
	if (user && user != '') {
		// jobBox.initWebSocket()
		if (jobBox.isWaitingForResponse) {
			notifyRef.value?.show({
				msg: '请耐心等待当前输出完成',
				type: 'warning',
			})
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
				jobBox.$patch({ jobStep: '1' })
				jobBox.sendMsg(clueStr.value)
				uni.navigateTo({
					url: '/pages/toolboxes/syllabus/index',
				})
			})
		}
		jobBox.$patch({ jobTitle: clueStr.value })
	} else {
		verificationLogin()
		return
	}
}


const verificationLogin = () => {
	uni.showModal({
		title: '是否跳转登录?',
		content: '需要登录后才能使用智研功能',
		success: function (res) {
			if (res.confirm) {
				uni.navigateTo({
					url: '/pages/login/index',
				})
			} else if (res.cancel) {
				// uni.switchTab({
				// 	url: '/pages/index/index',
				// })
				return
			}
		}
	});
}


watch(
	() => jobBox.messageList,
	(newVal, oldVal) => {
		if (newVal.length > 0 && jobBox.messageList[jobBox.messageList.length - 1].jobStep == '0') {
			if (newVal[newVal.length - 1].text && newVal[newVal.length - 1].text != '') {
				clueStr.value = newVal[newVal.length - 1].text
			}
		}
	},
	{ immediate: true, deep: true }
)

onShow(() => {
	if (jobBox.messageList.length > 0) {
		jobBox.initData()
	}

	setTimeout(() => {
		jobBox.initWebSocket()
	})

	/* setTimeout(() => {
		const user = uni.getStorageSync('userInfo')
		if (user && user != '') {
			jobBox.initWebSocket()
		} else {
			uni.showModal({
				title: '是否跳转登录?',
				content: '需要登录后才能使用智研功能',
				success: function (res) {
					if (res.confirm) {
						uni.navigateTo({
							url: '/pages/login/index',
						})
					} else if (res.cancel) {
						uni.switchTab({
							url: '/pages/index/index',
						})
					}
				}
			});

		}
	}) */
})

const statusHeight = ref(0)
uni.getSystemInfo({
	success: function (res) {
		console.log(res.statusBarHeight, '------ppp')
		statusHeight.value = res.statusBarHeight + 'px'
	}
});
</script>

<style scoped lang='scss'>
@import '@/static/iconfont/iconfont.css';

.uni-textarea-placeholder {
	color: #4d6bfe !important;
	font-size: 28rpx;
}

/* Using rpx for responsive units in UniApp */
.container {
	display: flex;
	flex-direction: column;
	height: calc(100vh - 3.25rem);
	background-color: #f5f7fa;
	padding: 0 30rpx;
	position: relative;
	overflow: hidden;
	/* padding-bottom: 120rpx; */
	/* Space for bottom nav */
}

/* Header Styles */
.header {
	padding: 40rpx 0;
	display: flex;
	justify-content: center;
	align-items: center;
}

.title {
	font-size: 36rpx;
	font-weight: bold;
	color: #333;
}

/* Input Section Styles */
.input-section {
	margin-bottom: 40rpx;
}

.ai-icon {
	display: flex;
	justify-content: space-around;
	align-items: center;
	margin-bottom: 20rpx;
}

.icon-image {
	width: 100rpx;
	height: 100rpx;
	border-radius: 50%;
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

/* History List Styles */
.history-section {
	/* height: 52vh; */
	/* min-height: 420rpx; */
	overflow: auto;
	padding-bottom: env(safe-area-inset-bottom);
	/* background: #000; */
}

.history-item {

	background-color: #fff;
	border-radius: 16rpx;
	padding: 30rpx;
	margin-bottom: 20rpx;
	box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.history-content {
	display: flex;
	align-items: center;
	margin-bottom: 20rpx;
}

.history-icon {
	margin-right: 20rpx;
	font-size: 36rpx;
}

.history-title {
	flex: 1;
}

.title-text {
	font-size: 28rpx;
	color: #333;
	font-weight: 500;
	// 溢出省略
	overflow: hidden;
	text-overflow: ellipsis;
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
}

.history-stats {
	display: flex;
	gap: 40rpx;
}

.stat-item {
	display: flex;
	align-items: center;
	gap: 10rpx;
}

.stat-icon {
	font-size: 24rpx;
	color: #999;
}

.stat-value {
	font-size: 24rpx;
	color: #999;
}

/* Bottom Navigation */
.bottom-nav {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	height: 100rpx;
	background-color: #fff;
	display: flex;
	justify-content: space-around;
	align-items: center;
	border-top: 2rpx solid #eee;
	/* For devices with notch */
}

.nav-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 10rpx 0;
}

.nav-icon {
	font-size: 40rpx;
	margin-bottom: 6rpx;
}

.nav-text {
	font-size: 24rpx;
	color: #666;
}

.nav-item.active .nav-text {
	color: #4080ff;
}
</style>
