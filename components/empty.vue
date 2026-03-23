<template>
	<view class="empty">
		<image class="img" src="@/static/icon/empty.svg" mode=""></image>
		<view class="tit">暂无数据</view>
		<view class="btn" v-if="dialogue" @click="handleAi">开始对话</view>
	</view>
</template>

<script setup>
	const props = defineProps({
		dialogue:{
			type: Boolean,
			default: false
		}
	})
	const handleAi = () => {
		uni.switchTab({
			url:'/pages/conversations/index/index'
		})
	}
</script>

<style lang="scss">
	.empty{
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		padding-top: 200rpx;
		.img{
			width: 300rpx;
			height: 300rpx;
		}
		.tit{
			margin-top: 20rpx;
			font-size: 28rpx;
			color: #999;
		}
		.btn{
			margin-top: 60rpx;
			width: 300rpx;
			background: #4D6BFE;
			border-radius: 16rpx;
			height: 96rpx;
			text-align: center;
			line-height: 96rpx;
			color: #fff;
			font-size: 28rpx;
		}
	}
</style>