# 天气查询网站

基于 Vue 3 + Vite + Pinia 开发的气象查询应用，调用高德地图 API 获取天气数据。

## 技术栈

| 技术 | 说明 |
|------|------|
| Vue 3 | 前端框架 |
| Vite | 构建工具 |
| Pinia | 状态管理 |
| Vue Router | 路由管理 |
| Axios | 网络请求 |
| ECharts | 图表绘制 |
| LocalStorage | 本地存储 |

## 项目结构

```
traeweather/
├── src/
│   ├── api/
│   │   └── amap.js          # 高德地图 API 封装
│   ├── stores/
│   │   └── weather.js       # Pinia 状态管理
│   ├── router/
│   │   └── index.js         # 路由配置
│   ├── views/
│   │   ├── Home.vue         # 首页
│   │   └── Search.vue       # 搜索页
│   ├── App.vue              # 根组件
│   ├── main.js              # 入口文件
│   └── style.css            # 全局样式
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

## 功能特性

1. **城市搜索** - 输入城市名查询天气
2. **IP 定位** - 自动获取当前位置天气
3. **实况天气** - 显示当前温度、湿度、风向等
4. **天气预报** - 显示未来几天的天气情况
5. **温度趋势图** - 使用 ECharts 绘制温度变化曲线
6. **搜索历史** - 记录最近搜索的城市
7. **收藏城市** - 收藏常用城市，方便快速查看
8. **数据持久化** - API Key 和历史记录保存在本地

## API 接口

本项目调用高德地图 Web 服务 API：

1. **IP 定位** - `GET /v3/ip`
2. **地理编码** - `GET /v3/geocode/geo`
3. **天气查询** - `GET /v3/weather/weatherInfo`

## 使用说明

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

### 3. 配置 API Key

首次使用需要配置高德地图 API Key：

1. 访问 [高德开放平台](https://lbs.amap.com/) 注册账号
2. 创建应用并获取 Web 服务 API Key
3. 将 Key 添加到代码中（可选，默认已有测试 Key）

### 4. 构建生产版本

```bash
npm run build
```

## 页面预览

- **首页** - 搜索城市、查看天气、收藏城市
- **搜索历史** - 点击历史记录快速查看天气
- **我的收藏** - 管理收藏的城市

## 注意事项

- API Key 需要开通 Web 服务权限
- 部分城市可能无法查询到天气数据
- 建议使用 Chrome 或 Firefox 浏览器访问
