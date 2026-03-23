<template>
	<view class="page-container">
		<!-- 热点聚焦头部 -->
		<view class="tap-list-header" v-if="tapData">
			<view class="tn-flex">
				<image :src="tapData.tapImage" class="tap-title" mode="scaleToFill"></image>
				<view class="tap-subtitle">{{ tapData.subTitle }}</view>
			</view>
			<view @click="goMore(tapData.type)" class="more">更多&nbsp;&nbsp;&nbsp;></view>
		</view>
		<!-- 热点列表 -->
		<scroll-view class="tap-content-list" scroll-y v-if="firstData.id || (listData && listData.length > 0)">
			<view v-if="tapData.showType === 2" class="first-item" @click="goDetail(firstData)">
				<image :src="firstData.image" mode="scaleToFill" class="main-image" loading="lazy"></image>
				<view class="first-info">
					<view class="item-title">{{ firstData.title }}</view>
					<view class="tn-flex justify-between">
						<view class="item-createBy ">{{ firstData.createBy }}</view>
						<view class="item-time">{{ firstData.time }}</view>
					</view>
				</view>
			</view>
			<view v-for="(item, index) in listData" :key="index" class="tap-content-item" v-if="tapData.showType !== 3"
				@click="goDetail(item)">
				<image :src="item.image" mode="scaleToFill" class="item-image" loading="lazy"></image>
				<view class="item-text">
					<view class="item-title">{{ item.title }}</view>
					<view class="tn-flex justify-between">
						<view class="item-createBy ">{{ item.createBy }}</view>
						<view class="item-time">{{ item.time }}</view>
					</view>
				</view>
			</view>
			<TnSwiper v-model="currentSwiperIndex" :data="listData" v-if="tapData.showType === 3" height="404">
				<template #default="{ data }">
					<view class="swiper-data" @click="goDetail(data)">
						<image :src="data.image" mode="scaleToFill" class="swiper-image" loading="lazy" />
						<view class="swiper-text">
							<view class="swiper-title">{{ data.title }}</view>
							<view class="tn-flex justify-between" style="margin-top: 16rpx">
								<view class="swiper-time-text">{{ data.createBy }}</view>
								<view class="swiper-time-text">{{ data.time }}</view>
							</view>
						</view>
						<view class="swiper-mask"></view>
					</view>
				</template>
			</TnSwiper>
		</scroll-view>
		<view v-else class="not-data-container">暂无数据</view>
	</view>
</template>

<script setup>
import { ref, watch } from 'vue';
import TnSwiper from '@/uni_modules/tuniaoui-vue3/components/swiper/src/swiper.vue';
import { getImageBase64 } from "@/utils/imageUtils";
import SecurityZone from '@/components/securityZone.vue';

const props = defineProps({
	tapData: {
		type: Object
	},
	data: {
		type: Array
	}
});

const tapData = ref({});
const listData = ref([]);
const currentSwiperIndex = ref(0);
const firstData = ref({});

watch(
	[() => props.tapData, () => props.data], async () => {
		if (props.tapData && props.data) {
			tapData.value = props.tapData;
			const processData = (data) => {
				const defaultImage = props.tapData.tapImage;
				return data.map(item => ({
					...item,
					image: item && item.cover ? defaultImage : null,
					_loading: !!item && item.cover
				}));
			};

			if ([1, 3].includes(props.tapData.showType)) {
				listData.value = processData(props.data);
				listData.value.forEach(async (item, index) => {
					if (!item._loading) return;

					try {
						const base64Img = await getImageBase64(item.cover);
						listData.value = listData.value.map((v, i) =>
							i === index ? { ...v, image: base64Img } : v
						);
					} catch (err) {
						console.error('图片加载失败:', err);
					}
				});
			} else {
				firstData.value = processData([props.data[0]])[0];
				listData.value = processData(props.data.slice(1));
				if (firstData.value._loading) {
					getImageBase64(firstData.value.cover)
						.then(img => {
							firstData.value = { ...firstData.value, image: img };
						})
						.catch(() => { });
				}
				listData.value.forEach(async (item, index) => {
					if (!item._loading) return;
					try {
						const base64Img = await getImageBase64(item.cover);
						listData.value = listData.value.map((v, i) =>
							i === index ? { ...v, image: base64Img } : v
						);
					} catch (err) {
						console.error('图片加载失败:', err);
					};
				});
			}
		}
	},
	{ immediate: true }
);

const goDetail = (item, title) => {
	console.log(item, '====goDetail');
	const { image, ...rest } = item;
	uni.setStorageSync('contentDetail', JSON.stringify(rest));
	if (title) {
		uni.setStorageSync('contentTitle', title);
	} else {
		uni.setStorageSync('contentTitle', '');
	}
	uni.navigateTo({ url: `/pages/index/contentDetail/index?id=${item.id}` });
};
const goMore = (type) => {
	uni.navigateTo({ url: `/pages/index/more/index?type=${type}` });
};
</script>
<style scoped lang='scss'>
@import './tapList.scss';

.not-data-container {
	text-align: center;
	padding: 32rpx 32rpx;
	color: #999999;
}

:deep(.uni-swiper-slide-frame) {
	width: 92% !important;
}

:deep(.swiper-data) {
	border-radius: 32rpx;
	margin-right: 4rpx;
	overflow: hidden;

}
</style>
