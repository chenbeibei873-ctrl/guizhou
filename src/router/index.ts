import { createRouter, createWebHistory } from 'vue-router'
import PreTripView from '../views/PreTripView.vue'
import DirectoryView from '../views/DirectoryView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/directory'
    },
    {
      path: '/directory',
      name: 'directory',
      component: DirectoryView
    },
    {
      path: '/pre-trip',
      name: 'pre-trip',
      component: PreTripView
    },
    {
      path: '/during-trip',
      name: 'during-trip',
      component: () => import('../views/DuringTripView.vue')
    },
    {
      path: '/post-trip',
      name: 'post-trip',
      component: () => import('../views/PostTripView.vue')
    }
  ]
})

export default router
