<template>
  <div class="directory-page">
    <!-- 背景图 -->
    <div class="background-image">
      <img :src="bgImage" alt="Background" class="bg-img" />
      <div class="bg-overlay"></div>
    </div>

    <!-- 主内容 -->
    <div class="main-content">
      <!-- 标题 -->
      <h1 class="page-title">探索黔东南</h1>

      <!-- 目录卡片 -->
      <div class="directory-cards">
        <!-- 未游先知 -->
        <div class="directory-card pre-trip-card">
          <div class="card-header">
            <h2 class="card-title">未游先知</h2>
          </div>
          <div class="card-content">
            <div class="content-item" @click="navigateTo('panorama')">
              <img :src="iconPanorama" alt="全景感知" class="item-icon" />
              <span class="item-text">全景感知</span>
            </div>
            <div class="content-item" @click="navigateTo('festival')">
              <img :src="iconFestival" alt="民族节日" class="item-icon" />
              <span class="item-text">民族节日</span>
            </div>
            <div class="content-item" @click="navigateTo('song')">
              <img :src="iconSong" alt="民族歌舞" class="item-icon" />
              <span class="item-text">民族歌舞</span>
            </div>
            <div class="content-item" @click="navigateTo('embroidery')">
              <img :src="iconEmbroidery" alt="民族刺绣" class="item-icon" />
              <span class="item-text">民族刺绣</span>
            </div>
            <div class="content-item" @click="navigateTo('food')">
              <img :src="iconFood" alt="特色美食" class="item-icon" />
              <span class="item-text">特色美食</span>
            </div>
          </div>
        </div>

        <!-- 游中体验 -->
        <div class="directory-card during-trip-card">
          <div class="card-header">
            <h2 class="card-title">游中体验</h2>
          </div>
          <div class="card-content">
            <div class="content-item" @click="navigateToRoute('recommended')">
              <img :src="iconRecommended" alt="推荐路线" class="item-icon" />
              <span class="item-text">推荐路线</span>
            </div>
            <div class="content-item" @click="navigateToRoute('custom')">
              <img :src="iconCustom" alt="创建我的路线" class="item-icon" />
              <span class="item-text">创建我的路线</span>
            </div>
            <div class="content-item" @click="navigateToRoute('map')">
              <img :src="iconMap" alt="地图探索" class="item-icon" />
              <span class="item-text">地图探索</span>
            </div>
          </div>
        </div>

        <!-- 游后回味 -->
        <div class="directory-card post-trip-card">
          <div class="card-header">
            <h2 class="card-title">游后回味</h2>
          </div>
          <div class="card-content">
            <div class="content-item" @click="navigateToPostTrip('photos')">
              <img :src="iconPhotos" alt="精彩瞬间" class="item-icon" />
              <span class="item-text">精彩瞬间</span>
            </div>
            <div class="content-item" @click="navigateToPostTrip('footprints')">
              <img :src="iconFootprints" alt="足迹地图" class="item-icon" />
              <span class="item-text">足迹地图</span>
            </div>
            <div class="content-item" @click="navigateToPostTrip('footprints')">
              <img :src="iconComments" alt="评论分享" class="item-icon" />
              <span class="item-text">评论分享</span>
            </div>
            <div class="content-item" @click="navigateToPostTrip('souvenirs')">
              <img :src="iconSouvenirs" alt="纪念品推荐" class="item-icon" />
              <span class="item-text">纪念品推荐</span>
            </div>
            <div class="content-item" @click="navigateToPostTrip('impression')">
              <img :src="iconImpression" alt="黔东南印象" class="item-icon" />
              <span class="item-text">黔东南印象</span>
            </div>
            <div class="content-item" @click="navigateToPostTrip('report')">
              <img :src="iconReport" alt="旅游报告" class="item-icon" />
              <span class="item-text">旅游报告</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="explore-button-wrapper">
        <button class="explore-button" @click="navigateTo('panorama')">
          顺序探索
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { inject, onMounted } from 'vue'
import bgImage from '@image/1封面.png'
import iconPanorama from '@image/目录/目录 (2).png'
import iconFestival from '@image/目录/目录 (3).png'
import iconSong from '@image/目录/目录 (4).png'
import iconEmbroidery from '@image/目录/目录 (5).png'
import iconFood from '@image/目录/目录 (6).png'
import iconRecommended from '@image/目录/目录 (7).png'
import iconCustom from '@image/目录/目录 (8).png'
import iconMap from '@image/目录/目录 (9).png'
import iconPhotos from '@image/目录/目录 (10).png'
import iconFootprints from '@image/目录/目录 (11).png'
import iconComments from '@image/目录/目录 (12).png'
import iconSouvenirs from '@image/目录/目录 (13).png'
import iconImpression from '@image/目录/目录 (14).png'
import iconReport from '@image/目录/目录 (15).png'

const router = useRouter()
const setTabBarVisible = inject('setTabBarVisible') as (visible: boolean) => void

onMounted(() => {
  setTabBarVisible(false)
})

const navigateTo = (category: string) => {
  router.push({ name: 'pre-trip', query: { category } })
}

const navigateToRoute = (routeType: string) => {
  router.push({ name: 'during-trip', query: { mode: routeType } })
}

const navigateToPostTrip = (section: string) => {
  router.push({ name: 'post-trip', query: { section } })
}
</script>

<style scoped>
.directory-page {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.background-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.bg-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(0.5);
}

.bg-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background:
    radial-gradient(ellipse at 30% 20%, rgba(194, 24, 91, 0.2) 0%, transparent 50%),
    radial-gradient(ellipse at 70% 80%, rgba(210, 134, 74, 0.15) 0%, transparent 50%);
}

.main-content {
  position: relative;
  z-index: 10;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px 20px;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: #fff;
  margin-top: 10px;
  margin-bottom: 20px;
  text-shadow: 0 4px 30px rgba(194, 24, 91, 0.4);
  letter-spacing: 5px;
}

.directory-cards {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  max-width: 600px;
}

.directory-card {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  overflow: hidden;
  backdrop-filter: blur(10px);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px 14px;
  background: rgba(255, 255, 255, 0.05);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  margin: 0;
}

.card-icon {
  font-size: 18px;
  position: absolute;
  right: 14px;
}

.pre-trip-card .card-header {
  border-left: 4px solid #c2185b;
}

.during-trip-card .card-header {
  border-left: 4px solid #1a3a8f;
}

.post-trip-card .card-header {
  border-left: 4px solid #d2864a;
}

.card-content {
  padding: 6px 14px;
}

.content-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  margin-bottom: 3px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.content-item:last-child {
  margin-bottom: 0;
}

.content-item:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateX(3px);
}

.item-icon {
  width: 18px;
  height: 18px;
  object-fit: contain;
}

.item-text {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 500;
}

.explore-button-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 30px;
  padding-bottom: 20px;
}

.explore-button {
  background: linear-gradient(135deg, #c2185b 0%, #d81b60 100%);
  color: white;
  border: none;
  padding: 8px 30px;
  font-size: 14px;
  font-weight: 600;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(194, 24, 91, 0.3);
  letter-spacing: 2px;
}

.explore-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(194, 24, 91, 0.4);
}

.explore-button:active {
  transform: translateY(0);
}
</style>
