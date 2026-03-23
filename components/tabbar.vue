<template>
	<TnTabbar v-model="currentTabbar" fixed>
		<TnTabbarItem v-for="(item, index) in tabbarData" :key="index" :icon="item.icon" :active-icon="item.activeIcon"
			active-color='#4d6bfe' switch-animation :text="item.name" @click='changeTab(index)' />
	</TnTabbar>
</template>

<script setup>
import {
	ref
} from 'vue'
import TnTabbar from '@/uni_modules/tuniaoui-vue3/components/tabbar/src/tabbar.vue'
import TnTabbarItem from '@/uni_modules/tuniaoui-vue3/components/tabbar/src/tabbar-item.vue'
const props = defineProps({
	current: {
		type: Number
	}
})

const currentTabbar = ref(0)
if (props.current) {
	currentTabbar.value = (props.current)
}
console.log(currentTabbar.value)
// 导航栏数据
const tabbarData = ref([{
	name: '路书',
	icon: '/static/icon/ls.png',
	activeIcon: '/static/icon/ls_ed.png',
	pagePath: 'pages/index/index'
},
{
	name: 'AI',
	icon: '/static/icon/ai.png',
	activeIcon: '/static/icon/ai_ed.png',
	pagePath: 'pages/conversations/index/index'
},
{
	name: '智研',
	icon: '/static/icon/zy.png',
	activeIcon: '/static/icon/zy_ed.png',
	pagePath: 'pages/toolboxes/index/index'
},
])

const changeTab = (index) => {
	console.log(tabbarData.value[index].pagePath);
	uni.switchTab({
		url: '/' + tabbarData.value[index].pagePath
	})
	setTimeout(() => {
		currentTabbar.value = props.current
	})
}
</script>