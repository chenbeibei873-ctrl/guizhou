<template>
  <div id="tabBar">
    <div class="active-indicator" :style="indicatorStyle"></div>
    <div
      class="tabItem"
      :class="{ active: currentTab === 'pre-trip' }"
      @click="switchTab('pre-trip')"
    >
      <div class="tabContent">
        <img src="@image/pre-下方装饰.png" alt="游前" class="tabIcon" />
        <span class="tabText">未游<br>先知</span>
      </div>
    </div>
    <div
      class="tabItem"
      :class="{ active: currentTab === 'during-trip' }"
      @click="switchTab('during-trip')"
    >
      <div class="tabContent">
        <img src="@image/pre-下方装饰.png" alt="游中" class="tabIcon" />
        <span class="tabText">游中<br>体验</span>
      </div>
    </div>
    <div
      class="tabItem"
      :class="{ active: currentTab === 'post-trip' }"
      @click="switchTab('post-trip')"
    >
      <div class="tabContent">
        <img src="@image/pre-下方装饰.png" alt="游后" class="tabIcon" />
        <span class="tabText">游后<br>回味</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const currentTab = computed(() => (typeof route.name === 'string' ? route.name : 'pre-trip'))

const indicatorStyle = computed(() => {
  const tabs = ['pre-trip', 'during-trip', 'post-trip']
  const index = tabs.indexOf(currentTab.value)
  return {
    left: `${index * 33.33}%`,
    width: '33.33%',
  }
})

const switchTab = (tab: string) => {
  router.push({ name: tab })
}
</script>

<style scoped>
#tabBar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: linear-gradient(135deg, var(--color-pink-primary) 0%, var(--color-pink-dark) 100%);
  display: flex;
  justify-content: space-around;
  align-items: center;
  box-shadow: 0 -2px 20px rgba(0, 0, 0, 0.3);
  z-index: 1000;
  padding-bottom: env(safe-area-inset-bottom, 0);
}

.active-indicator {
  position: absolute;
  bottom: 0;
  height: 3px;
  background: var(--color-pink-primary);
  transition: left 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1;
}

.tabItem {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  height: 100%;
  cursor: pointer;
  transition: transform 0.2s ease, opacity 0.2s ease, background-color 0.3s ease;
  opacity: 0.7;
}

.tabItem:active {
  background-color: rgba(255, 182, 193, 0.3);
  transform: scale(0.95);
}

.tabContent {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  width: 100%;
}

.tabItem:active {
  transform: scale(0.95);
}

.tabItem.active {
  opacity: 1;
  background-color: rgba(255, 182, 193, 0.2);
}

.tabIcon {
  width: 100px;
  height: 100px;
  transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  object-fit: contain;
  opacity: 0.6;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.tabItem.active .tabIcon {
  transform: translate(-50%, -50%) scale(1.15);
}

.tabText {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 500;
  letter-spacing: 2px;
  position: relative;
  z-index: 2;
  text-align: center;
  line-height: 1.2;
}

.tabItem.active .tabText {
  color: var(--color-white);
  font-weight: 600;
}
</style>
