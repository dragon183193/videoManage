import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

const routes = [
  {
    path: '*',
    redirect: '/',
  },
  {
    path: '/',
    name: 'main',
    component: () => import('../pages/Home.vue')
  },
  {
    path: '/movieSearch',
    name: 'movieSearch',
    component: () => import('../pages/MovieSearch.vue')
  },
  {
    path: '/movieDetail',
    name: 'movieDetail',
    component: () => import('../pages/MovieDetail.vue')
  },
  {
    path: '/roleSearch',
    name: 'roleSearch',
    component: () => import('../pages/RoleSearch.vue')
  },
  {
    path: '/roleDetail',
    name: 'roleDetail',
    component: () => import('../pages/RoleDetail.vue')
  },
  {
    path: '/config',
    name: 'config',
    component: () => import('../pages/Config.vue')
  }
]

const router = new VueRouter({
  mode: 'hash',
  routes
})

export default router