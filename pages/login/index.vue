<template>
	<!-- <SecurityZone /> -->
	<view class="login-container">
		<view class="logo-container">
			<image src="@/static/icon/jobImg.svg" class="logo"></image>
			<image src="@/static/icon/lhls.svg" class="lhls-image" mode="scaleToFill"></image>
		</view>
		<view class="bottom-container">
			<view class="nav-container justify-between tn-flex">

				<view class="tn-flex items-center" @click="goHome">
					<image src="@/static/icon/return-left.svg" mode="scaleToFill" class="back-icon"></image>
					<view class="back-text">返回首页</view>
				</view>
				<text class="welcome-text">欢迎登录</text>
			</view>
			<view>
				<view class="input-group">
					<view class="phoneBox">
						<tn-input v-model="loginForm.phoneNumber" type="number" placeholder="请输入您的电话号码"
							@change="phoneNumberValidate">
							<template #prefix>
								<view style="margin-right:16rpx;font-weight: 400;font-size: 28rpx;color: #333333">+86
								</view>
							</template>
						</tn-input>
						<view class="error-text" v-if="phoneError">{{ phoneError }}</view>
					</view>
				</view>
				<view class="input-group">
					<view class="verification-code">
						<tn-input v-model="loginForm.code" placeholder="输入短信验证码" maxlength="12"
							@change="codeErrorNull" />
					</view>
					<view class="error-text" v-if="codeError">{{ codeError }}</view>
					<view class="get_code_button">
						<tn-button :disabled="isSending || countdown > 0" @click="getVerificationCode">
							{{ countdown > 0 ? `${countdown}s` : '获取验证码' }}</tn-button>
					</view>
				</view>
				<view class="agreement-text">
					注册登录即代表已阅读并同意我们的
					<text class="agreement-link" @click="goProtocol">用户协议</text>
					与
					<text class="agreement-link" @click="goProtocol">隐私政策</text>，未注册的手机号将自动注册
				</view>
				<view class="login-button">
					<tn-button type="primary" form-type="submit" class="" @click="onSubmit">立即登录</tn-button>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, onUnmounted } from 'vue';
// import { TnIcon, TnInput, TnButton, TnPicker } from '@/uni_modules/tuniaoui-vue3';
import { sendLoginCode, loginByPhone } from '@/api/login/index.js'
import { useUserStore } from '@/store/userStore.js';



const phoneError = ref('');
const codeError = ref('');
const loginForm = ref({
	phoneNumber: null,
	code: null
});
let interval;
// 验证码相关
const countdown = ref(0);
const isSending = ref(false);
const userStore = useUserStore();
const goProtocol = () => {
	uni.navigateTo({ url: `/components/privacyPolicy` });
}
// 表单提交处理
const onSubmit = () => {
	const phoneNub = validatePhoneNumber(loginForm.value.phoneNumber);
	if (phoneNub) {
		phoneError.value = '请输入正确的手机号';
		return;
	}
	if (loginForm.value.code == null || loginForm.value.code == "") {
		codeError.value = "请输入验证码";
		return;
	}
	handleLogin()
};
const goHome = () => {
	uni.switchTab({
		url: '/pages/index/index'
	});
}
const validatePhoneNumber = (phone) => {
	return !/^1[3-9]\d{9}$/.test(phone);
};
const phoneNumberValidate = () => {
	const phoneNub = validatePhoneNumber(loginForm.value.phoneNumber);
	if (phoneNub) {
		phoneError.value = '请输入正确的手机号';
	} else {
		phoneError.value = null;
	}
}
const codeErrorNull = () => {
	if (loginForm.value.code == null || loginForm.value.code === "") {
		codeError.value = "请输入验证码";
	} else if (!/^\d+$/.test(loginForm.value.code)) {
		codeError.value = "验证码必须为数字";
	} else {
		codeError.value = null;
	}
};
// 获取验证码逻辑
const getVerificationCode = async () => {
	if (countdown.value > 0 || isSending.value) return;
	const phoneNub = validatePhoneNumber(loginForm.value.phoneNumber);
	if (phoneNub) {
		phoneError.value = '请输入正确的手机号';
		return;
	}
	isSending.value = true;

	try {
		const response = await sendLoginCode(loginForm.value.phoneNumber);
		if (response.code === 200) {
			uni.showToast({
				title: '短信发送成功',
				icon: 'success',
				duration: 2000
			});

			countdown.value = 60;
			interval = setInterval(() => {
				if (countdown.value > 0) {
					countdown.value -= 1
				} else {
					clearInterval(interval)
				}
			}, 1000)
		} else {
			uni.showToast({
				title: response.msg || '验证码发送失败',
				icon: 'none',
				duration: 2000
			});
		}
	} catch (error) {
		uni.showToast({
			title: '验证码发送失败',
			icon: 'none',
			duration: 2000
		});
	} finally {
		isSending.value = false;
	}
};

// 处理登录的方法
const handleLogin = async () => {

	const response = await loginByPhone({ phoneNumber: loginForm.value.phoneNumber, code: loginForm.value.code });
	if (response.code === 200) {
		const token = response.token;
		const userInfo = response.data;
		//TODO 存储token到本地存储中
		userStore.setToken(token);
		userStore.setUserInfo(userInfo);
		uni.setStorageSync('token', token);
		uni.setStorageSync('userInfo', userInfo);
		uni.showToast({
			title: '登录成功',
			icon: 'success',
			duration: 2000
		});
		countdown.value = 0;
		goHome();
	} else {
		uni.showToast({
			title: response.msg || '登录失败',
			icon: 'none',
			duration: 2000
		});
	}


};
// 在页面卸载时清除定时器
onUnmounted(() => {
	if (interval) {
		clearInterval(interval);
	}
});
</script>

<style scoped lang="scss">
@import './index.scss';
</style>
