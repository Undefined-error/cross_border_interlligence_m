<template>
    <TopNavbar title="历史记录"/>
    <view class="room">
        <!-- <view class="navTile">
            <view @click="goBack" class="nav-item">
                <TnIcon name="left" color="#484848" size="26px" />
            </view>
            <view class="nav-title" style="color: #484848;">历史记录</view>
            <view class="nav-item" @click="newChat">
                <image class="history-icon" src="https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/star_r.svg" mode="widthFix" />
            </view>
        </view> -->
        <view class="zw"></view>
        <view class="card-container" v-if="tableData.length > 0">
            <view class="card" v-for="(item, index) in tableData" :key="index" @click="goChatRoom(item)">
                <view class="title">{{ item.columnName }}</view>
                <view class="action">
                    <text>{{ item.createTime }}</text>
                    <view class="do" :class="{ 'hover': hoverIndex === index }" @click.stop="handleDelete(item)">
                        <TnIcon name="delete" color="#ffffff" size="24rpx" />
                    </view>
                </view>
            </view>
        </view>
		<view class="card-container" v-else>
			<Empty :dialogue="true"></Empty>
		</view>
    </view>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useAiQAStore } from '@/store/aiQA';
import { getDialogueList, deleteDialogue, getInfo } from '@/api/history/index.js'
import TnIcon from '@/uni_modules/tuniaoui-vue3/components/icon/src/icon.vue';
import TopNavbar from '@/components/topNavbar.vue';
import Empty from '@/components/empty.vue'
const { setHistory } = useAiQAStore();
const total = ref(0)
const tableData = ref([])
const hoverIndex = ref(-1)
const queryParams = reactive({
    columnName: '',
    pageNum: 1,
    pageSize: 10
})


// 历史会话列表
const getDataList = async () => {
    queryParams.columnName = queryParams.columnName.trim() || ''
    const res = await getDialogueList(queryParams)
    if (res && res.code === 200) {
        tableData.value = res.rows
        total.value = res.total
    }
}
// 处理删除操作
const handleDelete = async (item) => {
    uni.showModal({
        title: '确认删除',
        content: '您确定要删除这条历史记录吗？',
        success: async (res) => {
            if (res.confirm) {
                const res = await deleteDialogue({ id: item.id })
                if (res && res.code === 200) {
                    getDataList()
                }
            }
        }
    })
}
// 回显聊天记录
const goChatRoom = async (item) => {
    let res = await getInfo(item.id)
    if (res && res.code === 200) {
        setHistory(res.data.msgList)
        uni.navigateTo({
            url: '/pages/conversations/index/chatRoom/index?title=' + item.columnName + '&id=' + item.id + '&type=history'
        })
    }
}
// 新会话
function newChat() {
    uni.showModal({
        title: '新会话',
        content: '您确定打开新的会话吗？',
        success: async (res) => {
            if (res.confirm) {
                setHistory([])
                uni.redirectTo({
                    url: '/pages/conversations/index/chatRoom/index'
                })
            }
        }
    })
}
// 返回
function goBack() {
    uni.navigateBack() // 返回上一级页面
}
// 组件挂载时获取数据
onMounted(getDataList)
</script>

<style lang="scss" scoped>
@use "./index.scss";
</style>