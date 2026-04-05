// 引入 pinia 的 defineStore 用于定义状态管理
import { defineStore } from 'pinia'
// 引入 vue 的响应式 ref 和 computed
import { ref, computed } from 'vue'

/**
 * 天气状态管理 Store
 * 使用 Pinia 的组合式 API 写法
 */
export const useWeatherStore = defineStore('weather', () => {
  // 当前城市名称
  const currentCity = ref('')
  // 城市行政区划编码（adcode）
  const adcode = ref('')
  // 实况天气数据
  const liveWeather = ref(null)
  // 预报天气数据
  const forecastWeather = ref(null)
  // 搜索历史记录
  const searchHistory = ref([])
  // 收藏城市列表
  const favoriteCities = ref([])
  // 高德地图 API Key
  // 强制使用默认值，确保不为空
  const apiKey = ref('2678b4bd6a58594d3179575810d84c8e')

  // 计算属性：判断是否已配置 API Key
  const hasApiKey = computed(() => apiKey.value.length > 0)

  /**
   * 设置高德地图 API Key
   * @param {string} key - 用户的 API Key
   */
  function setApiKey(key) {
    apiKey.value = key
    // 同时保存到本地存储
    localStorage.setItem('amap_api_key', key)
  }

  /**
   * 设置当前城市
   * @param {string} city - 城市名称
   */
  function setCurrentCity(city) {
    currentCity.value = city
  }

  /**
   * 设置城市 adcode
   * @param {string} code - 行政区划编码
   */
  function setAdcode(code) {
    adcode.value = code
  }

  /**
   * 设置实况天气数据
   * @param {object} weather - 天气数据对象
   */
  function setLiveWeather(weather) {
    liveWeather.value = weather
  }

  /**
   * 设置预报天气数据
   * @param {object} weather - 天气预报数据对象
   */
  function setForecastWeather(weather) {
    forecastWeather.value = weather
  }

  /**
   * 添加城市到搜索历史
   * @param {string} city - 城市名称
   * 如果城市已存在则移到最前面，最多保留 10 条记录
   */
  function addToHistory(city) {
    // 检查城市是否已存在
    const index = searchHistory.value.indexOf(city)
    if (index > -1) {
      // 已存在则删除原有位置
      searchHistory.value.splice(index, 1)
    }
    // 添加到最前面
    searchHistory.value.unshift(city)
    // 限制最多 10 条记录
    if (searchHistory.value.length > 10) {
      searchHistory.value.pop()
    }
    // 保存到本地存储
    localStorage.setItem('search_history', JSON.stringify(searchHistory.value))
  }

  /**
   * 从本地存储加载搜索历史
   */
  function loadHistory() {
    const saved = localStorage.getItem('search_history')
    if (saved) {
      searchHistory.value = JSON.parse(saved)
    }
  }

  /**
   * 清空搜索历史
   */
  function clearHistory() {
    searchHistory.value = []
    localStorage.removeItem('search_history')
  }

  /**
   * 添加城市到收藏
   * @param {string} city - 城市名称
   */
  function addToFavorite(city) {
    if (!favoriteCities.value.includes(city)) {
      favoriteCities.value.push(city)
      localStorage.setItem('favorite_cities', JSON.stringify(favoriteCities.value))
    }
  }

  /**
   * 从收藏中移除城市
   * @param {string} city - 城市名称
   */
  function removeFromFavorite(city) {
    const index = favoriteCities.value.indexOf(city)
    if (index > -1) {
      favoriteCities.value.splice(index, 1)
      localStorage.setItem('favorite_cities', JSON.stringify(favoriteCities.value))
    }
  }

  /**
   * 检查城市是否已收藏
   * @param {string} city - 城市名称
   * @returns {boolean}
   */
  function isFavorite(city) {
    return favoriteCities.value.includes(city)
  }

  /**
   * 加载收藏列表
   */
  function loadFavorites() {
    const saved = localStorage.getItem('favorite_cities')
    if (saved) {
      favoriteCities.value = JSON.parse(saved)
    }
  }

  // 返回所有状态和方法
  return {
    currentCity,
    adcode,
    liveWeather,
    forecastWeather,
    searchHistory,
    favoriteCities,
    apiKey,
    hasApiKey,
    setApiKey,
    setCurrentCity,
    setAdcode,
    setLiveWeather,
    setForecastWeather,
    addToHistory,
    loadHistory,
    clearHistory,
    addToFavorite,
    removeFromFavorite,
    isFavorite,
    loadFavorites
  }
})
