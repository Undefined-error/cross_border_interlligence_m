<template>
	<view class="index-content" v-if="!isSearch">
		<view class="head-bg">
			<SecurityZone />
			<view class="head-container">
				<view class="head-left-container">
					<image :src="userInfo.avatar || '/static/icon/no-login.svg'" class="avatar"></image>
					<view style="margin-left: 16rpx">
						<view class="tn-white_text text1" v-if="isLoggedIn">{{ userInfo.nickName }}</view>
						<view class="tn-white_text text1" v-else @click="toLogin">未登录</view>
						<view class="text2">欢迎来到 <text style="font-weight: 700;">&nbsp;蓝海路书</text></view>
					</view>
				</view>
				<view class="head-right-container" :class="{ 'head-right-container-styleSecond': styleSecond }">
					<view style="height:6rpx"></view>
					<view class="login-button" @click="toLogin" v-if="!isLoggedIn">马上登录</view>
					<view v-else class="statusBar">
						<image src="@/static/icon/notice.svg" class="notice-button" mode="scaleToFill"></image>
						<image src="@/static/icon/switch.svg" class="notice-button" mode="scaleToFill"
							style="margin-left: 16rpx" @click="logoutUser"></image>
					</view>
				</view>
				<view class="search-container" @click="toSearch">
					<image src="@/static/icon/search.svg" class="search-icon" mode="widthFix"></image>
					<view class="search-input">马来西亚出海新税策</view>
				</view>
			</view>
		</view>

		<view class="tag-container">
			<TnTabs :bottom-shadow="false" v-model="currentTabIndex" color="#ACA6A3" active-color="#333" font-size="32"
				bar-color="#333" bar-width="80">
				<TnTabsItem v-for="(section, index) in sections" :key="section.type" :title="section.title"
					@click="scrollToTab(index)">
					<template #bar>
						<view class="custom-bar"></view>
					</template>
				</TnTabsItem>
			</TnTabs>
		</view>

		<scroll-view class="scrollable-container" :scroll-into-view="scrollTarget" scroll-y>
			<view class="main-container">
				<view v-for="section in sections" :key="section.type" :id="section.id">
					<tap-list :tap-data="section" @handleGoMore="toMore" @handleGoDetail="toDetail"></tap-list>
				</view>
			</view>
		</scroll-view>

		<Tabbar :current='0'></Tabbar>
	</view>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { onShow, onPullDownRefresh } from '@dcloudio/uni-app';
import TapList from "@/pages/index/components/tapList.vue";
import TnTabs from '@/uni_modules/tuniaoui-vue3/components/tabs/src/tabs.vue';
import TnTabsItem from '@/uni_modules/tuniaoui-vue3/components/tabs/src/tabs-item.vue';
import Tabbar from '@/components/tabbar.vue';
import SecurityZone from '@/components/securityZone.vue';
import { getArticleList } from "@/api/index";
import { logout } from "@/api/login";
import { formatTime } from "@/utils/dateUtils";
import { useUserStore } from '@/store/userStore.js';

const userStore = useUserStore();
const styleSecond = ref(false);
const currentTabIndex = ref(0);
const isSearch = ref(false);
const scrollTarget = ref('');
const viewHeight = ref('calc(100vh - 270rpx - 88rpx - 180rpx)');

const userInfo = computed(() => userStore.userInfo || {});
const isLoggedIn = computed(() => !!(userStore.token && userInfo.value.userId));
const sections = ref([
	{ id: 'anchor-0', type: 1, showType: 1, title: '热点聚焦', subTitle: "汇总热点话题", tapImage: "/static/icon/hot-focus-tap.svg", data: [] },
	{ id: 'anchor-1', type: 2, showType: 2, title: '市场洞察', subTitle: "洞察海外市场趋势", tapImage: "/static/icon/market-insights-tap.svg", data: [] },
	{ id: 'anchor-2', type: 3, showType: 3, title: '实操干货', subTitle: "落地执行策略解析", tapImage: "/static/icon/practical-goods-tap.svg", data: [] },
	{ id: 'anchor-3', type: 4, showType: 2, title: '政策速递', subTitle: "最新权威政策信息", tapImage: "/static/icon/policy-express-tap.svg", data: [] }
]);

const toLogin = () => {
	uni.navigateTo({ url: '/pages/login/index' });
};

const getLists = async () => {
	const baseParams = { pageSize: 5, pageNum: 1, status: 3 };

	try {
		const promises = sections.value.map(section =>
			getArticleList({ ...baseParams, type: section.type })
		);

		const responses = await Promise.all(promises);

		responses.forEach((res, index) => {
			if (res.code === 200 && sections.value[index]) {
				sections.value[index].data = res.rows.map(item => ({
					...item,
					time: item.createTime ? formatTime(item.createTime) : ''
				}));
			}
		});

	} catch (error) {
		console.error("获取首页列表数据失败:", error);
		uni.showToast({ title: '数据加载失败', icon: 'none' });
	}
};

const scrollToTab = (index) => {
	scrollTarget.value = `anchor-${index}`;
	currentTabIndex.value = index;
	setTimeout(() => {
		scrollTarget.value = '';
	}, 100);
};

const toSearch = () => {
	uni.navigateTo({ url: '/pagesA/search/index' });
}

const logoutUser = () => {
	uni.showModal({
		title: '提示',
		content: '确定要退出登录吗？',
		success: async (res) => {
			if (res.confirm) {
				try {
					await logout();
				} catch (error) {
					console.error('退出登录接口调用失败:', error);
				} finally {
					userStore.logout();
					uni.reLaunch({ url: '/pages/login/index' });
				}
			}
		}
	});
};

const toMore = (type) => {
	console.log(type);

	uni.navigateTo({
		url: `/pages/index/more/index?type=${type}`
	});
}

const toDetail = (item) => {
	uni.navigateTo({ url: `/pages/index/contentDetail/index?id=${item.id}` });
}

onPullDownRefresh(() => {
	console.log('触发下拉刷新');
	getLists();
	uni.stopPullDownRefresh()
});

onShow(async () => {
	// await getLists();
});

onMounted(() => {
	const info = uni.getSystemInfoSync()
	const platform = uni.getSystemInfoSync().platform;

	if (info) {
		const safeAreaTop = info.safeArea ? info.safeArea.top : info.screenHeight
		const safeAreaBottom = info.safeArea ? info.safeArea.bottom : info.screenHeight
		viewHeight.value = `calc(100vh - 270rpx - ${safeAreaTop * .8}rpx - ${safeAreaBottom * .56}rpx)`
	}


	if (['devtools', 'mp-weixin'].includes(platform)) {
		styleSecond.value = true;
	}
	getLists();

});
</script>

<style lang="scss" scoped>
@import './index.scss';

.tag-container {
	width: 100%;
	background-color: #fff;
	border-bottom: 1px solid #e5e5e5;
}

.scrollable-container {
	/* 动态计算高度，减去头部、Tabs和底部Tabbar的大致高度 */
	/* 你需要根据实际布局微调这里的数值 */
	max-height: calc(100vh - 270rpx - 88rpx - 160rpx);
	height: v-bind(viewHeight);

	width: 100%;
	margin-bottom: 40rpx;
}

.statusBar {
	display: flex;
	justify-content: space-between;
	align-items: center;
}
</style>