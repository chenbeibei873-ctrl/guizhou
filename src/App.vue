<template>
  <!-- Splash Screen -->
  <div
    v-if="showSplash"
    class="splash-screen"
    :class="{ hidden: isSplashHidden }"
  >
    <div class="splash-background">
      <div class="cover-image">
        <img :src="coverImage" alt="多彩贵州封面" />
      </div>
      <div class="ink-wash-bg"></div>
      <div class="water-ripple-container">
        <div class="water-ripple ripple-1"></div>
        <div class="water-ripple ripple-2"></div>
        <div class="water-ripple ripple-3"></div>
        <div class="water-ripple ripple-4"></div>
        <div class="water-ripple ripple-5"></div>
      </div>
      <div class="splash-content">
        <h1 class="splash-title">
          <span class="title-line-1">醉美</span>
          <span class="title-line-2">黔东南</span>
        </h1>
        <p class="splash-subtitle">探索山水之间的民族风情</p>
        <button class="enter-btn" @click="enterApp">
          <span>开始探索</span>
          <div class="btn-ripple"></div>
        </button>
      </div>
      <div class="splash-footer">
        <p class="footer-text">黔东南旅游电子地图</p>
      </div>
    </div>
  </div>

  <!-- Main App Content -->
  <div v-show="!showSplash" class="app-main">
    <div id="pageContainer">
      <RouterView v-slot="{ Component }">
        <Transition name="page-fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </div>

    <TabBar v-if="showTabBar" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, provide, reactive } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import TabBar from './components/TabBar.vue'
import coverImage from '@image/1封面.png'

const router = useRouter()
const showSplash = ref(true)
const isSplashHidden = ref(false)
const showTabBar = ref(true)

// 提供给子组件控制TabBar显示的函数
const setTabBarVisible = (visible: boolean) => {
  showTabBar.value = visible
}
provide('setTabBarVisible', setTabBarVisible)

// 全局照片存储
interface SpotPhotoData {
  spotId: number
  spotName: string
  photos: string[]
  checkedAt: Date
}

const spotPhotosData = reactive<SpotPhotoData[]>([])

// 添加景点照片
const addSpotPhotos = (spotId: number, spotName: string, photos: string[]) => {
  if (photos.length === 0) return
  
  // 检查是否已存在该景点的照片
  const existingIndex = spotPhotosData.findIndex(item => item.spotId === spotId)
  
  if (existingIndex >= 0) {
    // 更新现有照片
    spotPhotosData[existingIndex].photos = photos
    spotPhotosData[existingIndex].checkedAt = new Date()
  } else {
    // 添加新的景点照片
    spotPhotosData.push({
      spotId,
      spotName,
      photos,
      checkedAt: new Date()
    })
  }
}

// 获取所有照片（用于游后页面展示）
const getAllPhotos = () => {
  return spotPhotosData.flatMap(item => 
    item.photos.map(photo => ({
      url: photo,
      location: item.spotName,
      caption: item.spotName,
      checkedAt: item.checkedAt
    }))
  )
}

// 获取照片总数
const getPhotoCount = () => {
  return spotPhotosData.reduce((count, item) => count + item.photos.length, 0)
}

// 获取每个景点的照片数量
const getPhotoCountBySpot = () => {
  return spotPhotosData.map(item => ({
    spotName: item.spotName,
    photoCount: item.photos.length
  }))
}

// 独立的打卡记录系统（不依赖照片）
interface CheckedSpot {
  spotName: string
  checkedAt: Date
  coordinates?: [number, number]
}

const checkedSpots = reactive<CheckedSpot[]>([])

// 打卡景点（不需要照片）
const checkInSpot = (spotName: string, coordinates?: [number, number]) => {
  // 检查是否已经打卡过
  const existingIndex = checkedSpots.findIndex(spot => spot.spotName === spotName)
  if (existingIndex === -1) {
    checkedSpots.push({
      spotName,
      checkedAt: new Date(),
      coordinates
    })
  }
}

// 获取所有打卡景点
const getCheckedSpots = () => {
  return checkedSpots
}

// 获取打卡景点数量
const getCheckedSpotsCount = () => {
  return checkedSpots.length
}

// 提供照片相关方法给子组件
provide('addSpotPhotos', addSpotPhotos)
provide('getAllPhotos', getAllPhotos)
provide('getPhotoCount', getPhotoCount)
provide('getPhotoCountBySpot', getPhotoCountBySpot)
provide('getCheckedSpotsCount', getCheckedSpotsCount)
provide('checkInSpot', checkInSpot)
provide('getCheckedSpots', getCheckedSpots)

// 路线持久化状态
// 注意：为了避免循环依赖，这里使用 any 类型，实际上是 RouteData
const persistentRoute = ref<any>(null)
const persistentCheckedIds = ref<number[]>([])

const setPersistentRoute = (route: any) => {
  persistentRoute.value = route
}

const setPersistentCheckedIds = (ids: number[]) => {
  persistentCheckedIds.value = ids
}

provide('persistentRoute', persistentRoute)
provide('persistentCheckedIds', persistentCheckedIds)
provide('setPersistentRoute', setPersistentRoute)
provide('setPersistentCheckedIds', setPersistentCheckedIds)

const enterApp = () => {
  router.replace({ name: 'directory' })
  
  isSplashHidden.value = true
  setTimeout(() => {
    showSplash.value = false
  }, 500)
}

onMounted(() => {
  // 可以在这里添加启动逻辑
})
</script>

<style scoped>
.splash-screen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  transition: opacity 0.5s ease, transform 0.5s ease;
}

.splash-screen.hidden {
  opacity: 0;
  transform: scale(1.1);
  pointer-events: none;
}

.splash-background {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.cover-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.cover-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(0.8);
}

.ink-wash-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background:
    radial-gradient(ellipse at 30% 20%, rgba(194, 24, 91, 0.15) 0%, transparent 50%),
    radial-gradient(ellipse at 70% 80%, rgba(210, 134, 74, 0.1) 0%, transparent 50%);
  animation: breathe 8s ease-in-out infinite;
  z-index: 1;
}

@keyframes breathe {
  0%, 100% { opacity: 0.6; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.05); }
}

.water-ripple-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  pointer-events: none;
  overflow: hidden;
}

.water-ripple {
  position: absolute;
  border: 2px solid rgba(255,255,255,0.3);
  border-radius: 50%;
  animation: ripple-expand 4s ease-out infinite;
  box-shadow: 
    0 0 10px rgba(255,255,255,0.3),
    0 0 20px rgba(255,255,255,0.2),
    0 0 30px rgba(255,255,255,0.1),
    inset 0 0 10px rgba(255,255,255,0.1);
}

.ripple-1 {
  width: 100px;
  height: 100px;
  top: 20%;
  left: 15%;
  animation-delay: 0s;
}

.ripple-2 {
  width: 150px;
  height: 150px;
  top: 60%;
  left: 70%;
  animation-delay: 1s;
}

.ripple-3 {
  width: 80px;
  height: 80px;
  top: 40%;
  left: 50%;
  animation-delay: 2s;
}

.ripple-4 {
  width: 120px;
  height: 120px;
  top: 75%;
  left: 30%;
  animation-delay: 3s;
}

.ripple-5 {
  width: 90px;
  height: 90px;
  top: 30%;
  left: 80%;
  animation-delay: 1.5s;
}

@keyframes ripple-expand {
  0% {
    transform: scale(0) rotate(45deg);
    opacity: 0.8;
    border-width: 3px;
  }
  100% {
    transform: scale(3) rotate(45deg);
    opacity: 0;
    border-width: 1px;
  }
}

.splash-content {
  position: relative;
  z-index: 10;
  text-align: center;
  padding: 40px;
}

.splash-title {
  font-size: 48px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 16px;
  margin-top: -100px;
  text-shadow: 0 4px 30px rgba(194, 24, 91, 0.4);
  letter-spacing: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.title-line-1 {
  font-size: 64px;
  font-weight: 700;
  text-align: center;
  letter-spacing: 8px;
  margin-bottom: 0px;
  font-family: "FZGuLi-S12S", "方正古隶简", "FZLiBian-S02S", "方正隶变简体", "LiSu", "隶书", serif;
}

.title-line-2 {
  font-size: 64px;
  font-weight: 700;
  text-align: center;
  letter-spacing: 12px;
  align-self: center;
  text-shadow: 0 4px 30px rgba(194, 24, 91, 0.4);
  font-family: "SimHei", "黑体", "Microsoft YaHei", "微软雅黑", "PingFang SC", sans-serif;
}

.splash-subtitle {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 48px;
  letter-spacing: 2px;
}

.enter-btn {
  position: relative;
  padding: 8px 48px;
  background: linear-gradient(135deg, var(--color-pink-primary) 0%, var(--color-pink-dark) 100%);
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 20px rgba(194, 24, 91, 0.4);
  overflow: hidden;
  margin-top: 200px;
  clip-path: polygon(10% 0%, 90% 0%, 100% 50%, 90% 100%, 10% 100%, 0% 50%);
  animation: float 3s ease-in-out infinite;
}

.enter-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 30px rgba(194, 24, 91, 0.5);
}

.enter-btn:active {
  transform: translateY(0);
}

.btn-ripple {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.3) 0%, transparent 70%);
  transform: translate(-50%, -50%) scale(0);
  animation: ripple 2s ease-out infinite;
}

@keyframes ripple {
  0% { transform: translate(-50%, -50%) scale(0); opacity: 1; }
  100% { transform: translate(-50%, -50%) scale(1); opacity: 0; }
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
}

.splash-footer {
  position: absolute;
  bottom: 40px;
  left: 0;
  right: 0;
  text-align: center;
}

.footer-text {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  letter-spacing: 2px;
}

/* Main App */
.app-main {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, var(--color-blue-darker) 0%, var(--color-black) 100%);
}

#pageContainer {
  flex: 1;
  overflow: hidden;
  padding-bottom: 60px;
}

/* Page Transitions */
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.page-fade-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.page-fade-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>

<style>
/* ========================================
   Guizhou Color Theme - Global Variables
   ======================================== */
:root {
  /* Primary Colors */
  --color-pink-primary: #c2185b;
  --color-pink-light: #d81b60;
  --color-pink-lighter: #e91e63;
  --color-pink-dark: #a0134d;
  
  --color-blue-primary: #1a3a8f;
  --color-blue-light: #1565c0;
  --color-blue-dark: #0d47a1;
  --color-blue-darker: #0a2f6f;
  
  --color-brown-primary: #d2864a;
  --color-brown-light: #e09b5f;
  --color-brown-dark: #bf6e3f;
  --color-brown-darker: #a0522d;
  
  /* Neutral Colors */
  --color-white: #ffffff;
  --color-black: #000000;
  --color-gray-light: #f5f5f5;
  --color-gray: #9e9e9e;
  --color-gray-dark: #424242;
  
  /* Geometric Design - No Rounded Corners */
  --border-radius: 0;
}

/* Global Sharp Edge Override */
* {
  border-radius: var(--border-radius) !important;
}

/* Diamond Shape Utility */
.diamond-accent {
  width: 20px;
  height: 20px;
  background: var(--color-pink-primary);
  transform: rotate(45deg);
  display: inline-block;
}

.diamond-accent-blue {
  background: var(--color-blue-primary);
}

.diamond-accent-brown {
  background: var(--color-brown-primary);
}
</style>

