<template>
	<view class="index-more-list-content">
		<view style="position: relative">
			<image src="@/static/icon/toBack_w.svg" class="back-icon" mode="scaleToFill" @click="goIndex" />
			<image :src="targetData.image" class="header-bg-image" mode="scaleToFill"></image>
			<!-- 顶部遮罩 -->
			<view class="header-bg-mask"></view>
		</view>
		<view class="article-container">
			<view style="margin: 0 32rpx">
				<view class="section-title">{{ targetData.title }}</view>
				<view class="section-desc">{{ targetData.subtitle }}</view>
			</view>
			<common-list :article-list="articleList" @articleClick="goDetail"></common-list>
			<view v-if="currentIndex.value < totalDataCount.value" class="loading-container">
				<TnLoading type="circular"></TnLoading>
				<text>加载更多</text>
			</view>
			<view v-else class="no-more-data-container">
				<text>没有更多数据了</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { onLoad } from '@dcloudio/uni-app';
import { useRoute } from 'vue-router'
import { TnLoading } from '@/uni_modules/tuniaoui-vue3';
import CommonList from "@/components/commonList.vue";
import { getArticleList } from "@/api/index";
import { getImageBase64 } from "@/utils/imageUtils";
import { formatTime } from "@/utils/dateUtils";
import SecurityZone from '@/components/securityZone.vue';

const articleList = ref([]);
const totalDataCount = ref(100);
const currentIndex = ref(0);
// 每次加载的数据量
const pageSize = 10;
// 从路由中获取 type
const route = useRoute();
const type = ref('hotTopic');
const targetData = ref({});
const titleData = [
	{
		type: 1,
		title: "热点聚焦",
		subtitle: "汇总出海相关焦点话题与最新事件，掌握行业舆情与全球动向。",
		// image: "/static/hot-focus-bg.png"
		image: "https://www.shadysidedev.cn/resources/Roadmap/img/hot-focus-bg.png"
	},
	{
		type: 2,
		title: "市场洞察",
		subtitle: "解读海外市场趋势、行业动态与数据报告，助力用户前瞻布局。",
		// image: "/static/market-insights-bg.png"
		image: "https://www.shadysidedev.cn/resources/Roadmap/img/market-insights-bg.png"
	},
	{
		type: 3,
		title: "实操干货",
		subtitle: "提供高实用性出海知识、操作指南与流程指引，解决实际问题。",
		// image: "/static/practical-goods-bg.png"
		image: "https://www.shadysidedev.cn/resources/Roadmap/img/practical-goods-bg.png"

	},
	{
		type: 4,
		title: "政策速递",
		subtitle: "聚焦全球出海政策、法规变动与官方通告，第一时间传递权威信息。",
		// image: "/static/policy-express-bg.png"
		image: "https://www.shadysidedev.cn/resources/Roadmap/img/policy-express-bg.png"
	}
]

import { ref, onMounted } from 'vue';
import { onReachBottom } from '@dcloudio/uni-app';
const isLoading = ref(false);
const pageNum = ref(1);
const hasMore = ref(true);

// 修改后的加载逻辑
const loadMoreData = async () => {
	if (isLoading.value || !hasMore.value) return;

	isLoading.value = true;

	try {
		const queryParams = {
			pageSize,
			pageNum: pageNum.value,
			type: type.value,
			status: 3
		};

		const response = await getArticleList(queryParams);
		if (response.code === 200) {
			const rawData = response.rows.map(item => ({
				...item,
				image: null,
				createTime: formatTime(item.createTime)
			}));

			articleList.value = [...articleList.value, ...rawData];
			pageNum.value++;
			hasMore.value = response.rows.length >= pageSize;

			rawData.forEach(async (item, index) => {
				try {
					const base64Img = await getImageBase64(item.cover);
					articleList.value = articleList.value.map(article =>
						article.id === item.id ? { ...article, image: base64Img } : article
					);
				} catch (error) {
					console.error('图片加载失败:', error);
					articleList.value = articleList.value.map(article =>
						article.id === item.id ? { ...article, image: '' } : article
					);
				}
			});
		}
	} catch (error) {
		console.error('数据加载失败:', error);
		// uni.showToast({ title: '加载失败', icon: 'none' });
	} finally {
		isLoading.value = false;
	}
};

// 获取路由传参
onLoad((option) => {
	console.log(option);
	type.value = parseInt(option.type, 10);
})

onReachBottom(() => {
	loadMoreData();
});

onMounted(() => {

	titleData.forEach((item) => {
		if (item.type === type.value) {
			targetData.value = item;
		}
	});
	loadMoreData();
});
const goIndex = (item) => {
	uni.switchTab({
		url: '/pages/index/index'
	})
};
const goDetail = (item) => {
	const { image, ...rest } = item;
	uni.setStorageSync('contentDetail', JSON.stringify(rest));
	if (targetData.value.title) {
		uni.setStorageSync('contentTitle', targetData.value.title);
	} else {
		uni.setStorageSync('contentTitle', '');
	}
	uni.navigateTo({ url: `/pages/index/contentDetail/index?id=${item.id}` });
};
</script>

<style scoped lang="scss">
.index-more-list-content {
	position: relative;
}

.back-icon {
	width: 34rpx;
	height: 44rpx;
	position: absolute;
	// ifdef H5
	top: 44rpx;
	// endif
	// #ifndef H5
	top: 96rpx;
	// #endif
	left: 32rpx;
	z-index: 999;
}

.header-bg-image {
	width: 100%;
	height: 348rpx;
}

.article-container {
	position: absolute;
	width: 100%;
	top: 316rpx;
	background-color: #F5F6FA;
	border-radius: 32rpx 32rpx 0 0;
	padding: 32rpx 16rpx;
	min-height: calc(100vh - 316rpx);
}

.section-title {
	font-weight: bold;
	font-size: 64rpx;
	color: #333333;
	line-height: 96rpx;
}

.section-desc {
	font-weight: bold;
	font-size: 28rpx;
	color: #666666;
	line-height: 42rpx;
	margin-bottom: 32rpx;
}

.loading-container {
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 10px 0;
}

.no-more-data-container {
	text-align: center;
	padding: 10px 0;
	color: #999;
}

.header-bg-mask {
	position: absolute;
	width: 100%;
	height: 348rpx;
	top: 0;
	left: 0;
	background: linear-gradient(180deg, rgb(95, 94, 94) 0%, #ffffff00 60%);
	z-index: 100;
}
</style>
