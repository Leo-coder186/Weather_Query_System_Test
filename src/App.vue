<template>
  <div id="app">
    <header class="header">
      <h1>天气查询系统</h1>
    </header>
    <main class="main">
      <router-view />
    </main>
  </div>
</template>

<script setup>
</script>

<style scoped>
.header {
  text-align: center;
  padding: 30px 0;
  color: white;
}

.header h1 {
  font-size: 2.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}
</style>
