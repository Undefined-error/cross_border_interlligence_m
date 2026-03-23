<template>
    <view>
        <TopNavbar :title="title" :adjust-position="false" />

        <image @click="newChat" :style="{ top: (systemInfo.statusBarHeight + 6) + 'px' }" class="history-icon"
            src="https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/star_r.svg" mode="widthFix" />

        <view class="chatRoomContainer">
            <!-- 空状态 -->
            <view v-if="![1, 3].includes(getAnserStatus) && getMessages.length == 0" class="empty-state">
                <image class="logo-icon"
                    src="https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/logo.svg"
                    mode="widthFix" />
                <text class="phone-number">{{ userInfo.nickName }}，你好哇~</text>
                <text class="assistant-message">
                    我是您的私人出海小助手，出海问题都可以问我哦！
                </text>
            </view>

            <!-- 对话列表 -->
            <scroll-view v-else class="message-list" scroll-y :scroll-top="autoScrollEnabled ? scrollTopDiy : undefined"
                scroll-with-animation @scroll="handleScroll" :lower-threshold="100" @touchstart="onUserTouch"
                @scrolltolower="onReadBottom">
                <view :style="{ height: systemInfo.statusBarHeight + 4 + 'px' }"></view>
                <view v-for="(msg, index) in getMessages" :key="msg.id" class="message-item">
                    <!-- 用户提问 -->
                    <view v-if="msg.role === 'user'" class="question">
                        <text class="question-text">{{ msg.prompt }}</text>
                    </view>

                    <!-- 助手打字动画 -->
                    <view
                        v-if="getMessages[getMessages.length - 1].role !== 'assistant' && index === getMessages.length - 1 && getAssistantStatus"
                        class="typing-indicator">
                        <span class="dot" v-for="n in 3" :key="n"></span>
                    </view>

                    <!-- 助手回答 -->
                    <view v-if="msg.role === 'assistant' && (msg.think || msg.text)" class="answer">
                        <view class="answer-bubble">
                            <!-- 深度思考中 -->
                            <view v-if="expandedSet.has(index) && msg.toolType != '无需思考'" @click="toggleThink(index)"
                                class="openThink">
                                <!-- 顶部导航 -->
                                <view class="think-content">
                                    <view class="thinkNav">
                                        <view class="son">
                                            <image style="width: 60rpx; height: 60rpx; margin-right: 20rpx;"
                                                src="https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/blackStar.svg" />
                                            <view>
                                                <text>{{ msg.toolType }}</text>
                                            </view>
                                        </view>
                                        <TnIcon name="up" />
                                    </view>

                                    <!-- 框线与蓝点+竖线 -->
                                    <view class="blueBox">
                                        <view class="blue-dot">
                                            <view class="dot-son"></view>
                                        </view>
                                        <!-- 思考文本 -->
                                        <text class="think-text">{{ msg.think }}</text>
                                    </view>
                                </view>
                            </view>

                            <!-- 已完成思考，显示用时 -->
                            <view v-else-if="!expandedSet.has(index) && msg.toolType != '无需思考'"
                                @click="toggleThink(index)" class="think-content">
                                <view style="display: flex;align-items: center;margin-right: auto;">
                                    <image style="width: 60rpx;height: 60rpx;margin-right: 20rpx;"
                                        src="https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/blackStar.svg">
                                    </image>
                                    <text class="think-text ok-think">
                                        {{ msg.toolType }}
                                    </text>
                                </view>

                                <TnIcon name="down" />
                            </view>

                            <!-- 回答文本 -->
                            <view class="answer-text" v-html="msg.text"></view>
                        </view>
                    </view>

                    <!-- 参考文献 -->
                    <view v-if="msg.data_select && msg.data_select.length > 0">
                        <view>参考文献(共{{ msg.data_select.length }}篇)</view>
                        <view v-for="(element, index) in msg.data_select" :key="index" @click="openLink(element)">
                            <view>{{ element.title ?? element.file_name }}</view>
                            <view>{{ element.content= '' ? '未解析到有效信息' : element.content }}</view>
                        </view>
                    </view>
                </view>
            </scroll-view>

            <view class="bottomAction" v-if="showBottomBtn" @click="scrollToBottom">
                <image class="svgIcon"
                    src="https://www.shadysidedev.cn/resources/cross_border_interlligence_m/aiQA/down.svg"></image>
            </view>
        </view>

        <TnOverlay :show="getOverlayStatus" :duration="250" :opacity="0.3" />

        <KeyBordArea ref="kb" class="keyboard-area" :title="title" :changeTitle="changeTitle" />
        <!-- 添加占位元素 -->
        <view v-if="true" class="keyboard-placeholder"></view>
        <SecurityZone position="bottom" />
    </view>
</template>

<script setup>
import { useAiQAStore } from '@/store/aiQA';
import { storeToRefs } from 'pinia';
import KeyBordArea from '../keyBordArea'
import { ref, watch, nextTick } from 'vue';
import { onLoad, onUnload } from '@dcloudio/uni-app';
import TnIcon from '@/uni_modules/tuniaoui-vue3/components/icon/src/icon.vue';
import TnOverlay from '@/uni_modules/tuniaoui-vue3/components/overlay/src/overlay.vue';
import TopNavbar from '@/components/topNavbar.vue';
import SecurityZone from '@/components/securityZone.vue';

const title = ref('新的对话');
const userInfo = uni.getStorageSync('userInfo');
const { getMessages, getOverlayStatus, getAnserStatus, getAssistantStatus } = storeToRefs(useAiQAStore());
const { setHistory, setSocketReConnect } = useAiQAStore();
const scrollTopDiy = ref(99999);

const systemInfo = uni.getSystemInfoSync();
// 记录思考开始时间
const thinkingStartTime = ref(null);
// 记录思考时长
const thinkingDuration = ref(0);
// 定时器
let timer = null;
// 输入
const kb = ref(null)
// 折叠状态集合
const expandedSet = ref(new Set())
// 展示下拉按钮
const showBottomBtn = ref(false)
// 1. 用来记住上一次 scrollTop
const lastScrollTop = ref(0)
// 自动滚动状态
const autoScrollEnabled = ref(true)
const watchScrollStop = ref(false)
// 当前思考
const thinkingIndex = ref(null)
// 切换折叠/展开
function toggleThink(id) {
    const set = expandedSet.value
    if (set.has(id)) set.delete(id)
    else set.add(id)
}
function handleScroll(e) {
    const { scrollHeight, scrollTop } = e.target
    if (scrollHeight - scrollTop > 700) {
        showBottomBtn.value = true
    } else {
        showBottomBtn.value = false
    }
    lastScrollTop.value = scrollTop
}
// 点击按钮滚到底
function scrollToBottom() {
    scrollTopDiy.value = lastScrollTop.value
    setTimeout(() => {
        autoScrollEnabled.value = true
        scrollTopDiy.value = 99999
        lastScrollTop.value = scrollTopDiy.value
    }, 50);
}
// 触底
function onReadBottom() {
    showBottomBtn.value = false
    watchScrollStop.value = false
}
// 触摸屏幕，可以控制暂停滚动
function onUserTouch(e) {
    watchScrollStop.value = true
}
watch(getAnserStatus, (newStatus) => {
    if (newStatus === 3) {
        // 当进入思考状态时，记录开始时间
        thinkingStartTime.value = Date.now();
        // 启动定时器
        timer = setInterval(() => {
            if (thinkingStartTime.value) {
                thinkingDuration.value = Math.floor((Date.now() - thinkingStartTime.value) / 1000);
            }
        }, 1000);
        thinkingIndex.value = getMessages.value.length - 1;
        expandedSet.value.add(thinkingIndex.value);
    } else {
        // 当思考状态结束时，清空计时
        clearInterval(timer);
        thinkingStartTime.value = null;
        thinkingDuration.value = 0;

        // 折叠回去
        if (thinkingIndex.value !== null) {
            expandedSet.value.delete(thinkingIndex.value);
            thinkingIndex.value = null;
        }
    }
});

watch(
    () => {
        const last = getMessages.value[getMessages.value.length - 1]
        return {
            text: last?.text,
            think: last?.think,
            prompt: last?.prompt
        }
    },
    async () => {
        await nextTick()
        // 禁止滚动
        if (!autoScrollEnabled.value || watchScrollStop.value) return
        scrollTopDiy.value += 100 // 你的滚动逻辑
    }
)

// 初始化
onLoad((e) => {
    setSocketReConnect()
    if (e.title || e.question) {
        title.value = e.title || e.question;
    }
    if (e.question) {
        // 加载完再发送
        nextTick(() => {
            setHistory([])
            kb.value.sendMsgFn({ question: e.question });
        })
    }
})

function changeTitle(newTitle) {
    title.value = newTitle
}
// 新会话
function newChat() {
    uni.showModal({
        title: '新会话',
        content: '您确定打开新的会话吗？',
        success: async (res) => {
            if (res.confirm) {
                setHistory([])
                kb.value.stopMsg();
                uni.redirectTo({
                    url: '/pages/conversations/index/chatRoom/index'
                })
            }
        }
    })
}

onUnload(() => {
    if ([1, 3].includes(getAnserStatus.value)) {
        kb.value.stopMsg()
    }
})

</script>

<style lang="scss" scoped>
@use "./index.scss";
</style>