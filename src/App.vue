<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script>
export default {
  name: "App",
  components: {},
  methods: {},
};
</script>

<style lang="less">
/* 全局 antd 暗色覆盖、数据表、HUD 面板等已集中到 src/assets/styles/global.less */
#app {
  /* font-family: Avenir, Helvetica, Arial, sans-serif; */
  font-family: Arial, "Microsoft YaHei", "微软雅黑", sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: rgba(255, 255, 255, 0.85);
  background-color: #0a1622;
  width: 100%;
  height: 100%;
}
</style>
