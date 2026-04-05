<template>
  <!-- 搜索页面容器 -->
  <div class="search">
    <div class="card">
      <h2>搜索天气</h2>
      <p>你可以在首页进行天气搜索</p>
      <!-- 返回首页按钮 -->
      <button @click="goHome">返回首页</button>
    </div>
  </div>
</template>

<script setup>
// 引入 vue-router 的路由实例
import { useRouter } from 'vue-router'

// 创建路由实例
const router = useRouter()

/**
 * 返回首页
 */
const goHome = () => {
  // 跳转到根路径
  router.push('/')
}
</script>

<style scoped>
/* 搜索页面容器：垂直水平居中 */
.search {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
}

/* 卡片样式 */
.card {
  background: white;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

/* 标题样式 */
.card h2 {
  color: #333;
  margin-bottom: 16px;
}

/* 描述文字样式 */
.card p {
  color: #666;
  margin-bottom: 24px;
}

/* 按钮样式 */
.card button {
  padding: 12px 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
}
</style>
