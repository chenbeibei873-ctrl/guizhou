// 贵州黔东南旅游路线数据

export interface RouteData {
  id: string
  name: string
  description: string
  emoji: string
  visual: string
  color: string
  spotIds: number[]  // 对应 spotsData 中的景点ID
}

// 三条预设路线
export const presetRoutes: RouteData[] = [
  {
    id: 'terraces',
    name: '梯田风情线',
    emoji: '🌄',
    visual: 'https://n.sinaimg.cn/news/1_img/upload/bc3aab81/211/w1363h2048/20250825/7c61-ee9757c73de11073675d19cc168abaeb.jpg',
    description: '体验苗乡梯田农耕文化，领略层层叠叠的田园风光',
    color: 'rgba(235, 203, 44, 1)',
    spotIds: [
      1016, // 加榜梯田
      1004, // 黄平旧州古城
      3001,
      6001, // 郎德上寨
      6000, // 西江千户苗寨
      1009, // 剑河温泉
      
    ]
  },
  {
    id: 'landscape',
    name: '人文山水线',
    emoji: '🏞️',
    visual: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    description: '游历古城古镇，感受山水人文交融之美',
    color: '#2196F3',
    spotIds: [
      1000, // 镇远古城旅游景区
      4000, // 青龙洞古建筑群
      6000, // 西江千户苗寨
      5001, // 黎平肇兴鼓楼群
      1007, // 锦屏隆里古城
      3004, // 隆里村
    ]
  },
  {
    id: 'ethnic',
    name: '苗侗风情线',
    emoji: '🛖',
    visual: '/image/during-推荐路线苗侗.jpg',
    description: '深入苗侗村寨，体验原生态民族文化',
    color: 'rgba(188, 30, 135, 1)',
    spotIds: [
      1010, // 西江千户苗寨景区
      6000, // 西江千户苗寨
      3001, // 岜沙村
      5000, // 从江增冲鼓楼
      3000, //增冲村
    ]
  }
]

// 打卡状态接口
export interface CheckInState {
  routeId: string
  checkedSpotIds: number[]
}

// 获取路线的总景点数
export const getRouteTotalSpots = (route: RouteData): number => {
  return route.spotIds.length
}

// 获取已打卡数量
export const getCheckedCount = (route: RouteData, checkedSpotIds: number[]): number => {
  return route.spotIds.filter(id => checkedSpotIds.includes(id)).length
}

// 检查景点是否在当前路线中
export const isSpotInRoute = (spotId: number, route: RouteData | null): boolean => {
  if (!route) return false
  return route.spotIds.includes(spotId)
}

// 检查景点是否已打卡
export const isSpotChecked = (spotId: number, checkedSpotIds: number[]): boolean => {
  return checkedSpotIds.includes(spotId)
}
