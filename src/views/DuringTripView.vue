<template>
  <div class="page" id="duringTripPage">
    <div class="during-trip-container">
      <!-- Mapbox地图容器 -->
      <div id="mapContainer" ref="mapContainer"></div>

      <!-- 顶部搜索栏 - 美化为参考图样式 -->
      <div class="main-search-bar" @click="searchViewOpen = true">
        <div class="search-fancy-input">
          <img src="/image/during-搜索放大镜.png" class="search-icon" />
          <span class="search-placeholder">搜索景点...</span>
        </div>
      </div>

      <!-- 右侧菱形组合侧边栏 -->
      <div class="side-action-bar">
        <!-- 展开状态 -->
        <div v-if="!sideBarCollapsed" class="side-hex-container">
          <div class="hex-decoration-top"></div>
          <div class="side-item" @click="routeViewOpen = true">
            <div class="item-diamond-icon">
              <img src="@image/during-路线.png" alt="路线" class="icon-img" />
            </div>
            <span class="item-text">路线</span>
          </div>
          <div class="side-item" @click="legendPanelOpen = !legendPanelOpen">
            <div class="item-diamond-icon">
              <img src="@image/during-图例.png" alt="图例" class="icon-img" />
            </div>
            <span class="item-text">图例</span>
          </div>
          <div class="side-item" @click="resetMap">
            <div class="item-diamond-icon">
              <img src="@image/during-定位.png" alt="定位" class="icon-img" />
            </div>
            <span class="item-text">定位</span>
          </div>
          <div class="side-item collapse-trigger" @click="sideBarCollapsed = true">
            <div class="item-diamond-icon">
              <span class="collapse-arrow">︿</span>
            </div>
            <span class="item-text">收起</span>
          </div>
          <div class="hex-decoration-bottom"></div>
        </div>

        <!-- 收起状态 -->
        <div v-else class="collapsed-diamond-btn" @click="sideBarCollapsed = false">
          <div class="expand-icon-wrapper">
             <span class="expand-text">展开</span>
             <span class="expand-arrow">﹀</span>
          </div>
        </div>
      </div>

      <!-- 图例控制面板 -->
      <div class="legend-panel" :class="{ open: legendPanelOpen }">
        <div class="legend-panel-header">
          <div class="header-bg-pattern"></div>
          <span class="header-title">黔 东 南 图 例</span>
          <button class="close-panel-btn" @click="legendPanelOpen = false">×</button>
        </div>
        <div class="legend-content">
          <div
            v-for="(_, type) in layerConfig"
            :key="type"
            class="legend-item"
            @click="toggleLayer(type as string)"
          >
            <div class="legend-icon-container">
              <img :src="getTypeIcon(type as string)" :alt="type" class="legend-img-icon" />
            </div>
            <span class="legend-label" :class="{ disabled: !visibleLayers[type as string] }">{{ type }}</span>
            <div class="legend-checkbox">
              <span v-if="visibleLayers[type as string]" class="check-mark">√</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 打卡进度卡片（显示在TabBar上方） -->
      <div v-if="currentRoute && !routeViewOpen" class="checkin-card">
        <div class="checkin-card-header">
          <span class="route-name">{{ currentRoute.name }}</span>
          <button class="close-btn" @click="clearCurrentRoute">×</button>
        </div>
        <div class="progress-section">
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: progressPercent + '%', backgroundColor: currentRoute.color }"></div>
          </div>
          <span class="progress-text">{{ checkedSpotIds.length }}/{{ currentRoute.spotIds.length }} 已打卡</span>
        </div>
      </div>

      <!-- 景点详情弹窗 -->
      <Transition name="fade">
        <div v-if="selectedSpot" class="spot-modal-overlay" @click="closeSpotInfo">
          <div class="spot-info-modal" @click.stop>
            <button class="close-btn" @click="closeSpotInfo">×</button>
            <div class="modal-header" :style="{ backgroundColor: getTypeColor(selectedSpot.type) }">
              <div class="modal-icon-container">
                <img :src="getTypeIcon(selectedSpot.type)" :alt="selectedSpot.type" class="modal-img-icon" />
              </div>
              <h3>{{ selectedSpot.name }}</h3>
            </div>
            <div class="modal-body">
              <div class="info-row">
                <span class="label">类型：</span>
                <span class="value">{{ selectedSpot.type }}</span>
              </div>
              <div v-if="selectedSpot.level" class="info-row">
                <span class="label">等级：</span>
                <span class="value level-badge">{{ selectedSpot.level }}</span>
              </div>
              <p class="description">
                {{ getSpotDescription(selectedSpot) }}
              </p>

              <!-- 打卡按钮 -->
              <div v-if="currentRoute && isSpotInCurrentRoute(selectedSpot.id)" class="checkin-section">
                <div v-if="!checkedSpotIds.includes(selectedSpot.id)">
                  <button
                    class="checkin-btn"
                    :style="{ backgroundColor: currentRoute.color }"
                    @click="checkInSpot(selectedSpot.id)"
                  >
                    <div class="checkin-btn-bg"></div>
                    <img src="@image/during-打卡此地点.png" alt="打卡" class="checkin-icon" />
                    <span class="checkin-text">打卡此地点</span>
                  </button>
                  
                  <!-- 照片上传区域 -->
                  <div class="photo-upload-section">
                    <label class="upload-label">
                      <input 
                        type="file" 
                        accept="image/*" 
                        multiple
                        @change="handlePhotoUpload($event, selectedSpot.id)"
                        class="file-input"
                      />
                      <span class="upload-btn">
                        📷 添加照片
                      </span>
                    </label>
                    <span class="upload-hint">可选，最多9张</span>
                  </div>
                  
                  <!-- 已选照片预览 -->
                  <div v-if="getSpotPhotos(selectedSpot.id).length > 0" class="photo-preview-grid">
                    <div 
                      v-for="(photo, index) in getSpotPhotos(selectedSpot.id)" 
                      :key="index"
                      class="photo-preview-item"
                    >
                      <img :src="photo" alt="景点照片" />
                      <button class="remove-photo-btn" @click="removePhoto(selectedSpot.id, index)">×</button>
                    </div>
                  </div>
                </div>
                
                <div v-else class="checked-status">
                  <span class="checked-badge">✓ 已打卡</span>
                  
                  <!-- 已打卡后显示照片 -->
                  <div v-if="getSpotPhotos(selectedSpot.id).length > 0" class="checked-photos">
                    <div class="photos-title">🖼️ 我的照片 ({{ getSpotPhotos(selectedSpot.id).length }})</div>
                    <div class="photo-gallery">
                      <div 
                        v-for="(photo, index) in getSpotPhotos(selectedSpot.id)" 
                        :key="index"
                        class="gallery-item"
                        @click="viewPhoto(photo)"
                      >
                        <img :src="photo" alt="景点照片" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- 全屏路线规划界面 -->
      <Transition name="slide-up">
        <div v-if="routeViewOpen" class="route-view">
          <div class="route-view-header">
            <button class="back-btn" @click="routeViewOpen = false">←</button>
            <h2>路线规划</h2>
            <div class="header-spacer"></div>
          </div>

          <div class="route-view-content">
            <!-- 推荐路线区域 -->
            <div class="route-section">
              <h3 class="section-title">推荐路线</h3>
              <div class="preset-routes">
                <div
                  v-for="route in presetRoutes"
                  :key="route.id"
                  class="preset-route-card-redesign"
                  @click="selectRoute(route)"
                >
                  <div class="route-thumbnail">
                    <img :src="route.visual" :alt="route.name" />
                  </div>
                  <div class="route-info-detail">
                    <div class="route-name-row">
                      <span class="route-name-text">{{ route.name }}</span>
                      <img src="@image/during-规划路线推荐路线装饰.png" alt="" class="route-entry-img" />
                    </div>
                    <div class="route-description-text">{{ route.description }}</div>
                    <div class="route-spots-badge">{{ route.spotIds.length }} 个景点</div>
                  </div>
                  <div class="route-action-arrow">
                    <span class="arrow-icon">❯</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 自定义路线区域 (装饰性入口) -->
            <div class="custom-route-button-container">
              <div class="custom-route-fancy-button" @click="openCustomEditor">
                <img src="@image/during-规划我的路线装饰.png" alt="" class="button-pattern-img left" />
                <div class="button-core">
                  <div class="button-main-text">规划我的路线</div>
                  <div class="button-sub-text">点击自定义您的专属行程吧</div>
                </div>
                <img src="@image/during-规划我的路线装饰.png" alt="" class="button-pattern-img right" />
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- 全屏搜索界面 -->
      <Transition name="slide-up">
        <div v-if="searchViewOpen" class="search-view">
          <div class="search-view-header">
            <button class="back-btn search-back-btn" @click="closeSearchView">︿</button>
            <div class="search-input-box">
              <input
                ref="searchInput"
                v-model="searchQuery"
                type="text"
                placeholder="搜索景点..."
                @input="onSearchInput"
              />
              <button v-if="searchQuery" class="clear-btn" @click="clearSearch">×</button>
            </div>
          </div>

          <div class="search-view-content">
            <!-- 默认推荐景点 -->
            <div v-if="!searchQuery" class="recommend-section">
              <h3 class="section-title">热门景点推荐</h3>
              <div class="recommend-list">
                <div
                  v-for="spot in recommendedSpots"
                  :key="spot.id"
                  class="recommend-item"
                  @click="selectSearchSpot(spot)"
                >
                  <div class="recommend-icon">
                    <img :src="getTypeIcon(spot.type)" :alt="spot.type" class="spot-type-img-icon" />
                  </div>
                  <div class="recommend-info">
                    <span class="recommend-name">{{ spot.name }}</span>
                    <span class="recommend-type">{{ spot.type }}</span>
                  </div>
                  <span class="recommend-arrow">→</span>
                </div>
              </div>
            </div>

            <!-- 搜索结果 -->
            <div v-else class="search-results-section">
              <div v-if="searchResults.length > 0" class="search-results-list">
                <div
                  v-for="spot in searchResults"
                  :key="spot.id"
                  class="search-result-item"
                  @click="selectSearchSpot(spot)"
                >
                  <span class="result-icon">
                    <img :src="getTypeIcon(spot.type)" :alt="spot.type" class="search-result-img-icon" />
                  </span>
                  <div class="result-info">
                    <span class="result-name">{{ spot.name }}</span>
                    <span class="result-type">{{ spot.type }}</span>
                  </div>
                  <span class="result-arrow">→</span>
                </div>
              </div>
              <div v-else class="no-results">
                <span>未找到相关景点</span>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- 全屏自定义路线编辑器 -->
      <Transition name="slide-up">
        <div v-if="customEditorOpen" class="editor-view">
          <!-- 顶部导航栏 -->
          <div class="editor-header">
            <button class="back-btn" @click="closeCustomEditor">←</button>
            <h2>创建我的路线</h2>
            <button class="clear-all-btn-header" @click="customSpotIds = []" v-if="customSpotIds.length > 0">
              清空
            </button>
            <div class="header-spacer" v-else></div>
          </div>
          
          <div class="editor-content">
            <!-- 顶部固定搜索栏 -->
            <div class="editor-search-box">
              <div class="search-input-wrapper">
                <img src="/image/during-搜索放大镜.png" class="search-icon" />
                <input
                  ref="customSearchInput"
                  v-model="customSearchQuery"
                  type="text"
                  placeholder="搜索添加景点..."
                  @input="onCustomSearchInput"
                  @focus="customSearchFocused = true"
                  @blur="onCustomSearchBlur"
                />
                <button v-if="customSearchQuery" class="clear-search-btn" @click="clearCustomSearch">×</button>
              </div>

              <!-- 快捷关键词栏 -->
              <div class="search-keywords-bar">
                <span 
                  v-for="kw in ['A级景区', '名村名镇', '特色苗寨', '博物馆', '古建筑', '鼓楼']" 
                  :key="kw"
                  class="keyword-tag"
                  @click="quickSearch(kw)"
                >
                  {{ kw }}
                </span>
              </div>
              
              <!-- 搜索结果下拉列表 (覆盖显示) -->
              <div v-if="customSearchResults.length > 0 && customSearchQuery" class="editor-search-results">
                <div
                  v-for="spot in customSearchResults"
                  :key="spot.id"
                  class="custom-search-item"
                  @mousedown.prevent="addToCustomRoute(spot.id)"
                >
                  <div class="result-thumbnail">
                    <img :src="getTypeIcon(spot.type)" :alt="spot.type" class="spot-type-img-icon" />
                  </div>
                  <div class="result-info-box">
                    <div class="result-main-info">
                      <span class="result-name">{{ spot.name }}</span>
                      <span class="result-meta-type">{{ spot.type }}</span>
                    </div>
                  </div>
                  <button class="result-add-btn" :class="{ added: customSpotIds.includes(spot.id) }">
                    <span v-if="customSpotIds.includes(spot.id)">✓</span>
                    <span v-else>+</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- 已选景点列表 -->
            <div class="selected-spots-container">
              <div v-if="customSpotIds.length === 0" class="empty-state">
              </div>
              
              <div v-else class="selected-spots-list">
                <div class="list-header-info">已添加 {{ customSpotIds.length }} 个景点</div>
                <div v-for="(spotId, index) in customSpotIds" :key="spotId" class="selected-spot-card">
                  <div class="spot-order">{{ index + 1 }}</div>
                  <div class="spot-details">
                    <span class="spot-title">{{ getSpotById(spotId)?.name }}</span>
                    <span class="spot-subtitle">{{ getSpotById(spotId)?.type }}</span>
                  </div>
                  <button class="delete-spot-btn" @click="removeFromCustomRoute(spotId)">
                    <span class="trash-icon">🗑️</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- 底部确认栏 -->
          <div class="editor-footer">
            <button
              class="confirm-route-btn"
              :disabled="customSpotIds.length < 2"
              @click="confirmCustomRoute"
            >
              <span class="btn-text">确定路线</span>
              <span class="btn-subtext" v-if="customSpotIds.length > 0">({{ customSpotIds.length }} 个景点)</span>
            </button>
          </div>
        </div>
      </Transition>

      <!-- 打卡成功提示 -->
      <Transition name="toast">
        <div v-if="showCheckinToast" class="checkin-toast">
          <div class="toast-icon">✓</div>
          <div class="toast-content">
            <div class="toast-title">打卡成功！</div>
            <div class="toast-message">{{ checkinMessage }}</div>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, reactive, watch, computed, inject } from 'vue'
import { useRoute } from 'vue-router'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import {
  allSpots,
  layerConfig,
  qiandongnanBoundary,
  getTypeColor,
  getTypeIcon,
  type SpotData
} from '../data/spotsData'
import { presetRoutes, type RouteData } from '../data/routesData'

const route = useRoute()
const setTabBarVisible = inject('setTabBarVisible') as (visible: boolean) => void

// 注入全局照片管理方法
const addSpotPhotos = inject('addSpotPhotos') as (spotId: number, spotName: string, photos: string[]) => void

// 注入全局打卡方法
const globalCheckInSpot = inject('checkInSpot') as (spotName: string, coordinates?: [number, number]) => void

// 注入全局路线持久化状态
const persistentRoute = inject('persistentRoute') as any
const persistentCheckedIds = inject('persistentCheckedIds') as any
const setPersistentRoute = inject('setPersistentRoute') as (route: any) => void
const setPersistentCheckedIds = inject('setPersistentCheckedIds') as (ids: number[]) => void

const openCustomEditor = () => {
  customEditorOpen.value = true
  setTabBarVisible(false)
}

const closeCustomEditor = () => {
  customEditorOpen.value = false
  if (!routeViewOpen.value && !searchViewOpen.value) {
     setTabBarVisible(true)
  }
  if (customSpotIds.value.length === 0) {
    customSearchQuery.value = ''
    customSearchResults.value = []
  }
}

const closeSearchView = () => {
  searchViewOpen.value = false
  searchQuery.value = ''
  searchResults.value = []
  if (!routeViewOpen.value && !customEditorOpen.value) {
    setTabBarVisible(true)
  }
}

const MAPBOX_TOKEN = 'pk.eyJ1IjoibWVuZ2p1bi1rYW5nIiwiYSI6ImNtY3ltcXk1ejBvaHcybXF0NzdyOG5mOTkifQ.DZ3Ymeofg8jItduLhVEbOA'

const mapContainer = ref<HTMLElement | null>(null)
const searchInput = ref<HTMLInputElement | null>(null)
const customSearchInput = ref<HTMLInputElement | null>(null)
let map: mapboxgl.Map | null = null

// 搜索相关状态
const searchQuery = ref('')
const searchResults = ref<SpotData[]>([])
const searchViewOpen = ref(false)

// 图例相关状态
const legendPanelOpen = ref(false)
const selectedSpot = ref<SpotData | null>(null)

// 路线相关状态
const routeViewOpen = ref(false)
const currentRoute = ref<RouteData | null>(null)
const checkedSpotIds = ref<number[]>([])
const customSpotIds = ref<number[]>([])
const customSearchQuery = ref('')
const customSearchResults = ref<SpotData[]>([])
const customSearchFocused = ref(false)
const customEditorOpen = ref(false)
const showCheckinToast = ref(false)
const checkinMessage = ref('')
const sideBarCollapsed = ref(false)

// 景点照片存储 { spotId: [photo1, photo2, ...] }
const spotPhotos = ref<Record<number, string[]>>({})

// 统一监听所有全屏视图状态，控制TabBar显示
watch(
  [routeViewOpen, searchViewOpen, customEditorOpen],
  ([isRouteOpen, isSearchOpen, isEditorOpen]) => {
    // 只要有一个全屏视图打开，就隐藏TabBar
    setTabBarVisible(!(isRouteOpen || isSearchOpen || isEditorOpen))
  }
)

// 监听路线变化，同步到全局状态
watch(currentRoute, (newRoute) => {
  setPersistentRoute(newRoute)
}, { deep: true })

watch(checkedSpotIds, (newIds) => {
  setPersistentCheckedIds(newIds)
}, { deep: true })

const visibleLayers = reactive<Record<string, boolean>>({
  '博物馆': true,
  'A级景区': true,
  '名村名镇': true,
  '古建筑': true,
  '鼓楼': true,
  '特色苗寨': true,
})

// 推荐景点（热门景点）
const recommendedSpots = computed(() => {
  // 手动指定推荐景点ID
  const recommendedIds = [1015, 2013, 3016, 4017, 5009, 6004, 5001]
  return allSpots.filter(spot => recommendedIds.includes(spot.id))
})

// 计算打卡进度百分比
const progressPercent = computed(() => {
  if (!currentRoute.value) return 0
  return (checkedSpotIds.value.length / currentRoute.value.spotIds.length) * 100
})

const getSpotById = (id: number): SpotData | undefined => {
  return allSpots.find(s => s.id === id)
}

const isSpotInCurrentRoute = (spotId: number): boolean => {
  if (!currentRoute.value) return false
  return currentRoute.value.spotIds.includes(spotId)
}

const getSpotDescription = (spot: SpotData): string => {
  const descriptions: Record<string, string> = {
    '镇远古城旅游景区': '镇远古城是贵州省黔东南苗族侗族自治州镇远县的5A级旅游景区，素有"滇楚锁钥、黔东门户"之称。',
    '西江千户苗寨': '西江千户苗寨是目前中国乃至全世界最大的苗族聚居村寨，由10余个依山而建的自然村寨相连成片。',
  }
  return descriptions[spot.name] || `${spot.name}是黔东南地区著名的${spot.type}，具有独特的民族文化特色。`
}

// 搜索功能
const onSearchInput = () => {
  if (!searchQuery.value.trim()) {
    searchResults.value = []
    return
  }
  searchResults.value = allSpots.filter(spot =>
    spot.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  ).slice(0, 15)
}

const clearSearch = () => {
  searchQuery.value = ''
  searchResults.value = []
}



const selectSearchSpot = (spot: SpotData) => {
  if (!map) return
  map.flyTo({ center: [spot.lng, spot.lat], zoom: 12, duration: 1500 })
  selectedSpot.value = spot
  closeSearchView()
}

const closeSpotInfo = () => {
  selectedSpot.value = null
}

const resetMap = () => {
  if (!map) return
  map.flyTo({
    center: [108.3, 26.5],
    zoom: 8,
    pitch: 0,
    bearing: 0,
    duration: 1500
  })
}

const toggleLayer = (type: string) => {
  visibleLayers[type] = !visibleLayers[type]
  updateLayerVisibility()
}

// 自定义路线搜索
const onCustomSearchInput = () => {
  if (!customSearchQuery.value.trim()) {
    customSearchResults.value = []
    return
  }
  customSearchResults.value = allSpots.filter(spot =>
    spot.name.toLowerCase().includes(customSearchQuery.value.toLowerCase())
  ).slice(0, 10)
}

const onCustomSearchBlur = () => {
  setTimeout(() => {
    customSearchFocused.value = false
  }, 200)
}

const clearCustomSearch = () => {
  customSearchQuery.value = ''
  customSearchResults.value = []
}

const quickSearch = (type: string) => {
  customSearchQuery.value = type
  // 根据类型直接从 allSpots 中检索
  customSearchResults.value = allSpots.filter(spot => spot.type === type)
  if (customSearchInput.value) {
    customSearchInput.value.focus()
  }
}

// 路线功能
const selectRoute = (route: RouteData) => {
  currentRoute.value = route
  checkedSpotIds.value = []
  routeViewOpen.value = false
  drawRouteLine()

  // 缩放到路线范围
  if (map && route.spotIds.length > 0) {
    const bounds = new mapboxgl.LngLatBounds()
    route.spotIds.forEach(id => {
      const spot = getSpotById(id)
      if (spot) bounds.extend([spot.lng, spot.lat])
    })
    map.fitBounds(bounds, { padding: 50 })
  }
}

const clearCurrentRoute = () => {
  currentRoute.value = null
  checkedSpotIds.value = []
  removeRouteLine()
}

const checkInSpot = (spotId: number) => {
  if (!checkedSpotIds.value.includes(spotId)) {
    checkedSpotIds.value.push(spotId)
    
    // 显示打卡成功提示
    const spot = getSpotById(spotId)
    if (spot) {
      // 记录到全局打卡系统
      globalCheckInSpot(spot.name, [spot.lng, spot.lat])

      const photoCount = spotPhotos.value[spotId]?.length || 0
      checkinMessage.value = `${spot.name}${photoCount > 0 ? ` (已上传${photoCount}张照片)` : ''}`
      showCheckinToast.value = true
      
      // 保存照片到全局存储
      if (photoCount > 0) {
        addSpotPhotos(spotId, spot.name, spotPhotos.value[spotId])
      }
      
      // 3秒后自动隐藏
      setTimeout(() => {
        showCheckinToast.value = false
      }, 3000)
    }
  }
}

// 处理照片上传
const handlePhotoUpload = (event: Event, spotId: number) => {
  const input = event.target as HTMLInputElement
  if (!input.files) return
  
  const files = Array.from(input.files)
  const currentPhotos = spotPhotos.value[spotId] || []
  
  // 最多9张照片
  const remainingSlots = 9 - currentPhotos.length
  const filesToProcess = files.slice(0, remainingSlots)
  
  filesToProcess.forEach(file => {
    const reader = new FileReader()
    reader.onload = (e) => {
      if (e.target?.result) {
        if (!spotPhotos.value[spotId]) {
          spotPhotos.value[spotId] = []
        }
        spotPhotos.value[spotId].push(e.target.result as string)
      }
    }
    reader.readAsDataURL(file)
  })
  
  // 清空 input
  input.value = ''
}

// 移除照片
const removePhoto = (spotId: number, index: number) => {
  if (spotPhotos.value[spotId]) {
    spotPhotos.value[spotId].splice(index, 1)
  }
}

// 获取景点照片
const getSpotPhotos = (spotId: number): string[] => {
  return spotPhotos.value[spotId] || []
}

// 查看照片（可以后续扩展为全屏查看）
const viewPhoto = (photoUrl: string) => {
  window.open(photoUrl, '_blank')
}

// 自定义路线
const addToCustomRoute = (spotId: number) => {
  if (!customSpotIds.value.includes(spotId)) {
    customSpotIds.value.push(spotId)
  }
  customSearchQuery.value = ''
  customSearchResults.value = []
}

const removeFromCustomRoute = (spotId: number) => {
  customSpotIds.value = customSpotIds.value.filter(id => id !== spotId)
}



const confirmCustomRoute = () => {
  if (customSpotIds.value.length < 2) return

  const customRoute: RouteData = {
    id: 'custom',
    name: '我的路线',
    emoji: '✨',
    visual: 'https://images.unsplash.com/photo-1542332213-9b5a5a3fad35?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: '自定义旅游路线',
    color: '#9C27B0',
    spotIds: [...customSpotIds.value]
  }

  currentRoute.value = customRoute
  customSpotIds.value = []
  routeViewOpen.value = false
  customEditorOpen.value = false
  drawRouteLine()

  // 缩放到路线范围
  if (map && customRoute.spotIds.length > 0) {
    const bounds = new mapboxgl.LngLatBounds()
    customRoute.spotIds.forEach(id => {
      const spot = getSpotById(id)
      if (spot) bounds.extend([spot.lng, spot.lat])
    })
    map.fitBounds(bounds, { padding: 50 })
  }
}

// 绘制路线
// 获取路线规划数据
const fetchRoute = async (coordinates: [number, number][]) => {
  const coordsString = coordinates.map(c => c.join(',')).join(';')
  const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coordsString}?geometries=geojson&overview=full&access_token=${MAPBOX_TOKEN}`
  
  try {
    const response = await fetch(url)
    const data = await response.json()
    if (data.routes && data.routes.length > 0) {
      return data.routes[0].geometry
    }
  } catch (error) {
    console.error('Failed to fetch route:', error)
  }
  return null
}

// 绘制路线
const drawRouteLine = async () => {
  if (!map || !currentRoute.value) return

  removeRouteLine()

  const coordinates: [number, number][] = []
  const routeSpots: SpotData[] = []
  
  currentRoute.value.spotIds.forEach(id => {
    const spot = getSpotById(id)
    if (spot) {
      coordinates.push([spot.lng, spot.lat])
      routeSpots.push(spot)
    }
  })

  if (coordinates.length < 2) return

  // 尝试获取道路路线，失败则使用直线
  const routeGeometry = await fetchRoute(coordinates) || {
    type: 'LineString',
    coordinates: coordinates
  }

  // 添加路线线条
  map.addSource('route-line', {
    type: 'geojson',
    data: {
      type: 'Feature',
      properties: {},
      geometry: routeGeometry
    }
  })

  // 绘制路线外发光层（最粗的模糊层）
  map.addLayer({
    id: 'route-line-glow',
    type: 'line',
    source: 'route-line',
    paint: {
      'line-color': currentRoute.value.color,
      'line-width': 12,
      'line-opacity': 0.3,
      'line-blur': 8
    }
  })

  // 绘制路线底层（更粗的描边）
  map.addLayer({
    id: 'route-line-outline',
    type: 'line',
    source: 'route-line',
    paint: {
      'line-color': '#ffffff',
      'line-width': 6,
      'line-opacity': 0.6
    }
  })

  // 绘制路线主线
  map.addLayer({
    id: 'route-line-layer',
    type: 'line',
    source: 'route-line',
    paint: {
      'line-color': currentRoute.value.color,
      'line-width': 4,
      'line-opacity': 0.9
    }
  })

  // 添加路线点高亮层
  const routePointsGeoJSON = {
    type: 'FeatureCollection' as const,
    features: routeSpots.map((spot, index) => ({
      type: 'Feature' as const,
      properties: { 
        id: spot.id, 
        name: spot.name, 
        order: index + 1,
        color: currentRoute.value!.color
      },
      geometry: { type: 'Point' as const, coordinates: [spot.lng, spot.lat] }
    }))
  }

  map.addSource('route-points', {
    type: 'geojson',
    data: routePointsGeoJSON
  })

  // 路线点外圈光晕
  map.addLayer({
    id: 'route-points-halo',
    type: 'circle',
    source: 'route-points',
    paint: {
      'circle-radius': 16,
      'circle-color': ['get', 'color'],
      'circle-opacity': 0.3,
      'circle-blur': 0.5
    }
  })

  // 路线点主圆圈
  map.addLayer({
    id: 'route-points-circle',
    type: 'circle',
    source: 'route-points',
    paint: {
      'circle-radius': 12,
      'circle-color': ['get', 'color'],
      'circle-stroke-width': 3,
      'circle-stroke-color': '#ffffff',
      'circle-opacity': 1
    }
  })

  // 路线点编号标签
  map.addLayer({
    id: 'route-points-label',
    type: 'symbol',
    source: 'route-points',
    layout: {
      'text-field': ['get', 'order'],
      'text-size': 12,
      'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
      'text-allow-overlap': true
    },
    paint: {
      'text-color': '#ffffff'
    }
  })
}

const removeRouteLine = () => {
  if (!map) return
  // 移除所有路线相关图层
  if (map.getLayer('route-points-label')) map.removeLayer('route-points-label')
  if (map.getLayer('route-points-circle')) map.removeLayer('route-points-circle')
  if (map.getLayer('route-points-halo')) map.removeLayer('route-points-halo')
  if (map.getLayer('route-line-layer')) map.removeLayer('route-line-layer')
  if (map.getLayer('route-line-outline')) map.removeLayer('route-line-outline')
  if (map.getLayer('route-line-glow')) map.removeLayer('route-line-glow')
  if (map.getSource('route-points')) map.removeSource('route-points')
  if (map.getSource('route-line')) map.removeSource('route-line')
}

const updateLayerVisibility = () => {
  if (!map) return
  Object.keys(visibleLayers).forEach(type => {
    const layerId = `spots-${type}`
    const labelLayerId = `spots-label-${type}`
    if (map!.getLayer(layerId)) {
      map!.setLayoutProperty(layerId, 'visibility', visibleLayers[type] ? 'visible' : 'none')
    }
    if (map!.getLayer(labelLayerId)) {
      map!.setLayoutProperty(labelLayerId, 'visibility', visibleLayers[type] ? 'visible' : 'none')
    }
  })
}

const createGeoJSONSource = (spots: SpotData[]) => {
  return {
    type: 'FeatureCollection' as const,
    features: spots.map(spot => ({
      type: 'Feature' as const,
      properties: { id: spot.id, name: spot.name, type: spot.type, level: spot.level || '' },
      geometry: { type: 'Point' as const, coordinates: [spot.lng, spot.lat] }
    }))
  }
}

const addSpotLayers = async () => {
  if (!map) return

  // 先加载所有图标
  for (const type in layerConfig) {
    const config = layerConfig[type]
    if (config.icon && !map.hasImage(`icon-${type}`)) {
      await new Promise<void>((resolve) => {
        map!.loadImage(config.icon, (error, image) => {
          if (!error && image) {
            map!.addImage(`icon-${type}`, image)
          }
          resolve()
        })
      })
    }
  }

  const spotTypes = [...new Set(allSpots.map(s => s.type))]

  spotTypes.forEach(type => {
    const spotsOfType = allSpots.filter(s => s.type === type)
    const sourceId = `source-${type}`
    const layerId = `spots-${type}`
    const labelLayerId = `spots-label-${type}`
    const config = layerConfig[type] || { color: '#c2185b', minZoom: 8 }

    map!.addSource(sourceId, { type: 'geojson', data: createGeoJSONSource(spotsOfType) })

    // 改用 symbol 图层显示图片图标 (Mapbox 标记点维持使用自定义图片图标，保证地图美观)
    // 但如果用户要求完全一致（也用 Emoji），则可以切换为 text-field 显示 Emoji
    map!.addLayer({
      id: layerId,
      type: 'symbol',
      source: sourceId,
      minzoom: config.minZoom,
      layout: {
        'icon-image': `icon-${type}`,
        'icon-size': ['interpolate', ['linear'], ['zoom'], 7, 0.12, 10, 0.18, 14, 0.25],
        'icon-allow-overlap': true,
        'icon-ignore-placement': true
      }
    })

    map!.addLayer({
      id: labelLayerId,
      type: 'symbol',
      source: sourceId,
      minzoom: config.minZoom + 1,
      layout: {
        'text-field': ['get', 'name'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 9, 10, 12, 12, 15, 14],
        'text-offset': [0, 1.0],
        'text-anchor': 'top',
        'text-max-width': 8,
        'text-allow-overlap': false,
      },
      paint: {
        'text-color': '#ffffff',
        'text-halo-color': 'rgba(0, 0, 0, 0.8)',
        'text-halo-width': 1.5
      }
    })

    map!.on('click', layerId, (e) => {
      if (e.features && e.features.length > 0) {
        const props = e.features[0].properties
        const spot = allSpots.find(s => s.id === props?.id)
        if (spot) selectedSpot.value = spot
      }
    })

    map!.on('mouseenter', layerId, () => { if (map) map.getCanvas().style.cursor = 'pointer' })
    map!.on('mouseleave', layerId, () => { if (map) map.getCanvas().style.cursor = '' })
  })
}

const addBoundaryLayer = () => {
  if (!map) return
  map.addSource('qiandongnan-boundary', {
    type: 'geojson',
    data: {
      type: 'Feature',
      properties: {},
      geometry: { type: 'Polygon', coordinates: [qiandongnanBoundary] }
    }
  })
  map.addLayer({
    id: 'boundary-fill',
    type: 'fill',
    source: 'qiandongnan-boundary',
    paint: { 'fill-color': '#c2185b', 'fill-opacity': 0.08 }
  })
  map.addLayer({
    id: 'boundary-line',
    type: 'line',
    source: 'qiandongnan-boundary',
    paint: { 'line-color': '#c2185b', 'line-width': 2, 'line-dasharray': [3, 2] }
  })
}

const initMap = () => {
  if (!mapContainer.value) return
  mapboxgl.accessToken = MAPBOX_TOKEN
  map = new mapboxgl.Map({
    container: mapContainer.value,
    style: 'mapbox://styles/mapbox/dark-v11',
    center: [108.3, 26.5],
    zoom: 8,
    minZoom: 6,
    maxZoom: 16,
  })
  // 只保留比例尺控件，移除缩放控件
  map.addControl(new mapboxgl.ScaleControl(), 'bottom-left')
  map.on('load', () => {
    addBoundaryLayer()
    addSpotLayers()
    
    // 恢复之前的路线
    if (persistentRoute.value) {
      currentRoute.value = persistentRoute.value
      // 恢复打卡状态
      if (persistentCheckedIds.value && persistentCheckedIds.value.length > 0) {
        checkedSpotIds.value = [...persistentCheckedIds.value]
      }
      
      // 绘制路线并缩放
      drawRouteLine().then(() => {
        if (map && currentRoute.value && currentRoute.value.spotIds.length > 0) {
          const bounds = new mapboxgl.LngLatBounds()
          currentRoute.value.spotIds.forEach(id => {
            const spot = getSpotById(id)
            if (spot) bounds.extend([spot.lng, spot.lat])
          })
          map.fitBounds(bounds, { padding: 50 })
        }
      })
    }
  })
}

watch(visibleLayers, () => { updateLayerVisibility() }, { deep: true })

onMounted(() => {
  initMap()

  // 检查路由参数，如果有mode参数，则打开对应的功能
  if (route.query.mode) {
    const mode = route.query.mode as string
    if (mode === 'recommended') {
      routeViewOpen.value = true
      setTabBarVisible(true)
    } else if (mode === 'custom') {
      customEditorOpen.value = true
      setTabBarVisible(false)
    } else if (mode === 'map') {
      setTabBarVisible(true)
    }
  }
})
onUnmounted(() => {
  if (map) { map.remove(); map = null }
})
</script>

<style scoped>
.page { width: 100%; height: 100%; overflow: hidden; }
.during-trip-container { width: 100%; height: 100%; position: relative; }
#mapContainer { width: 100%; height: 100%; }

/* 搜索入口 */
/* 顶部搜索栏 */
.main-search-bar {
  position: absolute;
  top: 60px;
  left: 50%;
  transform: translateX(-50%);
  width: 70%;
  max-width: 300px;
  z-index: 10;
  cursor: pointer;
}

.search-fancy-input {
  background: rgba(160, 156, 192, 0.4);
  padding: 8px 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  clip-path: polygon(10% 0, 90% 0, 96% 50%, 90% 100%, 10% 100%, 4% 50%);
  position: relative;
  backdrop-filter: blur(10px);
}

.search-fancy-input::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: transparent;
  clip-path: polygon(10% 0, 90% 0, 96% 50%, 90% 100%, 10% 100%, 4% 50%);
  filter: drop-shadow(0 0 0 1px rgba(255, 255, 255, 1));
  pointer-events: none;
}

.search-icon {
  width: 17.5px;
  height: 18px;
  object-fit: contain;
  margin-left: 12px;
}

.search-placeholder {
  color: #fff;
  font-size: 14px;
  opacity: 0.8;
}

/* 侧边操作栏 */
.side-action-bar {
  position: absolute;
  right: 12px;
  top: 220px;
  z-index: 10;
}

.side-hex-container {
  display: flex;
  flex-direction: column;
  background-image: url('@image/during-功能容器背景.png');
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center;
  width: 50px;
  height: 230px;
  padding: 10px 0;
  border: none;
  border-radius: 8px;
  position: relative;
  box-shadow: 0 0 15px rgba(0, 0, 0, 0);
  opacity: 1;
}

.hex-decoration-top, .hex-decoration-bottom {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: 30px;
  height: 2px;
  background: rgba(210, 134, 74, 0);
}
.hex-decoration-top { top: 10px; }
.hex-decoration-bottom { bottom: 10px; }

.side-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1px 0;
  cursor: pointer;
  transition: all 0.2s;
}

.side-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.side-item.collapse-trigger {
  margin-top: -30px;
}

.item-diamond-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2px;
  overflow: hidden;
}

.item-diamond-icon .icon-img {
  width: 40px;
  height: 40px;
  object-fit: contain;
}

.item-diamond-icon .collapse-arrow {
  font-size: 14px;
  display: inline-block;
  margin-top: 30px;
}

.item-text {
  color: #fff;
  font-size: 10px;
  opacity: 0.9;
}

.collapsed-diamond-btn {
  width: 50px;
  height: 50px;
  background-image: url('@image/during-功能容器收起后.png');
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center;
  border: none;
  transform: rotate(0deg);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 0 15px rgba(0, 0, 0, 0);
}

.expand-icon-wrapper {
  transform: rotate(0deg);
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #fff;
  margin-top: 10px;
}

.expand-text {
  font-size: 10px;
}

.expand-arrow {
  font-size: 12px;
  margin-top: -2px;
}

/* 图例控制面板 */
.legend-panel {
  position: fixed;
  left: 10px;
  right: 10px;
  bottom: 70px;
  background: rgba(223, 216, 213, 0.98);
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.6);
  z-index: 100;
  opacity: 0;
  visibility: hidden;
  transform: translateY(100%);
  transition: all 0.3s ease;
  border-top: 2px solid var(--color-brown-primary);
  border-radius: 15px 15px 0 0;
  max-height: 280px;
}
.legend-panel.open {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}
.legend-panel-header {
  height: 40px;
  background: var(--color-brown-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  border-radius: 15px 15px 0 0;
  overflow: hidden;
}
.header-bg-pattern {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  opacity: 0.15;
  z-index: 0;
  background-image: url('@image/during-图例装饰背景透明.png');
  background-repeat: repeat-x;
  background-size: calc(100% / 9) 100%;
  background-position: center;
}
.header-title {
  position: relative;
  z-index: 1;
  color: #fff;
  font-size: 16px;
  font-weight: 540;
  letter-spacing: 1px;
}
.close-panel-btn {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  background: none;
  border: none;
  color: #fff;
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
}
.header-pattern-left, .header-pattern-right {
  position: absolute;
  width: 30px;
  height: 30px;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 1.5px, transparent 10px);
  border: 1px solid rgba(255,255,255,0.05);
  border-radius: 50%;
  top: 50%;
  transform: translateY(-50%);
}
.header-pattern-left { left: 5px; }
.header-pattern-right { right: 35px; }

.legend-content {
  padding: 10px 20px 20px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5px;
}
.legend-item {
  display: flex;
  align-items: center;
  padding: 8px;
  cursor: pointer;
  background: none;
  border-radius: 0;
  border: none;
}
.legend-icon-container {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 10px;
}

.legend-emoji-icon {
  display: none;
}

.legend-img-icon {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.legend-label {
  flex: 1;
  font-size: 14px;
  color: #000;
  font-family: "STKaiti", "KaiTi", serif;
}
.legend-label.disabled {
  color: #666;
  text-decoration: none;
}
.legend-checkbox {
  width: 16px;
  height: 16px;
  background: var(--color-brown-light);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 12px;
  margin-left: -50px;
}
.check-mark {
  transform: scale(1);
}

/* 打卡进度卡片 */
.checkin-card {
  position: absolute;
  bottom: 70px;
  left: 16px;
  right: 16px;
  background: rgba(0, 0, 0, 0.9);
  border-radius: 12px;
  padding: 12px 16px;
  backdrop-filter: blur(10px);
  border: 1px solid var(--color-pink-primary);
  z-index: 10;
}
.checkin-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.checkin-card .route-name {
  color: #fff;
  font-size: 14px;
  font-weight: 500;
}
.progress-section {
  display: flex;
  align-items: center;
  gap: 12px;
}
.progress-bar {
  flex: 1;
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  transition: width 0.3s ease;
  border-radius: 44px;
}
.progress-text {
  color: var(--color-pink-primary);
  font-size: 12px;
  white-space: nowrap;
}

/* 景点详情卡片 */
/* 景点详情弹窗 */
.spot-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.4);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 20px;
}

.spot-info-modal {
  position: relative;
  width: 90%;
  max-width: 420px;
  max-height: 80vh;
  background: linear-gradient(135deg, rgba(15, 22, 96, 0.95) 0%, rgba(21, 35, 122, 0.95) 100%);
  overflow: hidden;
  backdrop-filter: blur(10px);
  border: 1.5px solid rgba(255, 255, 255, 0.8);
  border-radius: 20px !important;
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.5),
    0 0 20px rgba(210, 134, 74, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.spot-info-modal .close-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  background: rgba(0, 0, 0, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  color: #fff;
  font-size: 20px;
  cursor: pointer;
  z-index: 1;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}
.spot-info-modal .close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.1);
}

.modal-header {
  background: linear-gradient(135deg, rgba(210, 134, 74, 0.9) 0%, rgba(194, 24, 91, 0.8) 100%) !important;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 20px;
  position: relative;
  border-radius: 24px 24px 0 0;
  border-bottom: 2px solid rgba(255, 255, 255, 0.2);
}
.modal-icon { font-size: 32px; }
.modal-header h3 {
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 2px;
  margin: 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}
.close-btn {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  background: none;
  border: none;
  color: #fff;
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-body { 
  padding: 20px;
  max-height: calc(80vh - 100px);
  overflow-y: auto;
  border-radius: 0 0 24px 24px;
}

/* Fade 过渡动画 */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-active .spot-info-modal {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.fade-leave-active .spot-info-modal {
  transition: all 0.2s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
.fade-enter-from .spot-info-modal {
  transform: scale(0.9);
  opacity: 0;
}
.fade-leave-to .spot-info-modal {
  transform: scale(0.95);
  opacity: 0;
}

/* 弹窗内容样式 */
.info-row {
  display: flex;
  margin-bottom: 12px;
  font-size: 14px;
  align-items: center;
}
.info-row .label {
  color: rgba(210, 134, 74, 0.9);
  min-width: 60px;
  font-weight: 500;
}
.info-row .value { 
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
  padding: 4px 12px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}
.level-badge {
  background: linear-gradient(135deg, rgba(210, 134, 74, 0.3), rgba(194, 24, 91, 0.3));
  color: #fff;
  padding: 6px 14px;
  font-size: 13px;
  border-radius: 20px;
  border: 1px solid rgba(210, 134, 74, 0.5);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}
.description {
  margin-top: 16px;
  font-size: 14px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.9);
  background: rgba(255, 255, 255, 0.05);
  padding: 16px;
  border-radius: 12px;
  border-left: 3px solid rgba(210, 134, 74, 0.8);
}
.checkin-section {
  margin-top: 18px;
  padding-top: 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.15);
}
.checkin-btn {
  width: 100%;
  padding: 10px 16px;
  border: none;
  border-radius: 25px;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  background: linear-gradient(135deg, rgba(210, 134, 74, 0.9) 0%, rgba(194, 24, 91, 0.8) 100%);
  box-shadow: 0 4px 15px rgba(210, 134, 74, 0.4);
  letter-spacing: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}
.checkin-btn-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url('@image/during-图例装饰背景透明.png');
  background-repeat: repeat-x;
  background-size: calc(100% / 5.5) 100%;
  background-position: center;
  opacity: 0.15;
  z-index: 0;
}
.checkin-icon,
.checkin-text {
  position: relative;
  z-index: 1;
}
.checkin-btn:hover { 
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(210, 134, 74, 0.5);
}
.checkin-btn:active {
  transform: translateY(0);
}
.checkin-icon {
  width: 20px;
  height: 30px;
  margin-right: 8px;
  vertical-align: middle;
}
.checked-status { text-align: center; }
.checked-badge {
  background: linear-gradient(135deg, rgba(76, 175, 80, 0.3), rgba(76, 175, 80, 0.2));
  color: #4CAF50;
  padding: 12px 24px;
  font-size: 15px;
  display: inline-block;
  border-radius: 25px;
  border: 1px solid rgba(76, 175, 80, 0.5);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

/* 打卡成功提示 Toast */
.checkin-toast {
  position: fixed;
  top: 100px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(0, 0, 0, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid var(--color-pink-primary);
  padding: 16px 24px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  z-index: 200;
  min-width: 280px;
}

.toast-icon {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, var(--color-pink-primary), var(--color-pink-dark));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #fff;
  font-weight: bold;
  flex-shrink: 0;
  animation: checkmark 0.5s ease;
}

@keyframes checkmark {
  0% {
    transform: scale(0) rotate(-45deg);
    opacity: 0;
  }
  50% {
    transform: scale(1.2) rotate(0deg);
  }
  100% {
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
}

/* 搜索结果图标 */
.spot-type-icon {
  width: 24px;
  height: 24px;
  object-fit: contain;
}
.recommend-icon, .result-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.spot-type-img-icon,
.search-result-img-icon {
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.modal-icon-container {
  width: 32px;
  height: 32px;
  margin-right: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-img-icon {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.toast-content {
  flex: 1;
}

.toast-title {
  color: var(--color-pink-primary);
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
}

.toast-message {
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
}

/* Toast 动画 */
.toast-enter-active {
  animation: toastIn 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.toast-leave-active {
  animation: toastOut 0.3s ease;
}

@keyframes toastIn {
  0% {
    opacity: 0;
    transform: translateX(-50%) translateY(-20px) scale(0.9);
  }
  100% {
    opacity: 1;
    transform: translateX(-50%) translateY(0) scale(1);
  }
}

@keyframes toastOut {
  0% {
    opacity: 1;
    transform: translateX(-50%) translateY(0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translateX(-50%) translateY(-10px) scale(0.95);
  }
}

/* 照片上传区域 */
.photo-upload-section {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.upload-label {
  cursor: pointer;
}

.file-input {
  display: none;
}

.upload-btn {
  display: inline-block;
  padding: 10px 16px;
  background: rgba(194, 24, 91, 0.15);
  border: 1px dashed var(--color-pink-primary);
  color: var(--color-pink-primary);
  font-size: 14px;
  transition: all 0.2s ease;
}

.upload-btn:hover {
  background: rgba(194, 24, 91, 0.25);
  border-color: var(--color-pink-light);
}

.upload-hint {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

/* 照片预览网格 */
.photo-preview-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 12px;
}

.photo-preview-item {
  position: relative;
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.05);
}

.photo-preview-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-photo-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  background: rgba(0, 0, 0, 0.7);
  border: none;
  border-radius: 50%;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.remove-photo-btn:hover {
  background: rgba(255, 59, 48, 0.9);
  transform: scale(1.1);
}

/* 已打卡照片展示 */
.checked-photos {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.photos-title {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  margin-bottom: 10px;
  font-weight: 500;
}

.photo-gallery {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.gallery-item {
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s ease;
  background: rgba(255, 255, 255, 0.05);
}

.gallery-item:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(194, 24, 91, 0.3);
}

.gallery-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 通用关闭按钮 */
.close-btn {
  width: 28px;
  height: 28px;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 50%;
  color: #fff;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.close-btn:hover { background: rgba(255, 255, 255, 0.2); }

/* 全屏路线规划界面 */
.route-view {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--color-blue-darker);
  z-index: 100;
  display: flex;
  flex-direction: column;
}

.route-view-header {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60px;
  background: #c2185b;
  position: relative;
  flex-shrink: 0;
}

.route-view-header .back-btn {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #fff;
  font-size: 20px;
  cursor: pointer;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.route-view-header h2 {
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 1px;
  margin: 0;
}

.route-view-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: linear-gradient(180deg, var(--color-blue-darker) 0%, #051a44 100%);
}

.route-section {
  margin-bottom: 30px;
}

.section-title {
  color: #fff;
  font-size: 18px;
  margin-bottom: 20px;
  font-family: "STKaiti", "KaiTi", serif;
}

/* 重新设计的路线卡片 */
.preset-route-card-redesign {
  display: flex;
  align-items: center;
  background: rgba(160, 156, 192, 0.3);
  border: 2px solid var(--color-brown-primary);
  margin-bottom: 16px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}
.preset-route-card-redesign::before {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  right: 2px;
  bottom: 2px;
  border: 1px dashed var(--color-brown-primary);
  pointer-events: none;
}

.preset-route-card-redesign:hover {
  background: rgba(160, 156, 192, 0.4);
  transform: translateY(-2px);
}

.route-thumbnail {
  width: 100px;
  height: 100px;
  background: #2a3a5f;
  margin-right: 16px;
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
}

.route-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.8;
}

.thumbnail-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 5px;
  background: rgba(0, 0, 0, 0.2);
}

.thumbnail-text {
  color: #fff;
  font-size: 10px;
  line-height: 1.2;
}

.thumbnail-subtext {
  color: rgba(255, 255, 255, 0.7);
  font-size: 8px;
}

.route-info-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.route-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.route-name-text {
  color:rgb(246, 115, 27);
  font-size: 16px;
  font-weight: bold;
}

.route-entry-emoji {
  font-size: 16px;
}
.route-entry-img {
  width: 15px;
  height: 15px;
  object-fit: contain;
  opacity: 0.5;
}

.route-tag-label {
  color: #fff;
  opacity: 0.8;
  font-size: 11px;
}

.route-description-text {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 4px 0;
  font-family: "STKaiti", "KaiTi", serif;
}

.route-spots-badge {
  color: #fff;
  font-size: 13px;
  font-weight: bold;
}

.route-action-arrow {
  padding-left: 10px;
}

.arrow-icon {
  color: #ff9800;
  font-size: 24px;
}

/* 自定义路线按钮 */
.custom-route-button-container {
  display: flex;
  justify-content: center;
  margin-top: 40px;
  padding-bottom: 40px;
}

.custom-route-fancy-button {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(160, 156, 192, 0.7);
  padding: 2px 14px;
  position: relative;
  cursor: pointer;
  clip-path: polygon(10% 0, 90% 0, 100% 50%, 90% 100%, 10% 100%, 0 50%);
  border: 1px solid rgba(255, 255, 255, 0);
  animation: float 3s ease-in-out infinite;
}

.button-pattern {
  font-size: 24px;
  color: #fff;
  opacity: 0.8;
}
.button-pattern-img {
  width: 30px;
  height: 30px;
  object-fit: contain;
  opacity: 1;
}
.button-pattern-img.left {
  margin-right: 10px;
}
.button-pattern-img.right {
  margin-left: 10px;
}

.button-core {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.button-main-text {
  color: #e91e63;
  font-size: 20px;
  font-weight: bold;
  font-family: "STKaiti", "KaiTi", serif;
  border-top: none;
  padding-top: 6px;
  padding-bottom: 0px;
  position: relative;
}
.button-main-text::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent 0%, rgb(10, 12, 144) 20%, rgba(10, 12, 144) 50%, rgba(10, 12, 144) 80%, transparent 100%);
}

.button-sub-text {
  color: rgba(255, 255, 255, 0.9);
  font-size: 9px;
  letter-spacing: 2px;
  margin-top: 2px;
  border-bottom: none;
  position: relative;
  padding-bottom: 8px;
}
.button-sub-text::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 0.7px;
  background: linear-gradient(90deg, transparent 0%, rgb(10, 12, 144) 20%, rgba(10, 12, 144) 50%, rgba(10, 12, 144) 80%, transparent 100%);
}

@keyframes breathe {
  0%, 100% { transform: scale(1); opacity: 0.9; }
  50% { transform: scale(1.04); opacity: 1; }
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
}

/* 全屏编辑器视图 */
.editor-view {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  /* 回归统一背景风格，不透明遮挡TabBar */
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.2) 100%);
  z-index: 200; /* 提升层级以完全遮挡TabBar */
  display: flex;
  flex-direction: column;
}

.editor-header {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60px;
  background: #c2185b;
  position: relative;
  flex-shrink: 0;
}

.editor-header h2 {
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 1px;
  margin: 0;
}

.editor-header .back-btn {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #fff;
  font-size: 20px;
  cursor: pointer;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}
/* .back-btn uses global style defined earlier */

.clear-all-btn-header {
  color: rgba(255, 255, 255, 0.6);
  background: transparent;
  border: none;
  font-size: 14px;
  padding: 4px 8px;
  cursor: pointer;
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
}

.editor-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  background: linear-gradient(180deg, var(--color-blue-darker) 0%, #051a44 100%);
}

/* 编辑器搜索区域 - 简约风格 */
.editor-search-box {
  padding: 16px;
  position: relative;
}

.search-input-wrapper {
  background: rgba(255, 255, 255, 0.2);
  padding: 8px 16px;
  display: flex;
  align-items: center;
  position: relative;
  clip-path: polygon(5% 0, 95% 0, 100% 50%, 95% 100%, 5% 100%, 0 50%);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.search-input-wrapper input {
  flex: 1;
  background: none;
  border: none;
  color: #fff;
  font-size: 15px;
  outline: none;
  margin-left: 10px;
}

.search-input-wrapper input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.search-keywords-bar {
  display: flex;
  justify-content: space-between;
  margin-top: 16px;
  padding: 0 4px;
}

.keyword-tag {
  color: rgba(255, 255, 255, 0.4);
  font-size: 12px;
  cursor: pointer;
  transition: color 0.2s;
}

.keyword-tag:hover {
  color: #fff;
}

.editor-search-results {
  margin-top: 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.custom-search-item {
  display: flex;
  align-items: center;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.2s ease;
  gap: 12px;
}

.custom-search-item:hover {
  background: rgba(194, 24, 91, 0.15);
}

.result-thumbnail {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.5);
  font-size: 20px;
  flex-shrink: 0;
  margin-right: 12px;
}

.result-info-box {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: -15px;
}

.result-main-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.result-name {
  color: #fff;
  font-size: 15px;
}

.result-meta-type {
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
  margin-top: 2px;
}

.result-desc-short {
  display: none;
}

.result-add-btn {
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.4);
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.result-add-btn.added {
  color: rgba(255, 255, 255, 0.4);
}

.list-header-info {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin: 15px 0 10px 4px;
}

/* 景点卡片 - 简约 */
.selected-spot-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  position: relative;
}
.selected-spot-card::after { content: none; } /* 移除装饰条 */

.spot-order {
  width: 20px;
  height: 20px;
  background: #9C27B0;
  border-radius: 50%;
  box-shadow: none;
  font-size: 11px;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
}
.spot-title {
  font-size: 14px;
  color: #fff;
  font-weight: 400;
  letter-spacing: normal;
}
.spot-subtitle {
  color: rgba(255, 255, 255, 0.5);
  background: none;
  padding: 0;
  font-size: 11px;
  display: block;
  margin-top: 2px;
}
.delete-spot-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.7;
  border: none;
  cursor: pointer;
  padding: 0;
}
.delete-spot-btn:hover { opacity: 1; background: transparent; transform: none; }
.trash-icon { font-size: 14px; }

/* 底部确认栏 */
.editor-footer {
  background: rgba(255, 255, 255, 0); /* 统一底部背景 */
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  padding: 16px 20px;
  padding-bottom: max(16px, env(safe-area-inset-bottom));
  box-shadow: none;
}

.confirm-route-btn {
  width: 100%;
  background: var(--color-pink-primary); /* 纯色背景 */
  color: white;
  border: none;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  box-shadow: none;
  position: relative;
  overflow: hidden;
}

.confirm-route-btn:not(:disabled) {
  position: relative;
}

.confirm-route-btn:not(:disabled)::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url('/image/during-确定路线后衬.png');
  background-repeat: repeat-x;
  background-size: auto 100%;
  opacity: 0.15;
  z-index: 0;
}

.confirm-route-btn:not(:disabled) > * {
  position: relative;
  z-index: 1;
}

.confirm-route-btn::before { content: none; } /* 移除流光动画 */
.confirm-route-btn:disabled {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.3);
  cursor: not-allowed;
}
.confirm-route-btn:active { transform: scale(0.98); }
.confirm-route-btn:not(:disabled):hover { transform: scale(1.02); }

/* 全屏搜索界面 */
.search-view {
  position: fixed;
  top: 0px;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, #1a3a8f 0%,#0a1a3a  100%);
  z-index: 200;
  display: flex;
  flex-direction: column;
}
.search-view-header {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60px;
  background:  rgba(194, 24, 91, 1);
  position: relative;
  padding: 0 16px;
  margin-top: 0px;
}
.search-input-box {
  flex: 1;
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 25px;
  padding: 10px 10px;
}
.search-input-box input {
  flex: 1;
  background: none;
  border: none;
  color: #fff;
  font-size: 15px;
  outline: none;
}
.search-input-box input::placeholder { color: rgba(255, 255, 255, 0.5); }
.search-input-box .clear-btn {
  width: 22px;
  height: 22px;
  font-size: 14px;
}
.search-view-header .search-back-btn {
  background: none;
  border: none;
  color: #fff;
  font-size: 22px;
  cursor: pointer;
  width: 50px !important;
  height: 32px !important;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: -2px;
  margin-left: -25px;
  transform: rotate(-90deg);
}
.search-view-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  padding-top: 40px;
}
.recommend-section { }
.recommend-list { display: flex; flex-direction: column; gap: 8px; }
.recommend-item {
  display: flex;
  align-items: center;
  padding: 14px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.2s ease;
}
.recommend-item:hover { background: rgba(194, 24, 91, 0.15); }
.recommend-icon { font-size: 24px; margin-right: 12px; }
.recommend-info { flex: 1; display: flex; flex-direction: column; }
.recommend-name { color: #fff; font-size: 15px; }
.recommend-type { color: rgba(255, 255, 255, 0.5); font-size: 12px; margin-top: 2px; }
.recommend-arrow { color: rgba(255, 255, 255, 0.4); font-size: 18px; }

.search-results-section { }
.search-results-list { display: flex; flex-direction: column; gap: 6px; }
.search-result-item {
  display: flex;
  align-items: center;
  padding: 14px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.2s ease;
}
.search-result-item:hover { background: rgba(194, 24, 91, 0.15); }
.search-result-item .result-icon { font-size: 22px; margin-right: 12px; }
.search-result-item .result-info { flex: 1; display: flex; flex-direction: column; }
.search-result-item .result-name { color: #fff; font-size: 14px; }
.search-result-item .result-type { color: rgba(255, 255, 255, 0.5); font-size: 12px; margin-top: 2px; }
.result-arrow { color: rgba(255, 255, 255, 0.4); font-size: 18px; }
.no-results {
  text-align: center;
  padding: 40px;
  color: rgba(255, 255, 255, 0.5);
}

/* 过渡动画 */
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}
.slide-up-enter-from {
  opacity: 0;
  transform: translateY(100%);
}
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(100%);
}
</style>
