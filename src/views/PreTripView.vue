<template>
  <div class="page" id="preTripPage">
    <div class="pre-trip-container">
      <!-- 背景图 -->
      <div class="background-image">
        <img :src="bgPreTrip" alt="Background" class="bg-img" />
        <div class="bg-overlay"></div>
      </div>

      <!-- 介绍按钮：仅在非全景时显示，点击打开全屏介绍 -->
      <transition name="fade">
        <div v-if="currentIndex !== 0 && !showFullIntro && !isViewerOpen" class="intro-btn-wrapper">
          <div class="intro-btn-bg"></div>
          <button 
            class="intro-btn" 
            @click="openFullIntro"
          >
            介绍
          </button>
        </div>
      </transition>

      <!-- 主要内容区域 -->
      <main class="main-content">
        <!-- 中心地图/视觉图 -->
        <div class="central-visual" :class="{ 'visual-expanded': !showIntro }">
          <transition name="elegant-fade">
            <div :key="currentCategory.key" class="main-visual-container">
              <img :src="currentCategory.visual" alt="Visual" class="main-visual-img" />
              <!-- 查看按纽 - 移动到右侧 -->
              <button v-if="currentCategory.key !== 'panorama'" class="view-image-btn" @click="openViewer(currentCategory.visual)">
                <span>点击</span>
                <span>查看</span>
              </button>
            </div>
          </transition>
        </div>

        <!-- 介绍遮罩层 (仅全景模式显示) -->
        <Transition name="fade-slide">
          <div v-if="showIntro && currentIndex === 0" class="intro-card-wrapper">
            <div class="intro-card">
              <div class="intro-header">
                <div class="diamond-decoration left">
                  <span class="diamond small"></span>
                  <span class="diamond medium"></span>
                  <span class="diamond large"></span>
                </div>
                <h2>{{ currentCategory.title }}</h2>
                <div class="diamond-decoration right">
                  <span class="diamond large"></span>
                  <span class="diamond medium"></span>
                  <span class="diamond small"></span>
                </div>
                <button class="close-btn" @click="closeIntro" aria-label="关闭介绍">×</button>
              </div>
              
              <div class="intro-body">
                <p v-html="currentCategory.desc"></p>
              </div>
              
              <!-- 底部装饰 -->
              <div class="card-decoration"></div>
            </div>
          </div>
        </Transition>

        <!-- 白色半透明掩膜 (覆盖除卡片外的其他部分) -->
        <Transition name="fade">
          <div v-if="showIntro && currentIndex === 0" class="intro-mask"></div>
        </Transition>

        <!-- 全屏介绍详情页 -->
        <Transition name="slide-up">
          <div v-if="showFullIntro" class="full-intro-view">
            <div class="full-intro-bg" :style="{ backgroundImage: `url(${bgPreTrip})` }"></div>
            <div class="full-intro-overlay"></div>
            
            <!-- Header moved out for fixed positioning -->
            <header class="intro-navbar">
              <button class="back-icon-btn" @click="closeFullIntro">
                <span class="icon">❮</span>
              </button>
              <h1 class="intro-title">{{ currentCategory.headerTitle }}</h1>
            </header>
            
            <div class="full-intro-content">
              
              <!-- Custom Layout for Song Category -->
              <div v-if="currentCategory.key === 'song'" class="song-intro-container">
                <div class="song-header-section">
                  <div class="song-title-group">
                    <h2 class="main-title">{{ currentCategory.title }} <img src="/image/pre-节日节点.png" class="title-icon-img" /></h2>
                    <p class="sub-title">{{ currentCategory.subtitle }}</p>
                  </div>
                </div>

                <div class="song-quote-box">
                  <div class="quote-content">
                    <p>{{ currentCategory.introQuote }}</p>
                  </div>
                </div>

                <div class="song-timeline-section">
                  <div class="section-header">
                    <h3>侗族大歌走向世界</h3>
                  </div>
                  <div class="timeline-list">
                    <div class="timeline-item" v-for="(item, index) in currentCategory.historyTimeline" :key="index">
                      <img src="/image/pre-节日节点.png" class="timeline-marker-img" />
                      <div class="timeline-content">
                        <h4>{{ item.period }}</h4>
                        <p>{{ item.event }}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Custom Layout for Embroidery Category -->
              <!-- Custom Layout for Embroidery Category -->
              <div v-else-if="currentCategory.key === 'embroidery'" class="embroidery-intro-container">
                <div class="embroidery-top-section">
                  <div class="embroidery-general-intro">
                    <div class="intro-box">
                      <div class="intro-text-content">
                        <p>{{ currentCategory.desc }}</p>
                      </div>
                    </div>
                  </div>
                  <div class="embroidery-type-list">
                    <div class="type-item" v-for="(type, index) in currentCategory.embroideryTypes" :key="index">
                      <img :src="type.icon" class="type-icon" />
                      <div class="type-name">{{ type.name }}</div>
                      <button class="view-more-btn" @click="openEmbroideryDetail(type)">查看<br>更多</button>
                    </div>
                  </div>
                </div>

                <div class="embroidery-grid-section">
                  <div class="section-title">
                    <h3>非遗刺绣常见种类</h3>
                    <div class="title-line"></div>
                  </div>
                  <div class="embroidery-grid">
                    <div class="grid-item" v-for="(item, index) in currentCategory.embroideryGrid" :key="index">
                      <img :src="item.img" alt="Embroidery" />
                      <div class="hover-mask">
                        <span>{{ item.name }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Embroidery Detail Modal -->
                <transition name="fade">
                  <div v-if="showEmbroideryDetail" class="embroidery-detail-modal">
                    <div class="modal-content">
                      <div class="modal-header">
                        <h3>{{ currentEmbroideryType?.name }}</h3>
                        <button class="close-modal-btn" @click="closeEmbroideryDetail">×</button>
                      </div>
                      <div class="modal-body">
                         <div class="detail-visual">
                           <img :src="currentEmbroideryType?.visual" alt="Detail Visual" />
                         </div>
                         <div class="detail-desc">
                           <p>{{ currentEmbroideryType?.desc }}</p>
                         </div>
                      </div>
                    </div>
                  </div>
                </transition>
              </div>

              <!-- Custom Layout for Food Category -->
              <!-- Custom Layout for Food Category -->
              <div v-else-if="currentCategory.key === 'food'" class="food-intro-container">
                <div class="food-intro-box">
                  <div class="intro-content">
                    <h3>黔东南美食</h3>
                    <p>{{ currentCategory.desc }}</p>
                  </div>
                </div>

                <div class="food-list">
                  <div 
                    class="food-item" 
                    v-for="(item, index) in currentCategory.foodHighlights" 
                    :key="index"
                    :class="{ 'reverse': index % 2 !== 0 }"
                  >
                     <div class="food-text">
                       <h4>{{ item.name }}</h4>
                       <p>{{ item.desc }}</p>
                     </div>
                     <div class="food-img">
                       <img :src="item.img" alt="Food Image" />
                     </div>
                     <div class="food-bottom-bar"></div>
                  </div>
                </div>
              </div>

              <!-- Standard Layout for Other Categories -->
              <div v-else class="full-intro-body-redesign">
                <!-- 上半部分：左侧描述 + 右侧图片轮播 -->
                <div class="intro-top-section">
                  <div class="intro-desc-box">
                    <div class="section-title">
                      <span class="deco-dot"></span>
                      <h3>黔东南传统非遗节日</h3>
                    </div>
                    <p v-html="currentCategory.desc"></p>
                  </div>
                  
                  <div class="intro-gallery-box">
                    <div class="gallery-scroll">
                      <div class="gallery-item" v-for="(img, idx) in currentCategory.gallery" :key="idx">
                        <img :src="img" loading="lazy" />
                      </div>
                    </div>
                    <div class="gallery-hint">滑动查看更多图片</div>
                  </div>
                </div>

                <!-- 下半部分：详细卡片网格 -->
                <div class="intro-bottom-section">
                  <div class="section-title">
                    <span class="deco-dot"></span>
                    <h3>主要节日介绍</h3>
                  </div>
                  <div class="cards-grid">
                    <div class="detail-card" v-for="(item, idx) in currentCategory.subItems" :key="idx">
                      <div class="card-header">
                        <h4>{{ item.title }}</h4>
                        <img :src="`/image/pre-节日图标/pre-节日图标 (${Math.min(idx + 2, 16)}).png`" class="card-icon-img" />
                      </div>
                      <div class="card-row">
                        <span class="label">地点:</span>
                        <span class="value">{{ item.location }}</span>
                      </div>
                      <div class="card-row">
                        <span class="label">活动:</span>
                        <span class="value">{{ item.activity }}</span>
                      </div>
                      <div class="card-row">
                        <span class="label">时间:</span>
                        <span class="value">{{ item.time }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Transition>

        <!-- 图片查看器 -->
        <Transition name="fade">
          <div v-if="isViewerOpen" class="image-viewer-overlay" @click="closeViewer">
            <div class="viewer-content" @click.stop>
              <div 
                class="viewer-img-wrapper"
                @mousedown="startDrag"
                @mousemove="handleDrag"
                @mouseup="stopDrag"
                @mouseleave="stopDrag"
                @wheel="handleWheel"
                @touchstart="handleTouchStartViewer"
                @touchmove="handleTouchMoveViewer"
                @touchend="handleTouchEndViewer"
              >
                <img 
                  :src="viewerImage" 
                  alt="Full Image" 
                  class="viewer-img" 
                  :style="viewerStyle"
                />
              </div>
              <button class="viewer-close-btn" @click="closeViewer">×</button>
              <div class="viewer-hint">双指缩放 或 滚轮缩放，拖拽平移</div>
            </div>
          </div>
        </Transition>

        <!-- 底部导航分类 -->
        <div class="category-nav">
          <div class="nav-scroll-container">
            <div 
              v-for="(cat, index) in categories" 
              :key="index" 
              class="category-item"
              :class="{ active: currentIndex === index }"
              @click="selectCategory(index)"
            >
              <div class="cat-text-container">
                 <span v-for="(char, i) in cat.name" :key="i" style="display: block;">{{ char }}</span>
              </div>
              <div class="indicator-dot"></div>
            </div>
          </div>
        </div>
      </main>
      
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, inject, watch } from 'vue'
import { useRoute } from 'vue-router'
import bgPreTrip from '@/assets/images/bg_pre_trip.png'
import vPanorama from '@/assets/images/visual_panorama.png'
import vFestival from '@/assets/images/visual_festival.png'
import vSong from '@/assets/images/visual_song.png'
import vEmbroidery from '@/assets/images/visual_embroidery.png'
import vFood from '@/assets/images/visual_food.png'
import bgPanorama from '@image/pre-全景装饰背景.png'
import imgFoodFadoufu from '@image/pre-美食远口发豆腐.png'
import imgFoodNiubie from '@image/pre-美食其牛瘪火锅.png'

const route = useRoute()

const showIntro = ref(true)
const currentIndex = ref(0) // 使用索引控制
const showFullIntro = ref(false)

// 图片查看器状态
const isViewerOpen = ref(false)
const viewerImage = ref('')
const scale = ref(1)
const translateX = ref(0)
const translateY = ref(0)
const isDragging = ref(false)
const startX = ref(0)
const startY = ref(0)

// 触摸状态
let lastTouchDistance = 0
let lastTouchX = 0
let lastTouchY = 0

const viewerStyle = computed(() => ({
  transform: `translate(${translateX.value}px, ${translateY.value}px) scale(${scale.value})`,
  transition: isDragging.value ? 'none' : 'transform 0.1s ease-out'
}))

const openViewer = (src: string) => {
  viewerImage.value = src
  isViewerOpen.value = true
  scale.value = 1
  translateX.value = 0
  translateY.value = 0
  if (setTabBarVisible) {
    setTabBarVisible(false)
  }
}

const closeViewer = () => {
  isViewerOpen.value = false
  if (setTabBarVisible && !showFullIntro.value) {
    setTabBarVisible(true)
  }
}

const handleWheel = (e: WheelEvent) => {
  const delta = e.deltaY > 0 ? -0.1 : 0.1
  const newScale = Math.min(Math.max(0.5, scale.value + delta), 5)
  scale.value = newScale
}

const startDrag = (e: MouseEvent) => {
  isDragging.value = true
  startX.value = e.clientX - translateX.value
  startY.value = e.clientY - translateY.value
}

const handleDrag = (e: MouseEvent) => {
  if (!isDragging.value) return
  translateX.value = e.clientX - startX.value
  translateY.value = e.clientY - startY.value
}

const stopDrag = () => {
  isDragging.value = false
}

const handleTouchStartViewer = (e: TouchEvent) => {
  if (e.touches.length === 1) {
    isDragging.value = true
    lastTouchX = e.touches[0].clientX
    lastTouchY = e.touches[0].clientY
  } else if (e.touches.length === 2) {
    lastTouchDistance = getDistance(e.touches[0], e.touches[1])
  }
}

const handleTouchMoveViewer = (e: TouchEvent) => {
  if (e.touches.length === 1 && isDragging.value) {
    const deltaX = e.touches[0].clientX - lastTouchX
    const deltaY = e.touches[0].clientY - lastTouchY
    translateX.value += deltaX
    translateY.value += deltaY
    lastTouchX = e.touches[0].clientX
    lastTouchY = e.touches[0].clientY
  } else if (e.touches.length === 2) {
    const distance = getDistance(e.touches[0], e.touches[1])
    const delta = (distance - lastTouchDistance) * 0.01
    const newScale = Math.min(Math.max(0.5, scale.value + delta), 5)
    scale.value = newScale
    lastTouchDistance = distance
  }
}

const handleTouchEndViewer = () => {
  isDragging.value = false
  lastTouchDistance = 0
}

const getDistance = (t1: Touch, t2: Touch) => {
  return Math.sqrt(Math.pow(t1.clientX - t2.clientX, 2) + Math.pow(t1.clientY - t2.clientY, 2))
}

// Embroidery specific state
const showEmbroideryDetail = ref(false)
const currentEmbroideryType = ref<any>(null)

const openEmbroideryDetail = (type: any) => {
  currentEmbroideryType.value = type
  showEmbroideryDetail.value = true
}

const closeEmbroideryDetail = () => {
  showEmbroideryDetail.value = false
  currentEmbroideryType.value = null
}

// 注入 TabBar 控制函数
const setTabBarVisible = inject('setTabBarVisible') as (visible: boolean) => void

const categories = [
  { 
    key: 'panorama', 
    name: '全景',
    headerTitle: '全景感知',
    title: '醉美黔东南',
    desc: '在时光的长河中寻一处静谧桃源，于山水的画卷里觅一段诗意旅程。黔东南，这片隐匿在云贵高原东南麓的梦幻之地，宛如一首悠扬的民族歌谣，等待着您来倾听它的低吟浅唱。这里山峦叠翠，溪流潺潺，吊脚楼依山而建，鼓楼矗立寨中，银饰叮当，芦笙悠扬，蜡染斑斓，刺绣精美，是苗族、侗族、水族、布依族等十多个民族世代繁衍生息的家园。走进黔东南，就是走进一幅流动的山水画卷，一曲永恒的民族歌谣。',
    tag: '黔东南地区介绍',
    bg: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?ixlib=rb-1.2.1&auto=format&fit=crop&w=1080&q=80', 
    visual: vPanorama,
    gallery: [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1434725039720-aaad6dd32dfe?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    ],
    subItems: [
      { title: '西江千户苗寨', location: '雷山县西江镇', activity: '吊脚楼观景、长桌宴', time: '全年开放' },
      { title: '镇远古城', location: '镇远县舞阳河畔', activity: '古巷探幽、夜游舞阳河', time: '全年开放' },
      { title: '肇兴侗寨', location: '黎平县肇兴镇', activity: '鼓楼对歌、萨玛节', time: '全年开放' },
      { title: '荔波小七孔', location: '荔波县', activity: '山水观光、漂流', time: '全年开放' },
      { title: '黄果树瀑布', location: '安顺市', activity: '观瀑布、水帘洞', time: '全年开放' },
      { title: '梵净山', location: '铜仁市', activity: '登山、朝拜', time: '全年开放' },
      { title: '青岩古镇', location: '贵阳市花溪区', activity: '古镇漫游、品猪蹄', time: '全年开放' },
      { title: '赤水丹霞', location: '赤水市', activity: '观丹霞地貌、瀑布', time: '全年开放' },
      { title: '织金洞', location: '毕节市织金县', activity: '溶洞探险', time: '全年开放' },
      { title: '马岭河峡谷', location: '兴义市', activity: '峡谷徒步、漂流', time: '全年开放' },
      { title: '万峰林', location: '兴义市', activity: '田园风光、骑行', time: '全年开放' },
      { title: '加榜梯田', location: '从江县', activity: '摄影、农耕体验', time: '春秋最佳' },
      { title: '岜沙苗寨', location: '从江县', activity: '看镰刀剃头、鸣枪', time: '全年开放' },
      { title: '郎德上寨', location: '雷山县', activity: '感受原生态苗族文化', time: '全年开放' },
      { title: '云峰屯堡', location: '安顺市', activity: '明代历史探访', time: '全年开放' },
    ]
  },
  { 
    key: 'festival', 
    name: '节日', 
    headerTitle: '文化风情·非遗节日',
    title: '苗年盛况',
    desc: '黔东南苗族侗族自治州被誉为"百节之乡"，这里每年举办的民族节日超过390个，其中万人以上规模的大型节庆达120多个。从春季的苗族姊妹节，到夏季的吃新节、独木龙舟节，再到秋季的侗族大歌节及冬季的苗年、侗年，可谓"大节三六九、小节天天有"。这些节日与自然节律、生产生活深度绑定，承载着祭祀祖先、庆贺丰收、青年交友等多重文化内涵。',
    tag: '苗族传统节日',
    bg: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?ixlib=rb-1.2.1&auto=format&fit=crop&w=1080&q=80', 
    visual: vFestival,
    gallery: [
      '/image/pre-节日滚动图片1.jpg',
      '/image/pre-节日滚动图片2.jpg',
      '/image/pre-节日滚动图片3.JPG',
    ],
    subItems: [
      { title: '苗年', location: '雷山、丹寨', activity: '杀年猪、打糍粑、芦笙舞', time: '农历十月至腊月' },
      { title: '姊妹节', location: '台江县施洞镇', activity: '吃姊妹饭、游方对歌', time: '农历三月十五' },
      { title: '独木龙舟节', location: '台江县清水江', activity: '龙舟竞渡、抢鸭子', time: '农历五月二十四' },
      { title: '芦笙节', location: '凯里舟溪', activity: '芦笙比试、斗牛', time: '农历正月十六' },
      { title: '吃新节', location: '黔东南各地', activity: '尝新米、祭祖', time: '农历六月、七月' },
      { title: '萨玛节', location: '黎平肇兴', activity: '祭萨玛、侗族大歌', time: '农历正月' },
      { title: '鼓藏节', location: '雷山县', activity: '杀牛祭祖、长桌宴', time: '十三年一次' },
      { title: '四月八', location: '贵阳、黄平', activity: '祭牛王、唱山歌', time: '农历四月八' },
      { title: '六月六', location: '布依族地区', activity: '祭田神、对歌', time: '农历六月六' },
      { title: '赶秋节', location: '花垣、松桃', activity: '打秋千、舞龙', time: '立秋时节' },
      { title: '查白歌节', location: '兴义市', activity: '查白场对歌、认亲', time: '农历六月二十一' },
      { title: '火把节', location: '彝族地区', activity: '点火把、摔跤', time: '农历六月二十四' },
      { title: '端节', location: '水族地区', activity: '赛马、祭祖', time: '农历八月至十月' },
      { title: '卯节', location: '水族地区', activity: '祭祀、歌舞', time: '农历九月至十月' },
      { title: '跳花节', location: '安顺、六盘水', activity: '跳花坡、对歌', time: '农历正月初' },
    ]
  },
  { 
    key: 'song', 
    name: '歌舞', 
    headerTitle: '文化风情·非遗歌舞',
    title: '侗族大歌',
    subtitle: '国家级非遗民族山歌',
    introQuote: '侗族大歌是在中国侗族地区由民间歌队演唱的一种多声部、无指挥、无伴奏、自然和声的民间合唱音乐，源于侗族对天地起源、日月起源、人类起源、侗族祖先、谷种起源等重大问题的自我解释。其不仅仅是一种音乐艺术，更是侗族社会结构、婚恋关系、文化传承和精神生活的重要组成部分。',
    desc: '侗族大歌，那被誉为"清泉般闪光的音乐"，无需指挥，无需伴奏，自然天成。多声部合唱在鼓楼下回荡，如天籁般纯净，洗涤着尘世的喧嚣，传递着侗家儿女对生活的热爱与向往。',
    tag: '世界非遗名录',
    historyTimeline: [
       { period: '春秋战国时期', event: '侗族大歌起源于春秋战国时期，历史文献记载缺失。' },
       { period: '西汉时期', event: '刘向《说苑》，借汉字记音记下了《越人歌》，并用汉语翻译。' },
       { period: '南宋时期', event: '侗族大歌在宋代已经发展到了相对成熟的阶段。陆游《老学庵笔记》，记“仡伶”集体做客，“至一二百人为曹，手相握而歌，数人吹笙在前导之。' },
       { period: '明朝中期', event: '公元14世纪末，侗族琵琶已在侗族民间流行。明弘治时期沈痒《贵州图经新志·黎平府·风俗》条记：“侗人，睱则吹芦笙、木叶，弹琵琶、二弘琴，牵狗臂鹰以为乐”。' },
       { period: '明朝末期', event: '明朝末期，邝露《赤雅》记载，“侗人善音乐，弹胡琴，吹六管，长歌闭目，顿首摇足”。当中的“长歌闭目，顿首摇足”即为今天侗族大歌演唱情形的真实写照。' },
       { period: '民国时期', event: '民国《三江县志》记载，侗人唱法“按组互和，而以喉音佳者唱反音，众声低则独高之，以拟扬其音，殊为动听。”高音声部领唱的歌手由被公认为好歌喉的老歌手来承担。' },
       { period: '20世纪50年代', event: '侗族大歌走出侗乡。贵州音乐家萧家驹、郭可诹在黎平县意外发现了侗族人民世代传唱的多声部大歌。经过多年考察和研究，萧家驹主持修著的第一本侗族大歌乐谱集问世。' },
       { period: '20世纪80年代', event: '侗族大歌走出国门。参加法国巴黎金秋艺术节：出访意大利、匈牙利、奥地利等国。法国《世界报》曾以“迷人的侗族复调歌曲吸引西方观众”为题发表文章，盛赞侗族大歌是金秋艺术节的重要发现和成就之一。' },
       { period: '1994年', event: '吴永英、吴运美、潘一平、石仙莲、吴秀芳、吴定英、王长燕，7位侗族姑娘从黎平出发，她们登上中央电视台春节联欢晚会，演唱了《蝉之歌》，她们把侗族大歌唱到全国观众心里。' },
       { period: '2003年', event: '黔东南苗族侗族自治州与中国科学院、中国社会科学院签署了协议，共同开展侗族大歌申报第三批人类口头及非物质文化遗产代表作名录的工作。侗族大歌逐步走向世界，并成功入选中国第一批非物质文化遗产名录。' },
       { period: '2006年', event: '2006年5月20日，贵州省黎平县、广西壮族自治区柳州市、广西壮族自治区三江侗族自治县申报的侗族大歌经中华人民共和国国务院批准列入第一批国家级非物质文化遗产名录。' },
       { period: '2009年', event: '侗族大歌被联合国教科文组织列入“人类非物质文化遗产名录”。五年后“多彩贵州·侗族大歌传承保护行动计划”出炉。' },
    ],
    bg: 'https://images.unsplash.com/photo-1516280440614-6697288d5d38?ixlib=rb-1.2.1&auto=format&fit=crop&w=1080&q=80', 
    visual: vSong,
    gallery: [
      'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1459749411177-287ce14650e7?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    ],
    subItems: [
      { title: '侗族大歌', location: '黎平、从江', activity: '多声部无伴奏合唱', time: '节日、聚会' },
      { title: '锦鸡舞', location: '丹寨排莫', activity: '模仿锦鸡动作', time: '芦笙会' },
      { title: '反排木鼓舞', location: '台江反排', activity: '粗犷豪放祭祀舞', time: '祭祖节' },
      { title: '铜鼓舞', location: '贞丰、镇宁', activity: '击鼓起舞', time: '三月三' },
      { title: '芦笙舞', location: '苗族地区', activity: '吹笙踩堂', time: '节日庆典' },
      { title: '板凳舞', location: '施洞等地', activity: '酒席间娱乐', time: '聚会时' },
      { title: '水族旭早舞', location: '三都水族', activity: '祭祀舞蹈', time: '卯节' },
      { title: '布依族八音', location: '兴义、册亨', activity: '坐唱曲艺', time: '红白喜事' },
      { title: '苗族飞歌', location: '雷山', activity: '高亢嘹亮', time: '迎客' },
      { title: '彝族阿西里西', location: '毕节', activity: '集体欢舞', time: '火把节' },
      { title: '踩鼓舞', location: '四印苗', activity: '围鼓而舞', time: '节日' },
      { title: '滚山珠', location: '纳雍', activity: '技巧舞蹈', time: '节日' },
      { title: '高台舞狮', location: '德江', activity: '惊险杂技', time: '春节' },
      { title: '花灯歌舞', location: '思南', activity: '载歌载舞', time: '春节' },
      { title: '摆手舞', location: '土家族', activity: '祭祀祖先', time: '舍巴日' },
    ]
  },
  { 
    key: 'embroidery', 
    name: '刺绣', 
    headerTitle: '文化风情·非遗刺绣',
    title: '指尖锦绣',
    desc: '一针一线，绣出万水千山；一经一纬，织就岁月长河。黔东南刺绣，被誉为"穿在身上的史书"，苗绣涵盖多种绣法，不同支系风格各异：施洞苗绣以神话人物见长，剑河苗族红绣与锡绣色彩对比鲜明，凯里巴拉河一带的辫绣、绞绣、绉绣、叠绣工艺尤为复杂。侗族刺绣则以盘轴滚边绣著称，图案古朴典雅。这些刺绣技艺多以祖传母女相传，图案中蕴含着苗族创世神话、族群迁徙历史与自然崇拜，构图古朴浪漫，色彩大胆热烈。目前，苗绣、水族马尾绣、侗族刺绣均已列入国家级非物质文化遗产名录，成为黔东南民族文化的重要标识。',
    tag: '传统手工技艺',
    bg: 'https://images.unsplash.com/photo-1605218427368-35b0f9c2d153?ixlib=rb-1.2.1&auto=format&fit=crop&w=1080&q=80', 
    visual: vEmbroidery,
    gallery: [
      'https://images.unsplash.com/photo-1620121478247-ec786b9be2bd?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1596200213193-4155b46b2cb0?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1544605152-3d758c0c46b5?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    ],
    embroideryTypes: [
      { name: '侗族刺绣', icon: '/image/pre-刺绣图标 1.png', desc: '侗绣承载着侗族深厚历史与文化的艺术形式，其绣法多样、技法精湛。在绣品的创作中，绣娘们通常巧妙地将不同针法结合使用，使得绣品呈现出最好的艺术效果。其中，常用的绣法有平绣、盘轴滚边绣、斜针绣等，这也是侗家妇女智慧与匠心的体现。主要分布于黎平县、从江县、榕江县、锦屏县及周边地区。', visual: '/image/pre-刺绣查看更多图片 1.png' },
      { name: '苗族刺绣', icon: '/image/pre-刺绣图标 2.png', desc: '苗绣，又被称为“穿在身上的史书”，是传承历史文化的重要载体。贵州的苗绣主要分为雷山苗绣、花溪苗绣、剑河苗绣、凯里苗绣、台江苗绣、松桃苗绣。其中各地的图案纹样又有一定的区别，各具自己的特点。苗绣以针法精巧、古秀文雅、色彩丰富而闻名省内外，技法种类多样，花纹布置严密，色彩对比强烈，图案花纹各种多样。苗族刺绣的题材选择虽然丰富，但较为固定，有龙、鸟、鱼、铜鼓、花卉、蝴蝶，还有反映苗族历史的画面。', visual: '/image/pre-刺绣查看更多图片 2.png' },
      { name: '水族刺绣', icon: '/image/pre-刺绣图标 3.png', desc: '水族马尾绣，流传于贵州省三都水族自治县，是水族妇女世代传承的、古老又具民族特色的，以马尾作为重要原材料的一种特殊刺绣技艺。马尾绣技艺繁琐、复杂，绣品具有浅浮雕感；图案造型抽象、夸张，又不失古朴、典雅，并具有固定的框架和模式，往往综合运用结绣、平针、乱针等多种刺绣工艺，陪衬和凸显马尾绣工艺的特色。', visual: '/image/pre-刺绣查看更多图片 3.png' },
    ],
    embroideryGrid: [
      { name: '剪绒绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (0).png' },
      { name: '堆绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (1).png' },
      { name: '循环针', img: '/image/pre-刺绣照片/pre-刺绣图片 (2).png' },
      { name: '挑花绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (3).png' },
      { name: '贴花绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (4).png' },
      { name: '织绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (5).png' },
      { name: '蚕板绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (6).png' },
      { name: '网绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (7).png' },
      { name: '叠针绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (8).png' },
      { name: '针线绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (9).png' },
      { name: '平绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (10).png' },
      { name: '补花绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (11).png' },
      { name: '金属嵌盘', img: '/image/pre-刺绣照片/pre-刺绣图片 (12).png' },
      { name: '打籽绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (13).png' },
      { name: '锁绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (14).png' },
      { name: '绕针绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (15).png' },
      { name: '缠绕绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (16).png' },
      { name: '辫绣', img: '/image/pre-刺绣照片/pre-刺绣图片 (17).png' },
    ],
    subItems: [
      { title: '苗绣', location: '雷山、台江', activity: '平绣、破线绣', time: '农闲时节' },
      { title: '马尾绣', location: '三都水族', activity: '马尾缠线', time: '全年' },
      { title: '蜡染', location: '丹寨、安顺', activity: '点蜡、染色', time: '全年' },
      { title: '侗绣', location: '黎平、榕江', activity: '盘轴滚边', time: '农闲时节' },
      { title: '布依族刺绣', location: '兴义、册亨', activity: '栏杆绣、贴布', time: '农闲时节' },
      { title: '挑花', location: '花溪苗族', activity: '十字挑针', time: '全年' },
      { title: '锡绣', location: '剑河', activity: '金属镶嵌', time: '全年' },
      { title: '堆绣', location: '凯里', activity: '堆叠立体', time: '全年' },
      { title: '皱绣', location: '台江', activity: '褶皱纹理', time: '全年' },
      { title: '枫香染', location: '惠水、麻江', activity: '枫香油画', time: '全年' },
      { title: '扎染', location: '都匀', activity: '扎结染色', time: '全年' },
      { title: '百鸟衣', location: '榕江', activity: '羽毛绣制', time: '节庆' },
      { title: '背带绣', location: '织金', activity: '精美背带', time: '全年' },
      { title: '香包制作', location: '各地', activity: '端午习俗', time: '端午' },
      { title: '剪纸', location: '施秉', activity: '苗族剪纸', time: '春节' },
    ]
  },
  { 
    key: 'food', 
    name: '美食', 
    headerTitle: '文化风情·特色美食',
    title: '味蕾盛宴',
    desc: '酸汤鱼的鲜美，牛瘪火锅的独特，糯米饭的香甜... 黔菜的风味，如同这片土地一样，热烈而浓郁。"三天不吃酸，走路打蹿蹿"，在舌尖的跳动中，品味最地道的贵州味道，感受最淳朴的民风民俗。',
    tag: '舌尖上的贵州',
    bg: 'https://images.unsplash.com/photo-1555126634-323283e090fa?ixlib=rb-1.2.1&auto=format&fit=crop&w=1080&q=80', 
    visual: vFood,
    gallery: [
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1626804475297-411d863b5285?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    ],
    foodHighlights: [
      { name: '酸汤鱼', desc: '酸汤鱼，以凯里地区最为正宗。选用当地野生番茄自然发酵而成的红酸汤，配以鲜活的稻花鱼，肉质细嫩，酸辣鲜爽，开胃生津。', img: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80' },
      { name: '牛瘪火锅', desc: '牛瘪火锅，被称为"百草汤"。是黔东南地区独特的传统美食，选用牛胃中未消化的百草液，加入多种中草药和香料熬制而成，微苦回甘，具有健胃助消化的功效。', img: imgFoodNiubie },
      { name: '远口发豆腐', desc: '远口的发豆腐，是清水江中游最有名的传统佳肴，以当地的优质大豆、天然山泉水、特产茶油为原料精制而成。它不仅柔软香酥、口感好，而且营养丰富，长期食用对人体能起调节作用。', img: imgFoodFadoufu },
      { name: '肠旺面', desc: '肠旺面，贵州极负盛名的小吃。“肠”即猪大肠，“旺”指猪血，寓意“常旺”。面条劲道，肥肠软糯，血旺嫩滑，汤色鲜红，辣而不燥。', img: 'https://images.unsplash.com/photo-1555126634-323283e090fa?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80' },
    ],
    subItems: [
      { title: '酸汤鱼', location: '凯里', activity: '品尝酸汤、涮鱼', time: '全年' },
      { title: '牛瘪火锅', location: '榕江、从江', activity: '挑战百草汤', time: '全年' },
      { title: '五色糯米饭', location: '布依族地区', activity: '节日特供', time: '三月三' },
      { title: '远口发豆腐', location: '清水江', activity: '品尝发豆腐', time: '全年' },
      { title: '肠旺面', location: '贵阳', activity: '早餐首选', time: '全年' },
      { title: '羊肉粉', location: '遵义、水城', activity: '冬季温补', time: '全年' },
      { title: '辣子鸡', location: '贵阳、息烽', activity: '香辣过瘾', time: '全年' },
      { title: '折耳根', location: '各地', activity: '凉拌、调味', time: '全年' },
      { title: '豆腐圆子', location: '雷家', activity: '外酥里嫩', time: '全年' },
      { title: '恋爱豆腐果', location: '贵阳', activity: '烤得滋滋响', time: '全年' },
      { title: '贞丰糯米饭', location: '贞丰', activity: '油而不腻', time: '早餐' },
      { title: '安顺裹卷', location: '安顺', activity: '薄皮大馅', time: '夏日' },
      { title: '从江香猪', location: '从江', activity: '烤乳猪', time: '节日' },
      { title: '青岩猪蹄', location: '青岩古镇', activity: '软糯Q弹', time: '全年' },
      { title: '赤水豆花', location: '赤水', activity: '蘸水灵魂', time: '全年' },
    ]
  }
]

const currentCategory = computed(() => categories[currentIndex.value])

const closeIntro = () => {
  showIntro.value = false
}

const openFullIntro = () => {
  showFullIntro.value = true
  if (setTabBarVisible) {
    setTabBarVisible(false) // 隐藏底部导航
  }
}

const closeFullIntro = () => {
  showFullIntro.value = false
  if (setTabBarVisible) {
    setTabBarVisible(true) // 显示底部导航
  }
}

const selectCategory = (index: number) => {
  currentIndex.value = index
  // 切换分类时，重置介绍状态
  if (index === 0) {
    showIntro.value = true
  } else {
    showIntro.value = false
  }
}

// 触摸滑动逻辑
let touchStartX = 0
let touchEndX = 0

const handleTouchStart = (e: TouchEvent) => {
  touchStartX = e.touches[0].clientX
}

const handleTouchEnd = (e: TouchEvent) => {
  touchEndX = e.changedTouches[0].clientX
  handleSwipe()
}

const handleSwipe = () => {
  if (showFullIntro.value) return // 介绍界面禁止滑动切换

  const threshold = 50 // 滑动阈值
  if (touchEndX < touchStartX - threshold) {
    // 向左滑，下一页
    if (currentIndex.value < categories.length - 1) {
      selectCategory(currentIndex.value + 1)
    } else {
      selectCategory(0) // 循环
    }
  } else if (touchEndX > touchStartX + threshold) {
    // 向右滑，上一页
    if (currentIndex.value > 0) {
      selectCategory(currentIndex.value - 1)
    } else {
      selectCategory(categories.length - 1) // 循环
    }
  }
}

onMounted(() => {
  // 预加载所有分类的视觉图片，确保切换流畅
  const imageAssets = [
    vPanorama, vFestival, vSong, vEmbroidery, vFood, bgPreTrip
  ]
  imageAssets.forEach(src => {
    const img = new Image()
    img.src = src
  })

  // 显示TabBar
  if (setTabBarVisible) {
    setTabBarVisible(true)
  }

  // 检查路由参数，如果有category参数，则切换到对应分类
  if (route.query.category) {
    const category = route.query.category as string
    const categoryIndex = categories.findIndex(c => c.key === category)
    if (categoryIndex >= 0) {
      currentIndex.value = categoryIndex
      showIntro.value = false
    }
  }

  const container = document.getElementById('preTripPage')
  if (container) {
    container.addEventListener('touchstart', handleTouchStart as any, { passive: true })
    container.addEventListener('touchend', handleTouchEnd as any, { passive: true })
  }
})

onUnmounted(() => {
  const container = document.getElementById('preTripPage')
  if (container) {
    container.removeEventListener('touchstart', handleTouchStart as any)
    container.removeEventListener('touchend', handleTouchEnd as any)
  }
})
</script>

<style scoped>
.page {
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
}

.pre-trip-container {
  width: 100%;
  height: 100%;
  position: relative;
  background-color: var(--color-brown-light); /* 棕黄色背景 */
}

.background-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.background-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.bg-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(160, 82, 45, 0.05);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
}

.intro-btn-wrapper {
  position: absolute;
  top: 50px;
  right: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.intro-btn-bg {
  position: absolute;
  width: 35px;
  height: 35px;
  background: radial-gradient(circle, rgba(26, 58, 143, 0.7) 0%, rgba(26, 58, 143, 0) 100%);
  transform: rotate(45deg);
  z-index: 1;
  border-radius: 16px;
}

.intro-btn {
  position: relative;
  background-image: url('@image/pre-介绍装饰背景.png');
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
  color: #fff;
  padding: 0;
  border-radius: 4px;
  font-size: 11px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  transition: all 0.3s;
  z-index: 2;
  border: none;
}

.intro-btn:hover {
  opacity: 0.85;
}

.intro-btn:active {
  transform: scale(0.95);
  opacity: 0.9;
}
.main-content {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 5;
  padding-top: 20px; /* 减少顶部padding */
  padding-bottom: 80px; /* 避开底部导航 */
}

/* 中心视觉区 */
.central-visual {
  width: 100%;
  height: 50vh; /* 固定高度，防止切换时抖动/塌陷 */
  display: grid !important; 
  place-items: center;
  transition: all 0.5s ease;
  z-index: 10;
  position: relative;
  overflow: visible; 
  margin-top: -50px; /* 向上微调，给下方留更多空间 */
}

.visual-expanded {
  /* height: 60%; */
}

.main-visual-img {
  grid-area: 1 / 1; 
  width: auto;
  max-width: 100%;
  height: auto;
  max-height: 100%; /* 不超过容器高度 */
  object-fit: contain;
  filter: brightness(0.95);
  box-shadow: none;
  border: none;
  will-change: opacity, transform;
}

/* 优雅的切换动画 */
.elegant-fade-enter-active,
.elegant-fade-leave-active {
  transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}

.elegant-fade-enter-from {
  opacity: 0;
  transform: scale(1.05);
  filter: brightness(1.2) blur(10px);
}

.elegant-fade-leave-to {
  opacity: 0;
  transform: scale(0.95);
  filter: brightness(0.8) blur(5px);
}

.elegant-fade-enter-to,
.elegant-fade-leave-from {
  opacity: 1;
  transform: scale(1);
  filter: brightness(0.95) blur(0);
}

/* 介绍卡片 - 黔东南民族风格 */
.intro-card-wrapper {
  position: absolute;
  top: 35%;
  left: 50%;
  transform: translateX(-50%);
  width: 85%;
  max-width: 340px;
  z-index: 20;
}

/* 白色半透明掩膜 - 覆盖除卡片外的其他部分 */
.intro-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  z-index: 15;
  pointer-events: none;
}

.intro-card {
  background: linear-gradient(180deg, #1a365d 0%, #2c5282 100%);
  border-radius: 8px;
  border: none;
  padding: 0;
  color: #fff;
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
  position: relative;
  overflow: hidden;
}

/* 苗族银饰风格装饰边框 */
.intro-card::before {
  content: '';
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  bottom: 4px;
  border: 1px dashed rgba(212, 165, 116, 0.5);
  border-radius: 4px;
  pointer-events: none;
}

.intro-header {
  height: 44px;
  background: linear-gradient(135deg, var(--color-pink-primary) 0%, var(--color-pink-dark) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  border-bottom: 2px solid rgba(255, 255, 255, 0.3);
  padding: 0;
  margin-bottom: 0;
}

/* 菱形装饰容器 */
.diamond-decoration {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  gap: 6px;
}

.diamond-decoration.left {
  left: 60px;
}

.diamond-decoration.right {
  right: 60px;
}

.diamond {
  display: inline-block;
  color: rgba(255, 255, 255, 0.6);
  font-size: 8px;
  opacity: 0.7;
  transition: all 0.3s ease;
}

.diamond::before {
  content: '◆';
}

.diamond.small {
  font-size: 8px;
  opacity: 0.5;
}

.diamond.medium {
  font-size: 12px;
  opacity: 0.6;
}

.diamond.large {
  font-size: 16px;
  opacity: 0.7;
}

.intro-header h2 {
  font-size: 24px;
  margin: 0;
  font-weight: 700;
  letter-spacing: 3px;
  color: #fff;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  font-family: "SimHei", "黑体", "Microsoft YaHei", "微软雅黑", "PingFang SC", sans-serif;
}

.deco-diamond {
  color: #c9a575; 
  font-size: 14px;
  transform: rotate(45deg);
}

.close-btn {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #fff;
  font-size: 24px;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.3s;
}

.close-btn:hover {
  opacity: 0.8;
}

.intro-body {
  padding: 16px 20px;
  position: relative;
}

.intro-body p {
  font-size: 14px;
  line-height: 1.9;
  text-align: justify;
  margin-bottom: 16px;
  color: rgba(255, 255, 255, 0.95);
  text-indent: 2em;
  font-family: "Microsoft YaHei", "微软雅黑", "SimSun", "宋体", sans-serif;
}

.highlight {
  font-weight: bold;
  color: #ffca28; /* 金黄色高亮 */
}

.intro-sub-tag {
  display: inline-block;
  background: linear-gradient(135deg, rgba(212, 165, 116, 0.2) 0%, rgba(212, 165, 116, 0.1) 100%);
  padding: 8px 20px;
  border-radius: 4px;
  font-size: 13px;
  color: #d4a574;
  border: 1px solid rgba(212, 165, 116, 0.4);
  font-weight: 500;
  letter-spacing: 1px;
  position: relative;
}

/* 标签两侧装饰 */
.intro-sub-tag::before,
.intro-sub-tag::after {
  content: '❖';
  position: absolute;
  color: #d4a574;
  font-size: 10px;
  opacity: 0.6;
}

.intro-sub-tag::before {
  left: 6px;
}

.intro-sub-tag::after {
  right: 6px;
}

/* 底部导航 - 重新设计 */
.category-nav {
  position: absolute;
  bottom: 0; 
  width: 100%;
  padding: 0;
  /* 背景渐变，保证文字清晰 */
  background: linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 60%, transparent 100%);
  padding-bottom: 15px; /* 减少底部间距 */
  padding-top: 40px; /* 减少顶部间距 */
}

.nav-scroll-container {
  display: flex;
  justify-content: center; /* 居中排列 */
  gap: 12px; /* 缩小间距 */
  align-items: flex-start;
  padding: 0 10px;
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  position: relative;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}

/* 激活状态 */
.category-item.active {
  transform: translateY(-10px);
}

.cat-icon-wrapper {
  display: none; /* 隐藏旧图标容器 */
}

.cat-text-container {
  display: flex;
  flex-direction: column; /* 竖排文字 */
  align-items: center;
  justify-content: center;
  font-size: 14px;
  line-height: 1.3;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 1px 2px rgba(0,0,0,0.5);
  font-weight: 500;
  padding: 3px 5px; /* 内边距 */
  min-height: 75px; /* 缩小高度 */
  width: 28px; /* 缩小宽度 */
  position: relative;
}

/* 激活状态样式 - 图片背景 */
.category-item.active .cat-text-container {
  background-image: url('@image/pre-全景装饰背景.png');
  background-size: 100% 100%;
  background-position: center;
  background-repeat: no-repeat;
  color: #fff;
  font-weight: 600;
  box-shadow: 0 4px 10px rgba(26, 58, 143, 0.5);
}

/* 装饰线条 - 顶部和底部 */
.category-item.active .cat-text-container::before,
.category-item.active .cat-text-container::after {
  content: '';
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 6px;
  border: 1px solid rgba(255,255,255,0.3);
  border-left: none;
  border-right: none;
}

.category-item.active .cat-text-container::before {
  top: 6px;
  border-bottom: none;
  border-radius: 4px 4px 0 0;
}

.category-item.active .cat-text-container::after {
  bottom: 6px;
  border-top: none;
  border-radius: 0 0 4px 4px;
}

/* 底部指示点 */
.indicator-dot {
  width: 16px;
  height: 16px;
  background: rgba(255, 255, 255, 0.3); /* 半透明方形点 */
  margin-top: 12px;
  transition: all 0.3s;
  border-radius: 1px; /* 微圆角 */
}

/* 激活状态的指示点 - 变为菱形 */
.category-item.active .indicator-dot {
  width: 14px;
  height: 14px;
  background: #0d2a75; /* 深蓝色 */
  transform: rotate(45deg); /* 菱形 */
  margin-top: 8px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.3);
  border: 1px solid rgba(255,255,255,0.1);
}

/* 动画 */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translate(-50%, 40px);
}

/* 全屏介绍详情页样式 */
.full-intro-view {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2000; /* 高层级覆盖整个页面 */
  color: #fff;
  overflow: hidden; /* Disable scrolling on container */
  display: flex;
  flex-direction: column;
  background: #000;
}

.full-intro-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  z-index: -2;
}

.full-intro-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, rgba(10, 47, 111, 0.85) 0%, rgba(5, 26, 68, 0.85) 100%); /* 蓝色渐变遮罩，与推荐路线背景一致 */
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  z-index: -1;
}

.intro-navbar {
  position: relative; /* In flex flow */
  flex-shrink: 0;
  width: 100%;
  height: 48px;
  background-color: #cc296c;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

.intro-title {
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 1px;
  margin: 0;
}

.back-icon-btn {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #fff;
  font-size: 20px;
  cursor: pointer;
  padding: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.full-intro-content {
  padding: 20px 24px 40px; /* Reduced top padding */
  position: relative;
  flex: 1; /* Take remaining height */
  overflow-y: auto; /* Scrollable content */
  height: 100%; /* Ensure height fills flex item context */
}

.title-section {
  margin-bottom: 30px;
}

.title-section .tag {
  display: inline-block;
  background: #1a3a8f;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  margin-bottom: 12px;
  letter-spacing: 1px;
}

.title-section h2 {
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 16px;
  background: linear-gradient(to right, #fff, #a0aec0);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.divider {
  width: 60px;
  height: 4px;
  background: #1a3a8f;
  border-radius: 2px;
}

.desc-section p {
  font-size: 16px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 30px;
  text-align: justify;
}

.more-images {
  margin-top: 20px;
}

.detail-img {
  width: 100%;
  border-radius: 12px;
  box-shadow: 0 8px 16px rgba(0,0,0,0.3);
  margin-bottom: 16px;
}

/* 动画 */
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

/* Redesigned Full Intro Styles */
.full-intro-body-redesign {
  display: flex;
  flex-direction: column;
  gap: 30px;
  height: auto; /* Allow height to grow */
}

.intro-top-section {
  display: flex;
  flex-direction: column; /* Changed to column */
  gap: 20px;
  max-height: none; /* Removed height restriction */
}

.intro-desc-box {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  padding: 16px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  /* Removed overflow: hidden */
}
.intro-desc-box .section-title {
  display: flex;
  justify-content: center;
  margin-bottom: 16px;
}

/* ... existing code ... */

.intro-desc-box p {
  font-size: 14px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.85);
  margin-bottom: 10px;
  text-align: justify;
  /* Removed line clamp */
}

.intro-gallery-box {
  width: 100%; /* Full width */
  height: 220px; /* Fixed height for gallery container */
  background: rgba(0, 0, 0, 0.3);
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  display: flex;
  flex-direction: column;
}

.gallery-scroll {
  flex: 1;
  display: flex;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
  scroll-snap-type: x mandatory; /* Added */
  padding: 0; /* Changed from 10px */
  gap: 0; /* Changed from 10px for full width seamless switch */
}

.gallery-item {
  flex-shrink: 0;
  width: 100%; /* Changed from aspect-ratio height base */
  height: 100%;
  padding: 10px; /* Internal padding if desired, or remove for edge-to-edge */
  /* Keeping padding simulates gap while maintaining snap points */
  box-sizing: border-box; 
  scroll-snap-align: center; /* Added */
  /* border-radius: 8px; */ /* Moved to img? or keep on item */
}

.gallery-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px; /* Ensure image has radius */
  box-shadow: 0 4px 8px rgba(0,0,0,0.3);
}


.gallery-hint {
  position: absolute;
  bottom: 5px;
  right: 10px;
  background: rgba(0,0,0,0.5);
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 10px;
  color: #fff;
  pointer-events: none;
}

.detail-card {
  background: rgba(255, 255, 255, 0.4);
  border-radius: 8px;
  padding: 8px 10px; /* 稍微减小padding */
  color: #333;
  box-shadow: 0 4px 10px rgba(0,0,0,0.2);
  transition: transform 0.2s;
  aspect-ratio: 1; /* 正方形比例 */
  display: flex;
  flex-direction: column;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.detail-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url('/image/pre-节日具体节日后衬.png');
  background-size: cover;
  background-position: center;
  opacity: 0.08;
  z-index: 0;
}

.detail-card > * {
  position: relative;
  z-index: 1;
}


.card-header {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
  margin-top: -4px;
  position: relative;
}

.card-header h4 {
  font-size: 14px; /* 字体微调 */
  font-weight: 700;
  color: #c0392b;
  margin: 0;
  text-align: center;
}

.card-icon-img {
  width: 16px;
  height: 16px;
  object-fit: contain;
  margin-left: 8px;
}

.card-row {
  display: flex;
  font-size: 12px; /* 字体加大 */
  margin-bottom: 4px;
  line-height: 1.3;
}


.card-row .label {
  color: #111;
  width: 40px;
  flex-shrink: 0;
  font-weight: 600;
}

.card-row .value {
  color: #fff;
  font-weight: 500;
  word-break: break-all;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  padding: 10px 0;
}

/* Custom Song Layout Styles */
.song-intro-container {
  padding: 10px;
  color: #fff;
  font-family: "Songti SC", serif; /* Use a serif font for a more traditional look */
}

.song-header-section {
  border: 1px solid #fff;
  padding: 20px;
  margin-bottom: 20px;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  background: linear-gradient(rgba(26, 58, 143, 0.5), rgba(26, 58, 143, 0.5)), url('/image/pre-歌舞侗族大歌.jpg');
  background-size: cover;
  background-position: center 42%;
  position: relative;
}

.song-title-group .main-title {
  font-size: 28px;
  margin: 0 0 10px 0;
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: bold;
}

.song-title-group .sub-title {
  font-size: 14px;
  opacity: 0.8;
  margin: 0;
}

.title-icon-img {
  width: 30px;
  height: 30px;
  object-fit: contain;
}

.song-quote-box {
  border: 4px double #d45d5d; /* Reddish double border */
  padding: 20px;
  margin-bottom: 30px;
  background: linear-gradient(rgba(255, 255, 255, 0.75), rgba(255, 255, 255, 0.75)), url('/image/pre-歌舞侗族大歌2.jpg');
  background-size: cover;
  background-position: center;
  color: #333;
  position: relative;
  box-shadow: 0 4px 15px rgba(0,0,0,0.3);
}

/* Decorative corner simulation (simple version) */
.song-quote-box::before {
  content: '';
  position: absolute;
  top: 5px; left: 5px; right: 5px; bottom: 5px;
  border: 1px dashed #d45d5d;
  pointer-events: none;
}

.quote-content p {
  font-size: 15px;
  line-height: 1.8;
  text-align: justify;
  text-indent: 2em;
  font-weight: 500;
  margin: 0;
}

.song-timeline-section {
  padding-left: 10px;
}

.song-timeline-section .section-header {
  border-bottom: 1px solid rgba(255,255,255,0.3);
  margin-bottom: 20px;
  padding-bottom: 5px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.song-timeline-section h3 {
  font-size: 18px;
  margin: 0;
  border-bottom: 2px solid #d45d5d; /* Highlight underline */
  display: inline-block;
  padding-bottom: 5px;
  margin-bottom: -7px; /* Align with bottom border */
}

.timeline-header-image {
  width: 80px;
  height: 50px;
  object-fit: cover;
  border-radius: 4px;
}

.timeline-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  border-left: 1px solid rgba(255,255,255,0.2);
  margin-left: 6px;
  padding-left: 20px;
}

.timeline-item {
  position: relative;
}

.timeline-marker-img {
  position: absolute;
  left: -29px;
  top: -2px;
  width: 20px;
  height: 20px;
  object-fit: contain;
}

.timeline-content h4 {
  font-size: 16px;
  margin: 0 0 5px 0;
  color: #fff;
  font-weight: normal;
  letter-spacing: 1px;
}

.timeline-content p {
  font-size: 12px;
  color: rgba(255,255,255,0.7);
  margin: 0;
  background: linear-gradient(to right, rgba(255,255,255,0.3), rgba(255,255,255,0));
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  padding: 8px 12px;
  border-radius: 4px;
  line-height: 1.6;
}


</style>

<style scoped>
/* Custom Embroidery Layout Styles */
.embroidery-intro-container {
  padding: 10px;
  color: #fff;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: rgba(255,255,255,0);
  border-radius: 0;
}

.embroidery-top-section {
  display: flex;
  gap: 15px;
  margin-bottom: 25px;
}

.embroidery-general-intro {
  flex: 1;
  background: linear-gradient(rgba(26, 58, 143, 0.35), rgba(26, 58, 143, 0.35)), url('/image/pre-刺绣介绍衬底.jpg');
  background-size: cover;
  background-position: center;
  border-radius: 0;
  padding: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1;
}

.intro-box {
  width: 100%;
  height: 100%;
  border: 1px dashed rgba(255,255,255,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
}

.intro-text-content {
  text-align: center;
  max-height: 100%;
  overflow-y: auto;
  padding: 5px;
}

.intro-text-content h3 {
  font-size: 18px;
  margin-bottom: 10px;
}

.intro-text-content p {
  font-size: 12px;
  line-height: 1.5;
  text-align: left;
}

.embroidery-type-list {
  width: 160px; /* Fixed width for list */
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-left: 0px;
}

.type-item {
  background: rgba(255,255,255,0.2);
  border-radius: 0; 
  padding: 8px 4px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  backdrop-filter: blur(5px);
}

.type-icon {
  width: 28px;
  height: 28px;
  object-fit: contain;
  border-radius: 50%;
  display: block;
}

.type-name {
  font-size: 13px;
  font-weight: bold;
  color: rgb(255, 90, 145); /* Dark red text */
  flex: 1;
  margin-left: 5px;
  margin-right: 5px;
}

.view-more-btn {
  background: rgba(255, 192, 203, 0.5);
  border: 1px solid rgba(255, 182, 193, 0.7);
  font-size: 10px;
  padding: 0;
  width: 30px;
  height: 30px;
  border-radius: 4px;
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1.2;
}

.embroidery-grid-section {
  flex: 1;
  overflow-y: auto;
}

.embroidery-grid-section .section-title {
  margin-bottom: 5px;
}

.embroidery-grid-section h3 {
  font-size: 16px;
  margin: 0 0 5px 0;
  display: inline-block;
  border-bottom: 2px solid rgba(255,255,255,0.5);
  padding-bottom: 2px;
}

.embroidery-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  padding: 15px;
  padding-bottom: 20px;
  background: rgba(255,255,255,0.2);
  border-radius: 8px;
}

.grid-item {
  aspect-ratio: 1;
  background: #ddd;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
  cursor: pointer;
}

.grid-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
  filter: brightness(0.9);
  border: 2px solid rgba(255,255,255,0.8);
  border-radius: 4px;
  box-sizing: border-box;
}

.hover-mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 1s;
}

.grid-item:hover .hover-mask {
  opacity: 1;
}

.hover-mask span {
  color: #1a3a8f;
  font-size: 15px;
  font-weight: bold;
}

/* Detail Modal */
.embroidery-detail-modal {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.6);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal-content {
  background: linear-gradient(135deg, rgba(161, 49, 49, 1) 0%, rgb(92, 16, 46) 100%);
  width: 100%;
  max-width: 320px;
  border-radius: 0;
  overflow: hidden;
  color: #fff;
  box-shadow: 0 10px 30px rgba(0,0,0,0);
}

.modal-header {
  background: rgba(255,255,255,0.1);
  padding: 10px 15px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.modal-header h3 {
  margin: 0;
  font-size: 16px;
}

.close-modal-btn {
  background: rgba(255,255,255,0.2);
  border: none;
  color: #fff;
  width: 24px;
  height: 24px;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
}

.modal-body {
  padding: 15px;
}

.detail-visual {
  width: 100%;
  height: 200px;
  margin-bottom: 15px;
  background: transparent;
  border-radius: 4px;
  overflow: hidden;
}

.detail-visual img {
  width: 100%;
  height: 100%;
  object-fit: cover; /* Contain might be better for patterns */
  object-fit: contain; 
}

.detail-desc p {
  font-size: 12px;
  line-height: 1.6;
  margin: 0;
  text-align: justify;
}
</style>

<style scoped>
/* Custom Food Layout Styles */
.food-intro-container {
  padding: 0;
  color: #fff;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--color-pink-primary); 
  overflow-y: auto;
  border-radius: 0;
}

.food-intro-box {
  border: 2px solid #000;
  background: var(--color-pink-light);
  padding: 15px;
  margin-bottom: 20px;
  text-align: center;
  box-shadow: 0 4px 10px rgba(0,0,0,0.2);
}

.food-intro-box h3 {
  font-size: 18px;
  margin-bottom: 10px;
  color: #fff;
}

.food-intro-box p {
  font-size: 13px;
  line-height: 1.6;
}

.food-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.food-item {
  display: flex;
  background: rgba(255,255,255,0.4); /* Semi-transparent white */
  padding: 10px;
  border-radius: 0;
  position: relative;
  gap: 10px;
  align-items: center;
}

/* Reverse layout for alternating items */
.food-item.reverse {
  flex-direction: row-reverse;
  text-align: left; /* Keep text left aligned even if reversed? Design suggests alternating image position */
}
/* Actually, keep text alignment natural but swap DOM order */

.food-text {
  flex: 1;
}

.food-text h4 {
  font-size: 16px;
  color: #333; /* Dark text on light bg */
  margin: 0 0 5px 0;
  border-bottom: 1px solid rgba(0,0,0,0.1);
  padding-bottom: 2px;
  display: inline-block;
}

.food-text p {
  font-size: 11px;
  color: #eee; /* Actually background is light, so text should be dark */
  color: #333;
  line-height: 1.4;
  margin: 0;
  text-align: justify;
}

/* Override text color for better contrast on the light pinkish background */
.food-item .food-text h4 {
  color: #000;
}
.food-item .food-text p {
  color: #222;
  font-weight: 500;
}


.food-img {
  width: 100px;
  height: 100px;
  flex-shrink: 0;
}

.food-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 0;
  border: 1px solid #fff;
}

.food-bottom-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: repeating-linear-gradient(
    45deg,
    #1a237e,
    #1a237e 5px,
    #b71c1c 5px,
    #b71c1c 10px
  ); /* Simulation of the decorative bar */
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}

/* 查看详情按钮 */
.main-visual-container {
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.view-image-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(26, 58, 143, 0.8);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  border: 4px solid rgba(255, 255, 255, 0.22);
  color: #fff;
  padding: 0;
  border-radius: 4px;
  font-size: 10px;
  line-height: 1.2;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  transition: all 0.3s;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
  z-index: 15;
}

.view-image-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: translateY(-2px);
}

.view-image-btn:active {
  transform: scale(0.95);
}

/* 图片查看器样式 */
.image-viewer-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(128, 128, 128, 0.85);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  z-index: 3000;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.viewer-content {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.viewer-img-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
}

.viewer-img-wrapper:active {
  cursor: grabbing;
}

.viewer-img {
  max-width: 95%;
  max-height: 95%;
  object-fit: contain;
  user-select: none;
  -webkit-user-drag: none;
}

.viewer-close-btn {
  position: absolute;
  top: 30px;
  right: 30px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #fff;
  font-size: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 3010;
  transition: all 0.3s;
}

.viewer-close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.viewer-hint {
  position: absolute;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.5);
  color: rgba(255, 255, 255, 0.7);
  padding: 6px 15px;
  border-radius: 20px;
  font-size: 12px;
  pointer-events: none;
}
</style>
