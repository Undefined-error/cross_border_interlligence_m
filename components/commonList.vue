<template>
    <view v-for="(item, index) in articleList" :key="index" class="tap-content-item" @click="handleItemClick(item)">
        <image :src="item.image" mode="scaleToFill" class="item-image"></image>
        <view class="item-text">
            <view class="item-title">{{ item.title }}</view>
            <view class="tn-flex justify-between">
                <view class="item-source">{{ item.createBy }}</view>
                <view class="item-time">{{ item.createTime }}</view>
            </view>
        </view>
    </view>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';

const props = defineProps({
    articleList: {
        type: Array,
        default: () => []
    }
});
const emits = defineEmits(['articleClick']);

const handleItemClick = (item) => {
    emits('articleClick', item);
};
</script>

<style scoped lang="scss">
.tap-content-item {
    display: flex;
    align-items: center;
    height: 214rpx;
    background: #FFFFFF;
    border-radius: 8rpx 8rpx 8rpx 8rpx;
    margin-bottom: 16rpx;
    padding: 32rpx;
}

.item-image {
    width: 200rpx;
    height: 150rpx;
    margin-right: 32rpx;
    background: #FFFFFF;
    border-radius: 8rpx 8rpx 8rpx 8rpx;
}

.item-text {
    flex: 1;
}

.item-title {
    font-weight: bold;
    font-size: 28rpx;
    color: #333333;
    line-height: 42rpx;
    margin-bottom: 30rpx;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.item-source {
    font-weight: 400;
    font-size: 24rpx;
    color: #666666;
}

.item-time {
    font-weight: 400;
    font-size: 24rpx;
    color: #666666;
    margin-left: 10rpx;
}
</style>
