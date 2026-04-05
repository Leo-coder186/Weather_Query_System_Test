<template>
  <div class="home">
    <!-- API Key 输入区域：未配置 Key 时显示 -->
    <div class="api-key-section" v-if="!weatherStore.hasApiKey">
      <div class="card">
        <h2>请输入高德地图 API Key</h2>
        <input
          type="text"
          v-model="apiKeyInput"
          placeholder="请输入你的高德地图 API Key"
        />
        <button @click="saveApiKey">保存</button>
      </div>
    </div>

    <!-- 主界面：已配置 Key 后显示 -->
    <div v-else>
      <!-- 搜索栏 -->
      <div class="search-bar">
        <input
          type="text"
          v-model="searchCity"
          placeholder="输入城市名称搜索天气"
          @keyup.enter="searchWeather"
        />
        <button @click="searchWeather">搜索</button>
        <button @click="locateByIp">定位当前城市</button>
      </div>

      <!-- 搜索历史区域 -->
      <div class="history-section" v-if="weatherStore.searchHistory.length > 0">
        <h3>搜索历史</h3>
        <div class="history-list">
          <span
            v-for="city in weatherStore.searchHistory"
            :key="city"
            class="history-item"
            @click="searchWeatherByCity(city)"
          >
            {{ city }}
          </span>
          <button class="clear-btn" @click="weatherStore.clearHistory">清空</button>
        </div>
      </div>

      <!-- 收藏城市区域 -->
      <div class="history-section" v-if="weatherStore.favoriteCities.length > 0">
        <h3>我的收藏</h3>
        <div class="history-list">
          <span
            v-for="city in weatherStore.favoriteCities"
            :key="city"
            class="history-item favorite-item"
            @click="searchWeatherByCity(city)"
          >
            {{ city }}
            <span class="remove-favorite" @click.stop="removeFavorite(city)">×</span>
          </span>
        </div>
      </div>

      <!-- 加载中提示 -->
      <div v-if="loading" class="loading">加载中...</div>
      <!-- 错误提示 -->
      <div v-else-if="error" class="error">{{ error }}</div>

      <!-- 天气信息展示区域 -->
      <div v-if="weatherStore.liveWeather" class="weather-container">
        <!-- 实况天气卡片 -->
        <div class="current-weather card">
          <h2>
            {{ weatherStore.currentCity }} - 实况天气
            <button 
              class="favorite-btn" 
              @click="toggleFavorite"
              :class="{ active: isCurrentFavorite }"
            >
              {{ isCurrentFavorite ? '★ 已收藏' : '☆ 收藏' }}
            </button>
          </h2>
          <div class="weather-info">
            <div class="temperature">{{ weatherStore.liveWeather.temperature }}°C</div>
            <div class="weather-text">{{ weatherStore.liveWeather.weather }}</div>
            <div class="details">
              <p>风向: {{ weatherStore.liveWeather.windDirection }}</p>
              <p>风力: {{ weatherStore.liveWeather.windPower }}级</p>
              <p>湿度: {{ weatherStore.liveWeather.humidity }}%</p>
              <p>发布时间: {{ weatherStore.liveWeather.reportTime }}</p>
            </div>
          </div>
        </div>

        <!-- 天气预报区域 -->
        <div v-if="weatherStore.forecastWeather" class="forecast-section card">
          <h2>未来天气预报</h2>
          <!-- ECharts 图表容器 -->
          <div ref="chartRef" class="chart"></div>
          <!-- 预报列表 -->
          <div class="forecast-list">
            <div v-for="(day, index) in weatherStore.forecastWeather.casts" :key="index" class="forecast-item">
              <div class="date">{{ day.date }}</div>
              <div class="week">{{ day.week }}</div>
              <div class="day-weather">白天: {{ day.dayweather }} {{ day.daytemp }}°C</div>
              <div class="night-weather">夜晚: {{ day.nightweather }} {{ day.nighttemp }}°C</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// 引入 Vue 响应式 API
import { ref, computed, onMounted, nextTick, watch } from 'vue'
// 引入天气状态管理 Store
import { useWeatherStore } from '../stores/weather'
// 引入高德地图 API 方法
import * as amapApi from '../api/amap'
// 引入 ECharts 图表库
import * as echarts from 'echarts'

// 创建天气 Store 实例
const weatherStore = useWeatherStore()

// ============ 响应式数据 ============
// API Key 输入框绑定值
const apiKeyInput = ref('')
// 城市搜索输入框绑定值
const searchCity = ref('')
// 加载状态
const loading = ref(false)
// 错误信息
const error = ref('')
// ECharts 图表 DOM 引用
const chartRef = ref(null)
// ECharts 实例
let chart = null

// ============ 计算属性 ============
// 判断当前城市是否已收藏
const isCurrentFavorite = computed(() => {
  return weatherStore.isFavorite(weatherStore.currentCity)
})

// ============ 方法 ============

/**
 * 切换收藏状态
 */
const toggleFavorite = () => {
  const city = weatherStore.currentCity
  if (weatherStore.isFavorite(city)) {
    weatherStore.removeFromFavorite(city)
  } else {
    weatherStore.addToFavorite(city)
  }
}

/**
 * 移除收藏城市
 * @param {string} city - 城市名称
 */
const removeFavorite = (city) => {
  weatherStore.removeFromFavorite(city)
}

/**
 * 保存用户输入的 API Key
 */
const saveApiKey = () => {
  if (apiKeyInput.value.trim()) {
    // 保存到 Store
    weatherStore.setApiKey(apiKeyInput.value.trim())
    // 同时更新 API 模块的 Key
    amapApi.setApiKey(apiKeyInput.value.trim())
  }
}

/**
 * 通过 IP 定位获取当前城市天气
 */
const locateByIp = async () => {
  loading.value = true
  error.value = ''
  try {
    // 调用 IP 定位 API
    const result = await amapApi.getIpLocation()
    // 判断返回状态
    if (result.status === '1' && result.city) {
      // 设置当前城市并获取天气
      weatherStore.setCurrentCity(result.city)
      await getWeatherByCity(result.city)
    } else {
      error.value = '获取位置失败'
    }
  } catch (err) {
    error.value = '请求失败: ' + err.message
  } finally {
    loading.value = false
  }
}

/**
 * 搜索天气（键盘回车或点击按钮触发）
 */
const searchWeather = async () => {
  console.log('searchWeather 被调用, searchCity:', searchCity.value)
  if (!searchCity.value.trim()) return
  await searchWeatherByCity(searchCity.value.trim())
}

/**
 * 根据城市名搜索天气
 * @param {string} city - 城市名称
 */
const searchWeatherByCity = async (city) => {
  console.log('searchWeatherByCity 被调用, city:', city)
  loading.value = true
  error.value = ''
  try {
    // 设置当前城市
    weatherStore.setCurrentCity(city)
    // 获取天气数据
    await getWeatherByCity(city)
    // 添加到搜索历史
    weatherStore.addToHistory(city)
  } catch (err) {
    error.value = '请求失败: ' + err.message
    console.error('请求错误:', err)
  } finally {
    loading.value = false
  }
}

/**
 * 根据城市名获取天气数据
 * 流程：城市名 -> geocode API -> adcode -> 天气 API
 * @param {string} city - 城市名称
 */
const getWeatherByCity = async (city) => {
  // 第一步：通过城市名获取 adcode
  const geoResult = await amapApi.getGeocode(city)
  console.log('地理编码结果:', geoResult)
  
  if (geoResult.status === '1' && geoResult.geocodes && geoResult.geocodes.length > 0) {
    // 获取到 adcode
    const adcode = geoResult.geocodes[0].adcode
    console.log('城市 adcode:', adcode)
    weatherStore.setAdcode(adcode)
    
    // 第二步：并发请求实况天气和预报天气
    const [liveResult, forecastResult] = await Promise.all([
      amapApi.getWeather(adcode, 'base'),  // 实况天气
      amapApi.getWeather(adcode, 'all')    // 预报天气
    ])
    
    console.log('实况天气:', liveResult)
    console.log('预报天气:', forecastResult)
    
    // 处理实况天气数据
    if (liveResult.status === '1' && liveResult.lives && liveResult.lives.length > 0) {
      weatherStore.setLiveWeather(liveResult.lives[0])
    } else {
      error.value = '实况天气获取失败: ' + (liveResult.info || '未知错误')
    }
    
    // 处理预报天气数据
    if (forecastResult.status === '1' && forecastResult.forecasts && forecastResult.forecasts.length > 0) {
      weatherStore.setForecastWeather(forecastResult.forecasts[0])
      // 等待 DOM 更新后渲染图表
      await nextTick()
      renderChart()
    } else {
      error.value = '预报天气获取失败: ' + (forecastResult.info || '未知错误')
    }
  } else {
    // 尝试去掉"市"字再搜索
    const cityWithoutSuffix = city.replace(/市$/, '')
    if (cityWithoutSuffix !== city) {
      console.log('尝试搜索:', cityWithoutSuffix)
      await getWeatherByCity(cityWithoutSuffix)
    } else {
      error.value = '未找到该城市: ' + (geoResult.info || '请检查城市名称是否正确')
    }
  }
}

/**
 * 使用 ECharts 渲染温度趋势图
 */
const renderChart = () => {
  // 检查必要数据是否存在
  if (!chartRef.value || !weatherStore.forecastWeather) return
  
  // 如果已存在图表实例，先销毁
  if (chart) {
    chart.dispose()
  }
  
  // 初始化 ECharts 实例
  chart = echarts.init(chartRef.value)
  
  // 准备图表数据
  const casts = weatherStore.forecastWeather.casts
  const dates = casts.map(c => c.date)       // 日期数组
  const dayTemps = casts.map(c => parseInt(c.daytemp))    // 白天温度
  const nightTemps = casts.map(c => parseInt(c.nighttemp)) // 夜晚温度
  
  // 配置图表选项
  const option = {
    title: {
      text: '温度趋势',
      left: 'center',
      textStyle: { color: '#333' }
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['白天温度', '夜晚温度'],
      bottom: 10
    },
    xAxis: {
      type: 'category',
      data: dates
    },
    yAxis: {
      type: 'value',
      name: '温度(°C)'
    },
    series: [
      {
        name: '白天温度',
        type: 'line',
        data: dayTemps,
        smooth: true,
        itemStyle: { color: '#ff7043' }
      },
      {
        name: '夜晚温度',
        type: 'line',
        data: nightTemps,
        smooth: true,
        itemStyle: { color: '#42a5f5' }
      }
    ]
  }
  
  // 应用配置
  chart.setOption(option)
}

// ============ 生命周期钩子 ============

/**
 * 监听 API Key 变化
 */
watch(() => weatherStore.apiKey, (newKey) => {
  if (newKey) {
    amapApi.setApiKey(newKey)
  }
})

/**
 * 组件挂载时的初始化
 */
onMounted(() => {
  // 加载搜索历史
  weatherStore.loadHistory()
  
  // 清理 localStorage 中无效的 Key
  const savedKey = localStorage.getItem('amap_api_key')
  const defaultKey = '2678b4bd6a58594d3179575810d84c8e'
  
  // 如果 localStorage 没有 Key 或 Key 为空，使用默认 Key 并保存
  if (!savedKey || savedKey === '') {
    localStorage.setItem('amap_api_key', defaultKey)
  }
  
  // 统一使用默认 Key
  apiKeyInput.value = defaultKey
  amapApi.setApiKey(defaultKey)
  weatherStore.setApiKey(defaultKey)
  
  console.log('API Key 已初始化:', defaultKey)
  
  // 加载收藏列表
  weatherStore.loadFavorites()
  
  // 监听窗口大小变化，自动调整图表尺寸
  window.addEventListener('resize', () => {
    if (chart) {
      chart.resize()
    }
  })
})
</script>

<style scoped>
/* 页面容器 */
.home {
  padding: 20px 0;
}

/* 卡片通用样式 */
.card {
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

/* API Key 输入区域 */
.api-key-section h2 {
  margin-bottom: 20px;
  color: #333;
}

.api-key-section input {
  width: 100%;
  max-width: 500px;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 16px;
  margin-bottom: 16px;
}

.api-key-section button {
  padding: 12px 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
}

/* 搜索栏 */
.search-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.search-bar input {
  flex: 1;
  min-width: 200px;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 16px;
}

.search-bar button {
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  transition: transform 0.2s;
}

.search-bar button:hover {
  transform: translateY(-2px);
}

/* 搜索历史区域 */
.history-section {
  margin-bottom: 20px;
}

.history-section h3 {
  color: white;
  margin-bottom: 12px;
}

.history-list {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
}

.history-item {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border-radius: 20px;
  cursor: pointer;
  transition: background 0.3s;
}

.history-item:hover {
  background: rgba(255, 255, 255, 0.4);
}

.clear-btn {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.3);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 20px;
  cursor: pointer;
}

/* 加载和错误提示 */
.loading, .error {
  text-align: center;
  padding: 40px;
  color: white;
  font-size: 18px;
}

.error {
  color: #ffcdd2;
}

/* 天气容器 */
.weather-container h2 {
  color: #333;
  margin-bottom: 20px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

/* 收藏按钮 */
.favorite-btn {
  padding: 6px 16px;
  background: #f0f0f0;
  color: #666;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.favorite-btn:hover {
  background: #e0e0e0;
}

.favorite-btn.active {
  background: #ffd700;
  color: #333;
}

/* 收藏城市项 */
.favorite-item {
  background: rgba(255, 215, 0, 0.3) !important;
}

.remove-favorite {
  margin-left: 8px;
  font-weight: bold;
}

.remove-favorite:hover {
  color: #ff4444;
}

.weather-info {
  text-align: center;
}

.temperature {
  font-size: 64px;
  font-weight: bold;
  color: #667eea;
  margin-bottom: 12px;
}

.weather-text {
  font-size: 24px;
  color: #666;
  margin-bottom: 20px;
}

.details p {
  color: #777;
  margin: 8px 0;
}

/* 预报区域 */
.forecast-section {
  margin-top: 20px;
}

.chart {
  width: 100%;
  height: 300px;
  margin-bottom: 24px;
}

.forecast-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.forecast-item {
  padding: 16px;
  background: #f5f5f5;
  border-radius: 8px;
  text-align: center;
}

.forecast-item .date {
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.forecast-item .week {
  color: #666;
  margin-bottom: 12px;
}

.forecast-item .day-weather,
.forecast-item .night-weather {
  color: #777;
  font-size: 14px;
  margin: 4px 0;
}
</style>
