<template>
    <view class="page-container">
        <view class="tap-list-header" v-if="tapData.tapImage">
            <view class="tn-flex">
                <image :src="tapData.tapImage" class="tap-title" mode="scaleToFill"></image>
                <view class="tap-subtitle">{{ tapData.subTitle }}</view>
            </view>
            <view @click="handleGoMore" class="more">更多&nbsp;&nbsp;&nbsp;></view>
        </view>

        <view v-if="isLoading" class="not-data-container">正在加载中...</view>

        <view v-else-if="!hasData" class="not-data-container">暂无数据</view>

        <scroll-view class="tap-content-list" scroll-y v-else>
            <view v-if="tapData.showType === 2 && firstData.id" class="first-item" @click="handleGoDetail(firstData)">
                <image :src="firstData.image" mode="scaleToFill" class="main-image" loading="lazy"></image>
                <view class="first-info">
                    <view class="item-title">{{ firstData.title }}</view>
                    <view class="tn-flex justify-between">
                        <view class="item-createBy ">{{ firstData.createBy }}</view>
                        <view class="item-time">{{ firstData.time }}</view>
                    </view>
                </view>
            </view>

            <template v-if="tapData.showType !== 3">
                <view v-for="item in listData" :key="item.id" class="tap-content-item" @click="handleGoDetail(item)">
                    <image :src="item.image" mode="scaleToFill" class="item-image" loading="lazy"></image>
                    <view class="item-text">
                        <view class="item-title">{{ item.title }}</view>
                        <view class="tn-flex justify-between">
                            <view class="item-createBy ">{{ item.createBy }}</view>
                            <view class="item-time">{{ item.time }}</view>
                        </view>
                    </view>
                </view>
            </template>

            <TnSwiper v-if="tapData.showType === 3" v-model="currentSwiperIndex" :data="listData" height="404">
                <template #default="{ data }">
                    <view class="swiper-data" @click="handleGoDetail(data)">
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
    </view>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import TnSwiper from '@/uni_modules/tuniaoui-vue3/components/swiper/src/swiper.vue';
import { getImageBase64 } from "@/utils/imageUtils";
const props = defineProps({
    tapData: {
        type: Object,
        default: () => ({})
    },
});

const emit = defineEmits(['handleGoDetail', 'handleGoMore']);

const isLoading = ref(false);
const firstData = ref({});
const listData = ref([]);
const currentSwiperIndex = ref(0);

const hasData = computed(() => firstData.value.id || listData.value.length > 0);

const handleGoDetail = (item) => {
    emit('handleGoDetail', item);
};

const handleGoMore = () => {
    emit('handleGoMore', props.tapData.type);
};

watch(
    () => props.tapData,
    async (newData) => {
        if (!newData || !newData.data || newData.data.length === 0) {
            firstData.value = {};
            listData.value = [];
            return;
        }

        isLoading.value = true;
        try {
            const defaultImage = newData.tapImage;
            const rawData = [...newData.data];
            const processedDataPromises = rawData.map(async (item) => {
                let finalImage = defaultImage;
                if (item && item.cover) {
                    try {
                        finalImage = await getImageBase64(item.cover);
                    } catch (err) {
                        console.error(`图片加载失败: ${item.cover}`, err);
                    }
                }
                return { ...item, image: finalImage };
            });
            const resolvedData = await Promise.all(processedDataPromises);
            if (newData.showType === 2) {
                firstData.value = resolvedData[0] || {};
                listData.value = resolvedData.slice(1);
            } else {
                firstData.value = {};
                listData.value = resolvedData;
            }

        } catch (error) {
            console.error("处理 tapData 时发生错误:", error);
            firstData.value = {};
            listData.value = [];
        } finally {
            isLoading.value = false;
        }
    },
    { immediate: true, deep: true }
);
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