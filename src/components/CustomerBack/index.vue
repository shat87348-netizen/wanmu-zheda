<template>
  <div class="back-bean-icon" @click="goBack">
    <svg width="44" height="44" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M 52 52 
           C 44 56, 32 54, 24 46 
           C 16 38, 12 26, 12 16 
           C 12 12, 16 8, 20 8 
           C 24 8, 28 12, 30 18 
           C 32 24, 30 32, 26 36 
           C 24 38, 20 38, 18 36 
           C 16 34, 16 30, 18 26 
           C 20 22, 24 20, 28 22 
           C 32 24, 34 30, 32 36 
           C 30 42, 24 46, 18 46 
           C 12 46, 8 40, 8 34 
           C 8 28, 12 20, 18 16 
           C 24 12, 32 12, 40 18 
           C 48 24, 52 34, 50 44 
           C 48 52, 42 56, 36 56 
           C 32 56, 28 54, 26 50 
           L 52 52 Z"
        fill="currentColor"
      />
    </svg>
  </div>
</template>

<script>
export default {
  name: "AnSn",
  methods: {
    goBack() {
      // 自定义返回逻辑，例如路由后退
      this.$router.back();
      // 或者关闭标签页等
      // this.$tab.closePage();
    },
  },
};
</script>

<style scoped>
.back-bean-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: rgba(255, 255, 255, 0.85); /* 暗黑主题默认白色 */
  transition: all 0.2s ease;
}
.back-bean-icon:hover {
  color: #40a9ff; /* 悬停变为主题蓝色 */
  transform: scale(1.08);
}
</style>
