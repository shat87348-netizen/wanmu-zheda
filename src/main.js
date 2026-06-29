// import "ant-design-vue/dist/antd.css"; // 引入样式
import "@/assets/styles/customer-theme.less";
import "ant-design-vue/dist/antd.less";
import "@/assets/styles/global.less"; // 全局 antd 暗色覆盖 / 数据表 / HUD 面板
import Vue from "vue";
import App from "./App.vue";
import "./permission"; // permission control
import plugins from "./plugins"; // plugins
import router from "./router";
import store from "./store";
import "./plugins/ant-design";

Vue.config.productionTip = false;
Vue.use(plugins);

// 启动 WebSocket
store.dispatch("websocket/initWebSocket");

new Vue({
  router,
  store,
  render: h => h(App),
}).$mount("#app");
