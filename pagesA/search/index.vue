<template>
	<view class="search-list-container">
		<!-- 搜索栏 -->
		<SecurityZone />
		<view class="search-bar">
			<image src="@/static/icon/toBack.svg" class="head-icon-left" mode="scaleToFill" @click="toBackHome" />
			<view class="search-input-container">
				<image src="@/static/icon/search.svg" class="search-icon" mode="widthFix"></image>
				<input class="search-input" type="text" placeholder="马来西亚出海新税策" @click="isShowSearch = true"
					v-model="searchQuery" />
			</view>
			<button @click="search" class="search-button">搜索</button>
		</view>
		<view v-if="isShowSearch" class="history-you-want-container">
			<!-- 搜索历史 -->
			<view class="search-history" v-if="searchHistory.length > 0">
				<view class="tn-flex justify-between">
					<view class="text-title">搜索历史</view>
					<view>
						<TnIcon name="delete" size="23rpx" color="#ACA6A3" @click="deleteHistory"></TnIcon>
						<TnIcon name="down" size="23rpx" color="#ACA6A3"
							@click="isShowAllHistory = !isShowAllHistory" />
					</view>
				</view>
				<view class="history-list-container">
					<view class="history-text" v-for="(historyItem, i) in filteredHistory" :key="i"
						@click="searchWithHistory(historyItem)">
						{{ historyItem }}
					</view>
				</view>
			</view>

			<!-- 猜您想搜 -->
			<view class="guess-you-want" v-if="false">
				<view class="tn-flex items-center mb-32">
					<image src="@/static/icon/search.svg" class="search-icon" mode="widthFix"></image>
					<text class="text-title">猜您想搜</text>
				</view>
				<view class="mb-32 you-want-text" v-for="(guessItem, index) in guessList" :key="index"
					@click="searchWithGuess(guessItem)">
					{{ guessItem }}
				</view>
			</view>
		</view>
		<scroll-view scroll-y @scrolltolower="loadMoreData" class="search-result-scroll" v-if="!isShowSearch">
			<!-- #ifndef MP-WEIXIN -->
			<SecurityZone />
			<!-- #endif -->
			<view class="search-result" v-if="articleList.length > 0">
				<common-list :article-list="articleList" @articleClick="goDetail"></common-list>
				<view v-if="currentIndex.value < totalDataCount.value" class="loading-container">
					<TnLoading type="circular"></TnLoading>
					<text>加载更多</text>
				</view>
				<view v-else class="no-more-data-container">
					<text>没有更多数据了</text>
				</view>
			</view>
			<view class="" v-else>
				<Empty></Empty>
			</view>
			<SecurityZone />
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import TnIcon from '@/uni_modules/tuniaoui-vue3/components/icon/src/icon.vue'
import CommonList from "@/components/commonList.vue";
import { TnLoading } from "@/uni_modules/tuniaoui-vue3";
import { getArticleList } from "@/api/index";
import { formatTime } from "@/utils/dateUtils";
import { getImageBase64 } from "@/utils/imageUtils";
import SecurityZone from '@/components/securityZone.vue';
import Empty from '@/components/empty.vue'

const articleList = ref([]);
const totalDataCount = ref(100);
const currentIndex = ref(0);
const isLoading = ref(false);
const pageNum = ref(1);
const hasMore = ref(true);
const pageSize = 10;
const searchQuery = ref('');
const isShowAllHistory = ref(false);
const isShowSearch = ref(true);
const searchHistory = ref([]);
const guessList = ref(['关键词1', '关键词2', '关键词3']);
const safeTop = ref(0);
const listHeight = ref('calc(100vh-138rpx)');
const toBackHome = () => {
	uni.navigateBack();
}

const goDetail = (item) => {
	const { image, ...rest } = item;
	uni.setStorageSync('contentDetail', JSON.stringify(rest));
	uni.setStorageSync('contentTitle', item.title || '');
	uni.navigateTo({ url: `/pages/index/contentDetail/index?id=${item.id}` });
};

const loadMoreData = async () => {
	console.log(333);
	isShowSearch.value = false;
	const query = searchQuery.value.trim();
	if (query) {
		saveSearchHistory(query);
	}
	if (isLoading.value || !hasMore.value) return;
	isLoading.value = true;
	console.log("pageNum", pageNum.value)
	try {
		const queryParams = {
			pageSize,
			pageNum: pageNum.value,
			title: searchQuery.value,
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

// 从本地存储获取搜索历史
const getSearchHistory = () => {
	const history = uni.getStorageSync('searchHistory');
	if (history) {
		searchHistory.value = JSON.parse(history);
	}
};

// 计算属性处理过滤逻辑
const filteredHistory = computed(() => {
	return isShowAllHistory.value
		? searchHistory.value
		: searchHistory.value.slice(0, 10)
})

// 删除搜索历史
const deleteHistory = () => {
	searchHistory.value = [];
	uni.setStorageSync('searchHistory', JSON.stringify(searchHistory.value));
};

// 保存搜索历史到本地存储
const saveSearchHistory = (query) => {
	if (query) {
		let history = searchHistory.value;
		if (!history.includes(query)) {
			history.unshift(query);
			if (history.length > 31) {
				history.pop();
			}
			searchHistory.value = history;
			uni.setStorageSync('searchHistory', JSON.stringify(history));
		}
	}
};

// 搜索方法
const search = () => {
	pageNum.value = 1;
	hasMore.value = true;
	articleList.value = [];
	loadMoreData();
};

// 使用历史关键词搜索
const searchWithHistory = (query) => {
	searchQuery.value = query;
	search();
};

// 使用猜您想搜关键词搜索
const searchWithGuess = (query) => {
	searchQuery.value = query;
	search();
};

onMounted(() => {
	getSearchHistory();
	safeTop.value = uni.getSystemInfoSync().safeTop;
	console.log('safeTop', safeTop.value);
	if (safeTop.value) {
		listHeight.value = `calc(100vh - ${safeTop.value}rpx)`;
	} else {
		listHeight.value = `calc(100vh - 138rpx)`;
	}
});
</script>

<style scoped lang="scss">
.search-list-container {
	position: relative;
	min-height: 100vh;
	overflow: hidden;
}

.mb-32 {
	margin-bottom: 32rpx;
}

.search-bar {
	padding: 32rpx;
	margin: 0;
	display: flex;
	justify-content: space-between;
	align-items: center;
	background: #fff;
	// position: fixed;
	// top: 0;
	// left: 0;
	// right: 0;
	// background-color: white;
	// z-index: 100;
}

.history-you-want-container {
	margin: 0 32rpx;
	margin-top: 32rpx;
	// height: v-bind(listHeight);
	overflow: auto;
}

.head-icon-left {
	width: 34rpx;
	height: 68rpx;
}

.search-button {
	width: 112rpx;
	height: 52rpx;
	background: #4D6BFE;
	border-radius: 100rpx 100rpx 100rpx 100rpx;
	cursor: pointer;
	font-weight: 400;
	font-size: 24rpx;
	color: #FFFFFF;
	line-height: 52rpx;
}

:deep(.tn-icon-down) {
	border-left: 1rpx solid #ACA6A3;
	padding-left: 20rpx;
	margin-left: 20rpx;
}

.search-input-container {
	display: flex;
	align-items: center;
	flex-grow: 1;
	height: 64rpx;
	margin: 0 48rpx;
	padding: 24rpx 32rpx;
	background: #F5F6FA;
	border-radius: 16rpx 16rpx 16rpx 16rpx;
}

.search-icon {
	width: 48rpx;
	height: 48rpx;
	margin-right: 16rpx;
}

.search-input {
	font-weight: 400;
	font-size: 28rpx;
	color: #333333;
	line-height: 50rpx;
}

.text-title {
	font-weight: 800;
	font-size: 32rpx;
	color: #333333;
	line-height: 48rpx;
}

.history-list-container {
	margin-top: 16rpx;
	display: flex;
	flex-wrap: wrap;
	gap: 16rpx;
	margin-bottom: 32rpx;
}

.history-text {
	font-weight: 400;
	font-size: 24rpx;
	color: #333333;
	padding: 8rpx 16rpx;
	border-radius: 8rpx;
	border: 2rpx solid #9e9e9e9f;
	background-color: #fff;
}

.guess-you-want {
	background: #F5F6FA;
	border-radius: 16rpx 16rpx 16rpx 16rpx;
	padding: 32rpx;
}

.you-want-text {
	font-weight: 400;
	font-size: 28rpx;
	color: #333333;
	line-height: 50rpx;
	position: relative;
	margin-left: 32rpx
}

.you-want-text::before {
	content: '';
	position: absolute;
	left: -30rpx;
	top: 50%;
	transform: translateY(-50%);
	width: 8rpx;
	height: 8rpx;
	border-radius: 50%;
	background-color: currentColor;
}

.search-result-scroll {
	// margin-top: 132rpx;
	height: v-bind(listHeight);

	position: relative;
	// height: calc(100vh - 100rpx);
	/* 根据实际情况调整高度 */
	overflow-y: auto;
	background-color: #F5F6FA;
	padding-top: 16rpx;
	/*padding: 16rpx 16rpx;*/
}

.search-result {
	background-color: #F5F6FA;
	min-height: 100%;
	margin-left: 16rpx;
	margin-right: 16rpx;
}

.no-more-data-container {
	text-align: center;
	padding: 10px 0;
	color: #999;
}
</style>
