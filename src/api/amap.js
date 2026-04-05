// 引入 axios 用于发送 HTTP 请求
import axios from 'axios'

// 高德地图 API Key（使用可变变量）
let API_KEY = '2678b4bd6a58594d3179575810d84c8e'

// 创建 axios 实例，使用 Vite 代理避免跨域问题
const amapApi = axios.create({
  baseURL: '/api',
  timeout: 10000
})

/**
 * 通过 IP 地址查询所在城市
 * @param {string} ip - IP 地址（可选，不填则自动获取本地 IP）
 * @returns {Promise} 返回城市信息
 */
export const getIpLocation = async (ip = '') => {
  const params = {
    key: API_KEY
  }
  if (ip) {
    params.ip = ip
  }
  const response = await amapApi.get('/ip', { params })
  return response.data
}

/**
 * 通过城市名查询获取 adcode（行政区划编码）
 * @param {string} address - 城市名称
 * @returns {Promise} 返回地理编码信息
 */
export const getGeocode = async (address) => {
  const response = await amapApi.get('/geocode/geo', {
    params: {
      key: API_KEY,
      address: address
    }
  })
  return response.data
}

/**
 * 通过 adcode 查询城市天气
 * @param {string} city - 城市 adcode 编码
 * @param {string} extensions - 天气类型：base（实况）/ all（预报）
 * @returns {Promise} 返回天气信息
 */
export const getWeather = async (city, extensions = 'all') => {
  const response = await amapApi.get('/weather/weatherInfo', {
    params: {
      key: API_KEY,
      city: city,
      extensions: extensions
    }
  })
  return response.data
}

/**
 * 设置高德地图 API Key
 * @param {string} key - 用户的 API Key
 */
export const setApiKey = (key) => {
  API_KEY = key
}

// 导出默认对象，包含所有 API 方法
export default {
  getIpLocation,
  getGeocode,
  getWeather,
  setApiKey
}
