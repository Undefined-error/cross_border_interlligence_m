<script>
export default {
	onLaunch: function () {
		uni.hideTabBar()
		console.log('App Launch')
	},
	onShow: function () {
		console.log('App Show')
	},
	onHide: function () {
		console.log('App Hide')
	}
}
</script>

<style lang="scss">
/*每个页面公共css */
@import '@/uni_modules/tuniaoui-vue3/index.css';
@import '@/style/index.scss';
</style>