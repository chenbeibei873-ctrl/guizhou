<template>
  <div class="page" id="postTripPage">
    <div class="post-trip-container">
      <!-- 顶部统计 -->
      <div class="stats-header">
        <h2 class="header-title">旅程回顾</h2>
        <div class="stats-row">
          <div class="stat-item">
            <span class="stat-value">{{ tripStats.spots }}</span>
            <span class="stat-label">景点</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ tripStats.photos }}</span>
            <span class="stat-label">照片</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ tripStats.distance }}</span>
            <span class="stat-label">公里</span>
          </div>
        </div>
      </div>

      <!-- 照片墙 -->
      <div id="photos" class="photo-wall">
        <div class="section-header">
          <h3 class="section-title">精彩瞬间</h3>
          <button v-if="photos.length > 6" class="view-all-btn" @click="openGallery">
            查看全部
          </button>
        </div>
        
        <!-- 有照片时显示 -->
        <div v-if="photos.length > 0" class="photo-grid">
          <div
            v-for="(photo, index) in displayedPhotos"
            :key="index"
            class="photo-item"
            @click="openPhoto(index)"
          >
            <img :src="photo.url" :alt="photo.caption" />
            <div class="photo-overlay">
              <span class="photo-location">{{ photo.location }}</span>
            </div>
          </div>
        </div>
        
        <!-- 无照片时显示空状态 -->
        <div v-else class="empty-photos">
          <div class="empty-icon">📷</div>
          <p class="empty-text">还没有上传照片</p>
          <p class="empty-hint">在"游中"打卡时上传照片，这里就会显示啦</p>
        </div>
      </div>

      <!-- 全屏照片画廊 -->
      <Transition name="slide-up">
        <div v-if="galleryOpen" class="photo-gallery-view">
          <div class="gallery-header">
            <button class="back-btn" @click="closeGallery">←</button>
            <h2>精彩瞬间</h2>
            <div class="header-spacer"></div>
          </div>
          
          <div class="gallery-content">
            <div class="gallery-grid">
              <div
                v-for="(photo, index) in photos"
                :key="index"
                class="gallery-item"
                @click="openPhoto(index)"
              >
                <img :src="photo.url" :alt="photo.caption" />
                <div class="gallery-item-overlay">
                  <span class="gallery-location">{{ photo.location }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- 足迹地图 -->
      <div id="footprints" class="footprint-section">
        <h3 class="section-title">足迹地图</h3>
        <div ref="footprintMap" class="footprint-map"></div>
      </div>

      <!-- 纪念品推荐 -->
      <div id="souvenirs" class="souvenirs-section">
        <h3 class="section-title">纪念品推荐</h3>
        <div class="souvenirs-list">
          <div v-for="item in souvenirs" :key="item.id" class="souvenir-card">
            <div class="souvenir-image-wrapper">
              <img :src="item.image" :alt="item.name" class="souvenir-image" />
              <div class="souvenir-overlay"></div>
            </div>
            <div class="souvenir-info">
              <h4>{{ item.name }}</h4>
              <p>{{ item.description }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 黔东南印象 -->
      <div id="impression" class="impression-section">
        <h3 class="section-title">黔东南印象</h3>
        <div class="bubble-chart-wrapper">
          <svg ref="bubbleChart" class="bubble-chart-svg"></svg>
        </div>
      </div>

      <!-- 生成报告按钮 -->
      <div id="report" class="report-section">
        <button class="generate-report-btn" @click="showReport = true">
          生成我的黔东南旅游报告
        </button>
      </div>

      <!-- 报告弹窗 -->
      <Transition name="fade">
        <div v-if="showReport" class="report-modal" @click.self="showReport = false">
          <div class="report-card">
            <button class="report-close-btn" @click="showReport = false">×</button>
            <div class="report-content">
              <h3 class="report-title">我的黔东南旅游报告</h3>
              <div class="report-cards-container">
                <div class="report-cards-wrapper">
                  <div class="report-card-item">
                    <div class="card-content">
                      <p>在黔东南这片充满诗意与神秘的土地上，您用脚步丈量着这片土地的每一寸美好。</p>
                    </div>
                    <button class="share-report-btn" @click="shareReport">分享报告</button>
                  </div>
                  <div class="report-card-item">
                    <div class="card-content">
                      <p>此次旅程，您打卡了<span class="highlight">{{ reportData.n1 }}</span>个独具特色的景点，从如诗如画的梯田风光，到古朴神秘的民族村落，每一处都留下了您探索的身影。</p>
                    </div>
                  </div>
                  <div class="report-card-item">
                    <div class="card-content">
                      <p>您用镜头捕捉了<span class="highlight">{{ reportData.n2 }}</span>张精彩瞬间，将黔东南的青山绿水、民族风情定格成永恒的记忆。其中<span class="highlight">{{ reportData.n3 }}</span>景点是您的最爱，您上传了<span class="highlight">{{ reportData.n4 }}</span>张照片。</p>
                    </div>
                  </div>
                  <div class="report-card-item">
                    <div class="card-content">
                      <p>旅程结束后，您满怀热情地发表了<span class="highlight">{{ reportData.n5 }}</span>条评论，将旅途中的感动与惊喜分享给更多人。</p>
                    </div>
                  </div>
                  <div class="report-card-item">
                    <div class="card-content">
                      <p>这一场黔东南之行，不仅是一次地理上的跨越，更是一次心灵的洗礼。让美好在时光中静静绽放，让我们期待下次再会！</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- 照片查看器 -->
      <div v-if="viewingPhoto !== null" class="photo-viewer" @click="closePhoto">
        <img :src="photos[viewingPhoto].url" :alt="photos[viewingPhoto].caption" />
        <div class="photo-caption">
          <p class="caption-text">{{ photos[viewingPhoto].caption }}</p>
          <p class="caption-location">📍 {{ photos[viewingPhoto].location }}</p>
        </div>
        <button class="prev-btn" @click.stop="prevPhoto">❮</button>
        <button class="next-btn" @click.stop="nextPhoto">❯</button>
      </div>

      <!-- 景区详情弹窗 -->
      <Transition name="fade">
        <div v-if="showSpotDetail" class="spot-detail-modal" @click.self="showSpotDetail = false">
          <div class="spot-detail-card">
            <button class="spot-detail-close" @click="showSpotDetail = false">×</button>
            <div class="spot-detail-content">
              <h3 class="spot-name">{{ selectedSpot }}</h3>
              <div class="spot-detail-body">
                <div class="spot-category-wrapper">
                  <img :src="getTypeIcon(spotInfo[selectedSpot]?.type || 'A级景区')" :alt="spotInfo[selectedSpot]?.type || 'A级景区'" class="spot-type-icon" />
                  <span class="spot-category">{{ spotInfo[selectedSpot]?.category || '景点' }}</span>
                </div>
                <p class="spot-description">{{ spotInfo[selectedSpot]?.description || '暂无介绍' }}</p>
                <button class="comment-btn" @click="showSpotDetail = false; showComments = true">
                  发表评论
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- 评论列表弹窗 -->
      <Transition name="fade">
        <div v-if="showComments" class="comments-modal" @click.self="showComments = false">
          <div class="comments-card">
            <div class="comments-header">
              <button class="back-btn" @click="showComments = false; showSpotDetail = true">←</button>
              <h3 class="comments-title">{{ selectedSpot }} - 评论</h3>
              <button class="comments-close" @click="showComments = false">×</button>
            </div>
            <div class="comments-list">
              <div v-for="comment in getSpotComments(selectedSpot)" :key="comment.id" class="comment-item">
                <div class="comment-avatar">{{ comment.avatar }}</div>
                <div class="comment-body">
                  <div class="comment-header">
                    <span class="comment-username">{{ comment.username }}</span>
                    <span class="comment-time">{{ comment.time }}</span>
                  </div>
                  <p class="comment-content">{{ comment.content }}</p>
                </div>
              </div>
              <div v-if="getSpotComments(selectedSpot).length === 0" class="no-comments">
                暂无评论，快来发表第一条评论吧！
              </div>
            </div>
            <div class="comment-input-area">
              <input
                v-model="newComment"
                type="text"
                placeholder="写下你的评论..."
                class="comment-input"
                @keyup.enter="addComment"
              />
              <button class="send-btn" @click="addComment" :disabled="!newComment.trim()">
                发送
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- 成功提示 -->
      <Transition name="fade">
        <div v-if="showSuccessToast" class="success-toast">
          您已成功评论
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, inject, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import * as d3 from 'd3'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import spotIcon from '@image/post-足迹地图标识.png'
import silverSouvenir from '@image/post-纪念品推荐银饰.jpg'
import batikSouvenir from '@image/post-纪念品推荐蜡染.jpg'
import moutaiSouvenir from '@image/post-纪念品推荐茅台酒.jpg'
import embroiderySouvenir from '@image/post-纪念品推荐刺绣.jpg'
import { getTypeIcon, allSpots, type SpotData } from '../data/spotsData'

const route = useRoute()
const setTabBarVisible = inject('setTabBarVisible') as (visible: boolean) => void
const MAPBOX_TOKEN = 'pk.eyJ1IjoibWFwYm94IiwiYSI6ImNpejY4NXVycTA2emYycXBndHRqcmZ3N3gifQ.rJcFIG214AriISLbB6B5aw'

// 注入全局照片方法
const getAllPhotos = inject('getAllPhotos') as () => Array<{url: string, location: string, caption: string, checkedAt: Date}>
const getPhotoCount = inject('getPhotoCount') as () => number
const getPhotoCountBySpot = inject('getPhotoCountBySpot') as () => Array<{spotName: string, photoCount: number}>
const getCheckedSpotsCount = inject('getCheckedSpotsCount') as () => number
const getCheckedSpots = inject('getCheckedSpots') as () => Array<{spotName: string, checkedAt: Date, coordinates?: [number, number]}>

const tripStats = reactive({
  spots: 0,
  photos: 0,
  distance: 0
})

// 报告弹窗状态
const showReport = ref(false)

// 分享报告功能
const shareReport = () => {
  const shareText = `我的黔东南旅游报告\n\n` +
    `打卡景点：${reportData.value.n1}个\n` +
    `精彩照片：${reportData.value.n2}张\n` +
    `最爱景点：${reportData.value.n3 || '暂无'}\n` +
    `发表评论：${reportData.value.n5}条\n\n` +
    `快来黔东南开启你的旅程吧！`
  
  // 复制到剪贴板
  navigator.clipboard.writeText(shareText).then(() => {
    alert('报告内容已复制到剪贴板，快去分享吧！')
  }).catch(() => {
    alert('复制失败，请手动截图分享')
  })
}

// 计算报告数据
const reportData = computed(() => {
  const n1 = getCheckedSpotsCount()
  const n2 = getPhotoCount()
  const photoCounts = getPhotoCountBySpot()
  let n3 = ''
  let n4 = 0
  
  if (photoCounts.length > 0) {
    const maxPhotoSpot = photoCounts.reduce((max, current) => 
      current.photoCount > max.photoCount ? current : max
    )
    n3 = maxPhotoSpot.spotName
    n4 = maxPhotoSpot.photoCount
  }
  
  const n5 = spotComments.value.filter(c => c.username === '我').length
  
  return { n1, n2, n3, n4, n5 }
})

// 只显示用户照片，不显示示例照片
const photos = computed(() => {
  return getAllPhotos()
})

// 只显示前6张照片
const displayedPhotos = computed(() => {
  return photos.value.slice(0, 6)
})

// 照片画廊状态
const galleryOpen = ref(false)

const openGallery = () => {
  galleryOpen.value = true
}

const closeGallery = () => {
  galleryOpen.value = false
}

// 黔东南印象气泡数据 - 密集打包布局
const bubbles = ref([
  // 大气泡 - 核心景点
  { label: '西江千户苗寨', description: '世界最大的苗族聚居村寨', size: 80, color: 'rgba(194, 24, 91, 0.8)' },
  { label: '镇远古镇', description: '2000多年历史的古城', size: 75, color: 'rgba(255, 183, 77, 0.8)' },
  { label: '侗族大歌', description: '世界非物质文化遗产', size: 70, color: 'rgba(156, 136, 255, 0.8)' },
  { label: '加榜梯田', description: '中国最美梯田', size: 68, color: 'rgba(129, 199, 132, 0.8)' },

  // 中等气泡 - 重要文化
  { label: '苗族银饰', description: '传统手工艺', size: 62, color: 'rgba(255, 138, 128, 0.8)' },
  { label: '酸汤鱼', description: '特色美食', size: 58, color: 'rgba(255, 112, 67, 0.8)' },
  { label: '肇兴侗寨', description: '中国最美乡村', size: 65, color: 'rgba(100, 181, 246, 0.8)' },
  { label: '黎平会议', description: '红色文化', size: 55, color: 'rgba(239, 83, 80, 0.8)' },
  { label: '苗族蜡染', description: '非遗技艺', size: 52, color: 'rgba(171, 71, 188, 0.8)' },
  { label: '侗族鼓楼', description: '建筑艺术', size: 62, color: 'rgba(255, 193, 7, 0.8)' },

  // 小气泡 - 特色元素
  { label: '芦笙舞', description: '民族舞蹈', size: 45, color: 'rgba(255, 167, 38, 0.7)' },
  { label: '长桌宴', description: '苗族习俗', size: 48, color: 'rgba(236, 64, 122, 0.7)' },
  { label: '风雨桥', description: '侗族建筑', size: 42, color: 'rgba(38, 198, 218, 0.7)' },
  { label: '苗绣', description: '刺绣工艺', size: 40, color: 'rgba(255, 138, 101, 0.7)' },
  { label: '侗族琵琶歌', description: '音乐文化', size: 44, color: 'rgba(126, 87, 194, 0.7)' },
  { label: '牛瘪火锅', description: '特色美食', size: 41, color: 'rgba(255, 202, 40, 0.7)' },
  { label: '苗年', description: '传统节日', size: 46, color: 'rgba(102, 187, 106, 0.7)' },
  { label: '吊脚楼', description: '建筑特色', size: 50, color: 'rgba(255, 171, 145, 0.7)' },

  // 更小的气泡 - 丰富元素
  { label: '糯米饭', description: '传统主食', size: 36, color: 'rgba(255, 224, 130, 0.6)' },
  { label: '苗族服饰', description: '民族服装', size: 38, color: 'rgba(186, 104, 200, 0.6)' },
  { label: '侗族花桥', description: '特色桥梁', size: 35, color: 'rgba(77, 182, 172, 0.6)' },
  { label: '苗族芦笙', description: '传统乐器', size: 34, color: 'rgba(255, 138, 128, 0.6)' },
  { label: '侗布', description: '手工织布', size: 33, color: 'rgba(149, 117, 205, 0.6)' },
  { label: '苗族古歌', description: '口头文学', size: 37, color: 'rgba(255, 183, 77, 0.6)' },
  { label: '侗族萨玛节', description: '传统节日', size: 38, color: 'rgba(129, 212, 250, 0.6)' },
  { label: '苗族踩鼓', description: '民间舞蹈', size: 35, color: 'rgba(255, 112, 67, 0.6)' },
  { label: '侗族拦门酒', description: '待客习俗', size: 36, color: 'rgba(240, 98, 146, 0.6)' },
  { label: '苗族斗牛', description: '传统活动', size: 38, color: 'rgba(255, 167, 38, 0.6)' },

  // 微小气泡 - 细节元素
  { label: '糍粑', description: '传统小吃', size: 32, color: 'rgba(255, 224, 178, 0.5)' },
  { label: '米酒', description: '自酿美酒', size: 32, color: 'rgba(206, 147, 216, 0.5)' },
  { label: '腌鱼', description: '特色腌制', size: 31, color: 'rgba(128, 203, 196, 0.5)' },
  { label: '苗族银角', description: '头饰', size: 31, color: 'rgba(255, 171, 145, 0.5)' },
  { label: '侗族木构', description: '建筑技艺', size: 33, color: 'rgba(174, 213, 129, 0.5)' },
  { label: '苗族百鸟衣', description: '盛装', size: 31, color: 'rgba(255, 138, 101, 0.5)' },
  { label: '侗族耶歌', description: '民歌', size: 32, color: 'rgba(149, 117, 205, 0.5)' },
  { label: '苗族龙舟', description: '传统竞技', size: 33, color: 'rgba(100, 181, 246, 0.5)' },
  { label: '侗族月也', description: '社交活动', size: 30, color: 'rgba(240, 98, 146, 0.5)' },
  { label: '苗族刺绣', description: '手工艺', size: 32, color: 'rgba(255, 183, 77, 0.5)' },
  { label: '侗族香油茶', description: '特色茶饮', size: 31, color: 'rgba(129, 199, 132, 0.5)' },
  { label: '苗族踩花山', description: '节日活动', size: 31, color: 'rgba(255, 112, 67, 0.5)' }
])

const activeBubble = ref<number | null>(null)

const toggleBubble = (index: number) => {
  if (activeBubble.value === index) {
    activeBubble.value = null
  } else {
    activeBubble.value = index
  }
}

// D3气泡图引用和模拟
const bubbleChart = ref<SVGSVGElement | null>(null)
let simulation: d3.Simulation<any, undefined> | null = null

// 足迹地图引用
const footprintMap = ref<HTMLDivElement | null>(null)
let map: mapboxgl.Map | null = null

// 贵州主要景点坐标（示例数据）
const spotLocations: Record<string, [number, number]> = {
  '西江千户苗寨': [108.1833, 26.5833],
  '镇远古镇': [108.4297, 27.0500],
  '加榜梯田': [107.8333, 25.8333],
  '肇兴侗寨': [109.1833, 25.8667],
  '黎平会议': [109.1333, 26.2333],
  '黄果树瀑布': [105.6667, 25.7333],
  '荔波小七孔': [107.9833, 25.2833],
  '梵净山': [108.7000, 27.9000],
  '黄平旧州古城': [107.896749, 26.9020903],
  '郞德上寨': [108.0660238, 26.46806897],
  '剑河温泉': [108.4968947, 26.76570455],
  '镇远古城旅游景区': [108.4167045, 27.05061501],
  '青龙洞古建筑群': [108.42859895497683, 27.052543503479782],
  '黎平肇兴鼓楼群': [109.1725195, 25.91011656],
  '锦屏隆里古城旅游景区': [109.1030677, 26.41670199],
  '隆里村': [109.0806712, 26.43174284],
  '雷山郎德旅游景区': [108.0659337, 26.47822506],
  '岜沙村': [108.8624215, 25.72292235],
  '从江增冲鼓楼': [108.70777777831846, 25.915888890456728],
  '增冲村': [108.6983964, 25.91389429]
}

// 从 allSpots 生成景区信息数据
const generateSpotInfo = (): Record<string, { category: string; description: string; type: string }> => {
  const categoryMap: Record<string, string> = {
    '博物馆': '历史文化',
    'A级景区': '自然风光',
    '名村名镇': '历史古镇',
    '古建筑': '古建筑',
    '鼓楼': '古建筑',
    '特色苗寨': '民族村寨'
  }

  const descriptionTemplates: Record<string, string> = {
    '博物馆': '展示当地历史文化、民族风情和自然科技的重要场所。',
    'A级景区': '具有较高观赏价值、历史文化价值和科学价值的旅游景区。',
    '名村名镇': '保存完好的传统村落或古镇，具有深厚的历史文化底蕴。',
    '古建筑': '具有历史、艺术和科学价值的古代建筑。',
    '鼓楼': '侗族村寨的标志性建筑，是村民聚会和议事的重要场所。',
    '特色苗寨': '保留完整苗族传统文化和建筑风格的特色村寨。'
  }

  const spotInfo: Record<string, { category: string; description: string; type: string }> = {}

  allSpots.forEach((spot: SpotData) => {
    spotInfo[spot.name] = {
      category: categoryMap[spot.type] || '景点',
      description: descriptionTemplates[spot.type] || '暂无介绍',
      type: spot.type
    }
  })

  return spotInfo
}

const spotInfo = generateSpotInfo()

// 评论数据接口
interface Comment {
  id: number
  spotName: string
  username: string
  avatar: string
  content: string
  time: string
}

// 预设评论数据
const defaultComments: Comment[] = [
  // 梯田风情线
  { id: 1, spotName: '加榜梯田', username: '摄影达人', avatar: '📷', content: '日出时分的梯田金光闪闪，太震撼了！', time: '2024-12-15' },
  { id: 2, spotName: '加榜梯田', username: '田园爱好者', avatar: '🌾', content: '层层叠叠的梯田宛如大地的指纹，太美了！', time: '2024-12-10' },
  { id: 3, spotName: '黄平旧州古城', username: '历史迷', avatar: '🏛️', content: '古城保存得很好，走在石板路上仿佛穿越了时空。', time: '2024-12-08' },
  { id: 4, spotName: '黄平旧州古城', username: '文化探索者', avatar: '📜', content: '一定要去看看旧州古城墙，很有历史感！', time: '2024-12-05' },
  { id: 5, spotName: '郞德上寨', username: '民族风情', avatar: '🛖', content: '苗族银饰制作工艺精湛，值得一看！', time: '2024-12-01' },
  { id: 6, spotName: '郞德上寨', username: '旅行家', avatar: '🌍', content: '这里的苗族文化保存得很完整，推荐！', time: '2024-11-28' },
  { id: 7, spotName: '西江千户苗寨', username: '旅行者小王', avatar: '👤', content: '夜景真的太美了，万家灯火像星星一样！', time: '2024-12-25' },
  { id: 8, spotName: '西江千户苗寨', username: '摄影爱好者', avatar: '📷', content: '建议早上6点去观景台，人少景美。', time: '2024-12-20' },
  { id: 9, spotName: '剑河温泉', username: '温泉爱好者', avatar: '♨️', content: '温泉水质很好，泡完特别舒服！', time: '2024-12-18' },
  { id: 10, spotName: '剑河温泉', username: '养生达人', avatar: '💆', content: '冬天泡温泉太舒服了，推荐！', time: '2024-12-15' },
  
  // 人文山水线
  { id: 11, spotName: '镇远古城旅游景区', username: '古镇迷', avatar: '🏮', content: '舞阳河两岸的夜景超赞，一定要坐船游览！', time: '2024-12-12' },
  { id: 12, spotName: '镇远古城旅游景区', username: '历史爱好者', avatar: '📚', content: '古城墙保存得很完整，很有历史厚重感！', time: '2024-12-08' },
  { id: 13, spotName: '青龙洞古建筑群', username: '探险家', avatar: '🔦', content: '洞内奇石林立，灯光效果很震撼！', time: '2024-12-05' },
  { id: 14, spotName: '青龙洞古建筑群', username: '地质迷', avatar: '💎', content: '喀斯特地貌的典型代表，值得一看！', time: '2024-11-30' },
  { id: 15, spotName: '黎平肇兴鼓楼群', username: '建筑爱好者', avatar: '�️', content: '鼓楼群气势恢宏，侗族建筑艺术的杰作！', time: '2024-12-03' },
  { id: 16, spotName: '黎平肇兴鼓楼群', username: '文化研究者', avatar: '📜', content: '一定要听听侗族大歌，太震撼了！', time: '2024-11-28' },
  { id: 17, spotName: '锦屏隆里古城旅游景区', username: '古城探索者', avatar: '🏰', content: '隆里古城保存得很好，很有历史韵味！', time: '2024-11-25' },
  { id: 18, spotName: '锦屏隆里古城旅游景区', username: '摄影达人', avatar: '📷', content: '古城墙和古建筑很有特色，适合拍照！', time: '2024-11-20' },
  { id: 19, spotName: '隆里村', username: '乡村爱好者', avatar: '🌾', content: '田园风光很美，适合放松心情！', time: '2024-11-18' },
  { id: 20, spotName: '隆里村', username: '旅行者', avatar: '🌍', content: '这里的苗族文化保存得很完整，推荐！', time: '2024-11-15' },
  
  // 苗侗风情线
  { id: 21, spotName: '雷山郎德旅游景区', username: '民族风情', avatar: '🛖', content: '苗族银饰制作工艺精湛，值得一看！', time: '2024-12-10' },
  { id: 22, spotName: '雷山郎德旅游景区', username: '文化探索者', avatar: '📜', content: '这里的苗族文化保存得很完整，推荐！', time: '2024-12-05' },
  { id: 23, spotName: '岜沙村', username: '旅行达人', avatar: '🌍', content: '原生态的苗族村寨，很有民族特色！', time: '2024-11-28' },
  { id: 24, spotName: '岜沙村', username: '摄影师', avatar: '📷', content: '村寨建筑很有特色，适合拍照！', time: '2024-11-25' },
  { id: 25, spotName: '从江增冲鼓楼', username: '建筑爱好者', avatar: '🏛️', content: '鼓楼很壮观，侗族建筑艺术的代表！', time: '2024-11-22' },
  { id: 26, spotName: '从江增冲鼓楼', username: '文化研究者', avatar: '📜', content: '一定要听听侗族大歌，太震撼了！', time: '2024-11-20' },
  { id: 27, spotName: '增冲村', username: '乡村爱好者', avatar: '🌾', content: '田园风光很美，适合放松心情！', time: '2024-11-18' },
  { id: 28, spotName: '增冲村', username: '旅行者', avatar: '🌍', content: '这里的苗族文化保存得很完整，推荐！', time: '2024-11-15' }
]

// 评论相关状态
const spotComments = ref<Comment[]>([...defaultComments])
const selectedSpot = ref<string>('')
const showSpotDetail = ref(false)
const showComments = ref(false)
const newComment = ref('')
const showSuccessToast = ref(false)

// 获取景区评论
const getSpotComments = (spotName: string) => {
  return spotComments.value.filter(c => c.spotName === spotName)
}

// 添加评论
const addComment = () => {
  if (!newComment.value.trim() || !selectedSpot.value) return
  
  const comment: Comment = {
    id: Date.now(),
    spotName: selectedSpot.value,
    username: '我',
    avatar: '😊',
    content: newComment.value.trim(),
    time: new Date().toISOString().split('T')[0]
  }
  
  spotComments.value.unshift(comment)
  newComment.value = ''
  showSuccessToast.value = true
  setTimeout(() => {
    showSuccessToast.value = false
  }, 2000)
}

// 生成平滑曲线（使用Catmull-Rom样条曲线）
const generateSmoothCurve = (coordinates: [number, number][]): [number, number][] => {
  if (coordinates.length < 2) return coordinates
  
  const smoothCoordinates: [number, number][] = []
  const tension = 0.5
  
  for (let i = 0; i < coordinates.length - 1; i++) {
    const p0 = coordinates[Math.max(0, i - 1)]
    const p1 = coordinates[i]
    const p2 = coordinates[i + 1]
    const p3 = coordinates[Math.min(coordinates.length - 1, i + 2)]
    
    for (let t = 0; t <= 1; t += 0.1) {
      const t2 = t * t
      const t3 = t2 * t
      
      const x = 0.5 * ((2 * p1[0]) +
        (-p0[0] + p2[0]) * t +
        (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
        (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3)
      
      const y = 0.5 * ((2 * p1[1]) +
        (-p0[1] + p2[1]) * t +
        (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
        (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
      
      smoothCoordinates.push([x, y])
    }
  }
  
  smoothCoordinates.push(coordinates[coordinates.length - 1])
  return smoothCoordinates
}

// 初始化D3力导向布局
onMounted(() => {
  tripStats.spots = getCheckedSpotsCount()
  tripStats.photos = getPhotoCount()
  tripStats.distance = Math.round(getCheckedSpotsCount() * 50)
  
  // 显示TabBar
  if (setTabBarVisible) {
    setTabBarVisible(true)
  }
  
  // 检查路由参数，如果有section参数，则滚动到对应区域
  if (route.query.section) {
    setTimeout(() => {
      const section = route.query.section as string
      const element = document.getElementById(section)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
      }
    }, 500)
  }
  
  // 初始化足迹地图
  if (footprintMap.value) {
    mapboxgl.accessToken = MAPBOX_TOKEN
    
    map = new mapboxgl.Map({
      container: footprintMap.value,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [107.5, 26.5],
      zoom: 6.5,
      pitch: 0
    })
    
    map.on('load', () => {
      // 获取打卡记录并按时间排序
      const allCheckedSpots = getCheckedSpots().sort((a, b) => 
        new Date(a.checkedAt).getTime() - new Date(b.checkedAt).getTime()
      )
      
      // 添加打卡景点标记和路线
      if (allCheckedSpots.length > 0) {
        const bounds = new mapboxgl.LngLatBounds()
        const routeCoordinates: [number, number][] = []
        
        // 先添加路线图层
        allCheckedSpots.forEach((record, index) => {
          let coords = record.coordinates
          
          // 如果记录中没有坐标，尝试从本地查找
          if (!coords && spotLocations[record.spotName]) {
            coords = spotLocations[record.spotName]
          }
          
          if (coords) {
            routeCoordinates.push(coords)
            bounds.extend(coords)
          }
        })
        
        // 添加路线图层
        if (routeCoordinates.length > 1) {
          // 生成平滑曲线的控制点
          const smoothCoordinates = generateSmoothCurve(routeCoordinates)
          
          map!.addSource('route', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: {
                type: 'LineString',
                coordinates: smoothCoordinates
              }
            }
          })
          
          map!.addLayer({
            id: 'route',
            type: 'line',
            source: 'route',
            layout: {
              'line-join': 'round',
              'line-cap': 'round'
            },
            paint: {
              'line-color': '#C2185B',
              'line-width': 3,
              'line-opacity': 0.8
            }
          })
        }
        
        // 添加景点标记和数字顺序
        allCheckedSpots.forEach((record, index) => {
          let coords = record.coordinates
          
          // 如果记录中没有坐标，尝试从本地查找
          if (!coords && spotLocations[record.spotName]) {
            coords = spotLocations[record.spotName]
          }
          
          if (coords) {
            // 创建组合标记（图片 + 数字）
            const combinedEl = document.createElement('div')
            combinedEl.className = 'spot-combined-marker'
            
            const iconImg = document.createElement('img')
            iconImg.src = spotIcon
            iconImg.alt = ''
            iconImg.className = 'spot-icon'
            
            const numberDiv = document.createElement('div')
            numberDiv.className = 'spot-number-marker'
            numberDiv.innerHTML = `<span class="number-text">${index + 1}</span>`
            
            combinedEl.appendChild(iconImg)
            combinedEl.appendChild(numberDiv)
            combinedEl.style.cursor = 'pointer'
            
            // 添加组合标记
            new mapboxgl.Marker(combinedEl, { anchor: 'center' })
              .setLngLat(coords)
              .addTo(map!)
            
            // 点击标记打开景区详情
            combinedEl.addEventListener('click', () => {
              selectedSpot.value = record.spotName
              showSpotDetail.value = true
            })
          }
        })
        
        map!.fitBounds(bounds, { padding: 80 })
      }
    })
  }
  
  // 初始化气泡图
  if (bubbleChart.value) {
    const width = bubbleChart.value.clientWidth || 800
    const height = 260
    
    // 保留所有气泡（size >= 30），因为最大气泡已经缩小到80
    const filteredBubbles = bubbles.value.filter(d => d.size >= 30)
    
    // 设置SVG尺寸
    const svg = d3.select(bubbleChart.value)
      .attr('width', width)
      .attr('height', height)
    
    // 准备数据
    const nodes = filteredBubbles.map((d, i) => ({
      ...d,
      id: i,
      x: Math.random() * width,
      y: Math.random() * height,
      radius: d.size / 2
    }))
    
    // 创建力导向模拟 - 增加碰撞间距防止遮挡，确保至少2/3可见
    simulation = d3.forceSimulation(nodes)
      .force('charge', d3.forceManyBody().strength(2))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius((d: any) => d.radius + 5))
      .force('x', d3.forceX(width / 2).strength(0.06))
      .force('y', d3.forceY(height / 2).strength(0.06))
      .force('boundary', () => {
        nodes.forEach((d: any) => {
          const padding = d.radius / 3
          d.x = Math.max(padding, Math.min(width - padding, d.x))
          d.y = Math.max(padding, Math.min(height - padding, d.y))
        })
      })
    
    // 创建气泡组
    const bubbleGroups = svg.selectAll('g.bubble-group')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'bubble-group')
      .style('cursor', 'pointer')
      .on('click', function(event, d: any) {
        toggleBubble(d.id)
      })
    
    // 添加正方形
    bubbleGroups.append('rect')
      .attr('width', (d: any) => d.radius * 2)
      .attr('height', (d: any) => d.radius * 2)
      .attr('x', (d: any) => -d.radius)
      .attr('y', (d: any) => -d.radius)
      .attr('rx', 4)
      .attr('ry', 4)
      .attr('fill', (d: any) => d.color)
      .attr('stroke', 'rgba(255, 255, 255, 0.2)')
      .attr('stroke-width', 1.5)
      .style('transition', 'all 0.3s ease')
    
    // 添加文字
    bubbleGroups.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.3em')
      .style('fill', '#fff')
      .style('font-size', '11px')
      .style('font-weight', '500')
      .style('pointer-events', 'none')
      .style('text-shadow', '0 1px 3px rgba(0,0,0,0.3)')
      .text((d: any) => d.label)
      .each(function(d: any) {
        const text = d3.select(this)
        const words = d.label.split('')
        if (d.radius < 17) {
          text.text('')
        } else if (d.radius < 35) {
          text.text(d.label.substring(0, 2))
        }
      })
    
    // 更新位置
    simulation.on('tick', () => {
      bubbleGroups.attr('transform', (d: any) => `translate(${d.x},${d.y})`)
    })
    
    // 添加悬停效果
    bubbleGroups
      .on('mouseenter', function() {
        d3.select(this).select('rect')
          .transition()
          .duration(200)
          .attr('width', function(d: any) { return d.radius * 2.3 })
          .attr('height', function(d: any) { return d.radius * 2.3 })
          .attr('x', function(d: any) { return -d.radius * 1.15 })
          .attr('y', function(d: any) { return -d.radius * 1.15 })
          .style('filter', 'drop-shadow(0 8px 16px rgba(0,0,0,0.4))')
      })
      .on('mouseleave', function() {
        d3.select(this).select('rect')
          .transition()
          .duration(200)
          .attr('width', function(d: any) { return d.radius * 2 })
          .attr('height', function(d: any) { return d.radius * 2 })
          .attr('x', function(d: any) { return -d.radius })
          .attr('y', function(d: any) { return -d.radius })
          .style('filter', 'none')
      })
  }
})

// 清理
onUnmounted(() => {
  if (simulation) {
    simulation.stop()
  }
  if (map) {
    map.remove()
  }
})

const footprints = ref([
  '贵阳',
  '安顺·黄果树',
  '荔波',
  '凯里',
  '西江苗寨',
  '镇远',
  '梵净山',
  '贵阳'
])

const souvenirs = ref([
  {
    id: 1,
    name: '苗族银饰',
    image: silverSouvenir,
    description: '精美的手工苗族银饰，传承千年工艺'
  },
  {
    id: 2,
    name: '蜡染制品',
    image: batikSouvenir,
    description: '传统蜡染工艺，独特的民族图案'
  },
  {
    id: 3,
    name: '茅台酒',
    image: moutaiSouvenir,
    description: '国酒茅台，贵州特产名片'
  },
  {
    id: 4,
    name: '刺绣工艺品',
    image: embroiderySouvenir,
    description: '苗绣、侗绣，非遗传承艺术品'
  },
])

const viewingPhoto = ref<number | null>(null)

const openPhoto = (index: number) => {
  viewingPhoto.value = index
}

const closePhoto = () => {
  viewingPhoto.value = null
}

const prevPhoto = () => {
  if (viewingPhoto.value !== null) {
    viewingPhoto.value = (viewingPhoto.value - 1 + photos.value.length) % photos.value.length
  }
}

const nextPhoto = () => {
  if (viewingPhoto.value !== null) {
    viewingPhoto.value = (viewingPhoto.value + 1) % photos.value.length
  }
}
</script>

<style scoped>
.page {
  width: 100%;
  height: 100%;
  overflow-y: auto;
}

.post-trip-container {
  min-height: 100%;
  background: linear-gradient(180deg, #0a1a1a 0%, #1a3a3a 100%);
  padding-bottom: 80px;
}

.stats-header {
  padding: 24px 0 10px 0;
  background: linear-gradient(135deg, var(--color-pink-primary) 0%, var(--color-pink-dark) 100%);
  text-align: center;
  width: 100%;
}

.header-title {
  font-size: 24px;
  color: #fff;
  margin-bottom: 0;
  font-weight: 600;
  padding-bottom: 14px;
}

.stats-row {
  display: flex;
  justify-content: space-around;
  background: rgba(255, 255, 255, 0.2);
  padding: 10px 0;
  margin-top: 0;
  margin-bottom: -10px;
  width: 100%;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.8);
}

.stat-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-top: 4px;
}

.section-title {
  font-size: 18px;
  color: var(--color-pink-primary);
  margin-bottom: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
}

.section-title::before {
  content: '';
  width: 4px;
  height: 18px;
  background: var(--color-pink-primary);
  margin-right: 10px;
}

/* 照片墙 */
.photo-wall {
  padding: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header .section-title {
  margin-bottom: 0;
}

.view-all-btn {
  padding: 6px 16px;
  background: rgba(194, 24, 91, 0.15);
  border: 1px solid var(--color-pink-primary);
  color: var(--color-pink-primary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.view-all-btn:hover {
  background: rgba(194, 24, 91, 0.25);
  border-color: var(--color-pink-light);
}

/* 空状态 */
.empty-photos {
  text-align: center;
  padding: 40px 20px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px dashed var(--color-pink-primary);
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
  opacity: 0.5;
}

.empty-text {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 8px;
}

.empty-hint {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.4);
  line-height: 1.5;
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.photo-item {
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.photo-item:hover {
  transform: scale(1.05);
}

.photo-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 6px;
  background: linear-gradient(transparent, rgba(0,0,0,0.7));
}

.photo-location {
  font-size: 10px;
  color: #fff;
}

/* 查看更多按钮 */
.view-more-btn {
  width: 100%;
  margin-top: 16px;
  padding: 14px;
  background: rgba(194, 24, 91, 0.15);
  border: 1px solid var(--color-pink-primary);
  color: var(--color-pink-primary);
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.view-more-btn:hover {
  background: rgba(194, 24, 91, 0.25);
  border-color: var(--color-pink-light);
  transform: translateY(-2px);
}

.arrow-icon {
  font-size: 18px;
  transition: transform 0.3s ease;
}

.view-more-btn:hover .arrow-icon {
  transform: translateX(4px);
}

/* 全屏照片画廊 */
.photo-gallery-view {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, #0a1a1a 0%, #1a3a3a 100%);
  z-index: 150;
  display: flex;
  flex-direction: column;
}

.gallery-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--color-pink-primary);
}

.gallery-header h2 {
  font-size: 18px;
  color: var(--color-pink-primary);
  margin: 0;
  font-weight: 600;
}

.back-btn {
  width: 36px;
  height: 36px;
  background: rgba(194, 24, 91, 0.15);
  border: 1px solid var(--color-pink-primary);
  color: var(--color-pink-primary);
  font-size: 18px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-btn:hover {
  background: rgba(194, 24, 91, 0.25);
  transform: scale(1.05);
}

.header-spacer {
  width: 36px;
}

.gallery-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  padding-bottom: 100px;
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.gallery-item {
  aspect-ratio: 1;
  border-radius: 10px;
  overflow: hidden;
  position: relative;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.gallery-item:hover {
  transform: scale(1.05);
}

.gallery-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.gallery-item-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 8px;
  background: linear-gradient(transparent, rgba(0,0,0,0.8));
}

.gallery-location {
  font-size: 11px;
  color: #fff;
  font-weight: 500;
}

/* Slide up transition */
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from {
  transform: translateY(100%);
}

.slide-up-leave-to {
  transform: translateY(100%);
}

/* 足迹地图 */
.footprint-section {
  padding: 20px;
}

.footprint-map {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 20px;
}

.footprint-map .map-placeholder {
  text-align: center;
}

.map-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.footprint-map p {
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 16px;
}

.footprint-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.footprint-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: rgba(194, 24, 91, 0.15);
  font-size: 13px;
  color: #fff;
}

.footprint-num {
  width: 20px;
  height: 20px;
  background: var(--color-pink-primary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
}

/* 纪念品 */
.souvenirs-section {
  padding: 20px;
}

.souvenirs-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.souvenir-card {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  overflow: hidden;
}

.souvenir-image-wrapper {
  position: relative;
  width: 100%;
  height: 100px;
}

.souvenir-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.souvenir-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.2);
  pointer-events: none;
}

.souvenir-info {
  padding: 12px;
}

.souvenir-info h4 {
  font-size: 14px;
  color: #fff;
  margin-bottom: 4px;
}

.souvenir-info p {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.6);
  line-height: 1.5;
}

/* 分享按钮 */
.share-section {
  padding: 20px;
  text-align: center;
}

.share-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 32px;
  background: linear-gradient(135deg, var(--color-pink-primary) 0%, var(--color-pink-dark) 100%);
  color: #fff;
  border: none;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 20px rgba(194, 24, 91, 0.3);
}

.share-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 30px rgba(194, 24, 91, 0.4);
}

.share-icon {
  font-size: 20px;
}

/* 照片查看器 */
.photo-viewer {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.photo-viewer img {
  max-width: 90%;
  max-height: 70%;
  object-fit: contain;
  border-radius: 8px;
}

.photo-caption {
  position: absolute;
  bottom: 100px;
  left: 0;
  right: 0;
  text-align: center;
  color: #fff;
}

.caption-text {
  font-size: 16px;
  margin-bottom: 4px;
}

.caption-location {
  font-size: 14px;
  color: var(--color-pink-primary);
}

.prev-btn,
.next-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: #fff;
  font-size: 20px;
  border-radius: 50%;
  cursor: pointer;
}

.prev-btn {
  left: 16px;
}

.next-btn {
  right: 16px;
}

/* 黔东南印象气泡图 - D3力导向布局 */
.impression-section {
  padding: 20px;
  margin-bottom: 80px;
}

.bubble-chart-wrapper {
  width: 100%;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
}

.bubble-chart-svg {
  display: block;
  max-width: 100%;
}

.bubble-group {
  transition: all 0.3s ease;
}

.bubble-group rect {
  transition: all 0.3s ease;
}

.bubble-group:hover rect {
  filter: drop-shadow(0 4px 12px rgba(0,0,0,0.3));
}

.bubble-group text {
  user-select: none;
}

/* 足迹地图 */
.footprint-map {
  width: 100%;
  height: 250px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--color-pink-primary);
}

/* Mapbox 标记样式 */
.footprint-marker {
  font-size: 24px;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.footprint-marker:hover {
  transform: scale(1.2);
}

/* 生成报告按钮区域 */
.report-section {
  padding: 20px;
  text-align: center;
}

.generate-report-btn {
  width: 80%;
  max-width: 320px;
  padding: 10px 20px;
  background: var(--color-pink-primary);
  color: #fff;
  border: none;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(194, 24, 91, 0.3);
  clip-path: polygon(5% 0, 95% 0, 100% 50%, 95% 100%, 5% 100%, 0 50%);
  animation: float 3s ease-in-out infinite;
  position: relative;
  overflow: hidden;
}

.generate-report-btn::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  height: 100%;
  background-image: url('/image/post-生成我的黔东南旅游报告按钮背景.png');
  background-repeat: repeat-x;
  background-size: contain;
  background-position: center;
  opacity: 0.2;
  z-index: 0;
}

.generate-report-btn > * {
  position: relative;
  z-index: 1;
}

.generate-report-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(194, 24, 91, 0.4);
}

.generate-report-btn:active {
  transform: translateY(0);
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
}

/* 报告弹窗 */
.report-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.report-modal > .report-card {
  margin-left: 8%;
}

.report-card {
  background: url('/image/post-我的黔东南旅游报告.png');
  background-size: 100% 100%;
  background-position: center;
  border-radius: 20px;
  max-width: 600px;
  width: 85%;
  aspect-ratio: 3 / 3.6;
  max-height: 80vh;
  position: relative;
  overflow: hidden;
}

.report-close-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border: none;
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  z-index: 20;
}

.report-close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: rotate(90deg);
}

.report-content {
  padding: 24px 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.report-title {
  font-size: 18px;
  color: var(--color-pink-primary);
  text-align: center;
  margin-bottom: 10px;
  margin-left: -25px;
  font-weight: 600;
  flex-shrink: 0;
  letter-spacing: 2px;
  margin-top: 120px;
}

.share-report-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px 10px;
  background: transparent;
  color: rgb(255, 255, 255);
  border: 1px solid rgba(255, 255, 255, 0.7);
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 16px;
}

.share-report-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.8);
}

.report-cards-container {
  flex: 1;
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.report-cards-container::-webkit-scrollbar {
  display: none;
}

.report-cards-wrapper {
  display: flex;
  gap: 40px;
  padding: 8px 4px;
  height: 100%;
}

.report-card-item {
  flex-shrink: 0;
  width: 216px;
  height: 140px;
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 100%);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.report-card-item:first-child {
  justify-content: space-between;
  padding-top: 28px;
}

.report-card-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
}

.card-content {
  color: #000;
  font-size: 12px;
  line-height: 1.7;
  text-align: justify;
}

.card-content p {
  margin: 0;
}

.card-content .highlight {
  color: var(--color-pink-primary);
  font-weight: 600;
  font-size: 18px;
}

/* Fade transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 景区详情弹窗 */
.spot-detail-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.spot-detail-card {
  background: linear-gradient(145deg, #1a1a2e 0%, #16213e 100%);
  border-radius: 20px;
  padding: 30px;
  max-width: 400px;
  width: 90%;
  position: relative;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  --body-width: 315px;
  --body-height: auto;
}

.spot-detail-close {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.spot-detail-close:hover {
  background: rgba(255, 255, 255, 0.2);
}

.spot-detail-content {
  text-align: center;
}

.spot-name {
  font-size: 24px;
  color: #fff;
  margin-top: -15px;
  margin-bottom: 10px;
  font-weight: 600;
}

.spot-category-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: -10px;
  margin-bottom: 20px;
}

.spot-type-icon {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.spot-detail-body {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  width: var(--body-width, 90%);
  height: var(--body-height, auto);
  margin: 0 0 -30px -30px;
  padding: 14px;
}

.spot-category {
  display: inline-block;
  padding: 6px 16px;
  color: #fff;
  border-radius: 20px;
  font-size: 14px;
}

.spot-description {
  color: rgba(255, 255, 255, 0.8);
  font-size: 15px;
  line-height: 1.7;
  margin-bottom: 25px;
  text-align: left;
  margin: 25px 15px;
  width: 90%;        
  max-width: 300px;
}

.comment-btn {
  width: 55%;
  padding: 10px 15px;
  background: var(--color-pink-primary);
  color: #fff;
  border: none;
  border-radius: 25px;
  font-size: 15px;
  font-weight: 400;
  cursor: pointer;
  transition: all 0.3s ease;
}

.comment-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(194, 24, 91, 0.4);
}

/* 评论列表弹窗 */
.comments-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1001;
  padding: 20px;
}

.comments-card {
  background: linear-gradient(145deg, #1a1a2e 0%, #16213e 100%);
  border-radius: 20px;
  max-width: 450px;
  width: 90%;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  overflow: hidden;
}

.comments-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.back-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.comments-title {
  font-size: 18px;
  color: #fff;
  font-weight: 600;
  flex: 1;
  text-align: center;
  margin: 0 10px;
}

.comments-close {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.comments-close:hover {
  background: rgba(255, 255, 255, 0.2);
}

.comments-list {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  max-height: 50vh;
}

.comment-item {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.comment-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.comment-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}

.comment-body {
  flex: 1;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.comment-username {
  color: var(--color-pink-primary);
  font-weight: 600;
  font-size: 14px;
}

.comment-time {
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
}

.comment-content {
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  line-height: 1.5;
  margin: 0;
}

.no-comments {
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
  padding: 40px 20px;
  font-size: 14px;
}

.comment-input-area {
  padding: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  gap: 10px;
}

.comment-input {
  flex: 1;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 25px;
  color: #fff;
  font-size: 14px;
  outline: none;
}

.comment-input::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

.send-btn {
  padding: 12px 24px;
  background: var(--color-pink-primary);
  color: #fff;
  border: none;
  border-radius: 25px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.send-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(194, 24, 91, 0.4);
}

.send-btn:disabled {
  background: rgba(255, 255, 255, 0.2);
  cursor: not-allowed;
}

/* 成功提示 */
.success-toast {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(76, 175, 80, 0.95);
  color: #fff;
  padding: 16px 32px;
  border-radius: 25px;
  font-size: 16px;
  font-weight: 600;
  z-index: 2000;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}
</style>

<style>
.spot-combined-marker {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.spot-icon {
  width: 25px;
  height: 25px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
  transition: transform 0.2s ease;
  object-fit: contain;
}

.spot-combined-marker:hover .spot-icon {
  transform: scale(1.1);
}

.spot-number-marker {
  width: 18px;
  height: 18px;
  background: linear-gradient(135deg, #C2185B 0%, #E91E63 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  border: 1.5px solid #fff;
  transition: transform 0.2s ease;
}

.spot-combined-marker:hover .spot-number-marker {
  transform: scale(1.15);
}

.number-text {
  color: #fff;
  font-size: 14px;
  font-weight: bold;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.route-arrow {
  pointer-events: none;
}
</style>

