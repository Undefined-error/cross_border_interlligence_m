<template>
	<view class="article-detail-container">
		<!-- <SecurityZone /> -->
		<!-- <TnNavbar height="88rpx" bottom-shadow="false" safe-area-inset-right="true" fixed>
			<view class="titleBox">
				{{ tabTitle }}
			</view>
			<template #back>
				<image src="@/static/icon/toBack.svg" class="head-icon-left" mode="scaleToFill" @click="toBack" />
			</template>
<template #right v-if="false">
				<image src="@/static/icon/share.svg" class="he
				
				
				ad-icon-right" mode="scaleToFill" />
			</template>
</TnNavbar> -->
		<topNavbar :title="tabTitle" @leftClick='toBack'></topNavbar>
		<view class="mainBox">

			<!-- #ifndef MP-WEIXIN -->
			<view class="paddingBox" style="height: 80rpx;"></view>
			<!-- #endif -->

			<SecurityZone />
			<view class="contentTitle">
				{{ title }}
			</view>
			<view class="contextBox">
				<mp-html :content="md.render(content)" />
			</view>
			<view class="paddingBox" style="height: 10vh;"></view>
		</view>
	</view>
</template>

<script setup>
import {
	ref, onMounted
} from 'vue'
import {
	onShow, onLoad
} from '@dcloudio/uni-app'
import mpHtml from 'mp-html/dist/uni-app/components/mp-html/mp-html'
import markDownIt from './markDownConfig'
import { getArticleDetail } from '@/api/index'
import topNavbar from '@/components/topNavbar.vue'
import SecurityZone from '@/components/securityZone.vue';
const md = markDownIt
const content = ref('')
const title = ref('')
const contentId = ref('')
const tabTitle = ref('')
const toBack = () => {
	console.log(123);
	uni.navigateBack()
}
const tabsData = [{
	text: '热点聚焦',
	value: 1
},
{
	text: '市场洞察',
	value: 2
},
{
	text: '实操干货',
	value: 3
},
{
	text: '政策速递',
	value: 4
},]

onLoad((options) => {
	contentId.value = (options.id);
	console.log(contentId.value, '---contentId');
})

onMounted(async () => {
	if (contentId.value == (uni.getStorageSync('contentDetail')).id) {
		content.value = (uni.getStorageSync('contentDetail')).content
		const contentType = (uni.getStorageSync('contentDetail')).type
		const tab = tabsData.find(item => item.value == contentType)
		tabTitle.value = tab.text
		title.value = (uni.getStorageSync('contentDetail')).title
	}

	const res = await getArticleDetail(contentId.value)
	if (res.code == 200) {
		if (res.data) {
			content.value = ((res.data?.content))
			title.value = res.data?.title
			const contentType = res.data?.type
			const tab = tabsData.find(item => item.value == contentType)
			tabTitle.value = tab.text
		}
	} else {
		uni.showToast({
			title: res.msg,
			icon: 'error'
		})
	}

})

</script>


<style lang="scss" scoped>
.head-icon-right {
	width: 34rpx;
	height: 68rpx;
	position: absolute;
	right: 32rpx;
}

.head-icon-left {
	width: 34rpx;
	height: 68rpx;
	position: absolute;
	left: 32rpx;
}

:deep(.tn-navbar__content--center) {
	font-weight: bold;
	font-size: 36rpx;
	line-height: 54rpx;
}

.mainBox {
	// padding: 32rpx;
	width: 92%;
	margin: 32rpx auto;
	height: 100vh;

	.contextBox {
		width: 96%;
		margin: 0 auto;
		line-height: 52rpx;
	}

	text {
		padding: 2rpx;
	}
}

.titleBox {
	// 单行溢出省略
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 1;
	overflow: hidden;
}

.contentTitle {
	width: fit-content;
	margin: 0 auto;
	font-weight: bold;
	font-size: 36rpx;
	line-height: 54rpx;
	margin-bottom: 32rpx;
	text-align: start;
}
</style>
