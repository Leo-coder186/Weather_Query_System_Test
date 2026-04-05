// 引入 vue-router 的路由创建函数
import { createRouter, createWebHistory } from 'vue-router'
// 引入页面组件
import Home from '../views/Home.vue'
import Search from '../views/Search.vue'

/**
 * 创建路由实例
 * history: 使用 HTML5 History 模式（URL 不带 # 号）
 * routes: 路由配置数组
 */
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      // 根路径，首页
      path: '/',
      name: 'home',
      component: Home
    },
    {
      // 搜索页路径
      path: '/search',
      name: 'search',
      component: Search
    }
  ]
})

// 导出路由实例
export default router
