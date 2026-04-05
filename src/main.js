// 引入 Vue 的 createApp 用于创建应用实例
import { createApp } from 'vue'
// 引入 Pinia 的 createPinia 用于状态管理
import { createPinia } from 'pinia'
// 引入根组件 App.vue
import App from './App.vue'
// 引入路由配置文件
import router from './router'
// 引入全局样式文件
import './style.css'

// 创建 Vue 应用实例
const app = createApp(App)

// 注册 Pinia 状态管理插件
app.use(createPinia())
// 注册路由插件
app.use(router)

// 将应用挂载到 #app 元素上
app.mount('#app')
