const { defineConfig } = require("@vue/cli-service");
module.exports = defineConfig({
  transpileDependencies: true,
  css: {
    loaderOptions: {
      less: {
        lessOptions: {
          // ===== 全局主题:海军蓝底 + 青色主色(对齐界面设计规范)=====
          // 这是 antd 组件主题的权威来源。项目自定义样式的设计令牌见
          // src/assets/styles/customer-theme.less(:root CSS 变量)。
          modifyVars: {
            // —— 主色 / 链接(青色)——
            "primary-color": "#1aa5c4",
            "link-color": "#46c8de",
            "border-radius-base": "2px",

            // —— 底色分层(海军蓝)——
            "body-background": "#0a1622",
            "component-background": "#0f1f2e", // 输入框/卡片/弹框/下拉等基底
            "background-color-base": "#16283a", // 悬浮/选中底
            "background-color-light": "#13202f", // 表头/选中项浅底
            "layout-header-background": "#0c1a28",
            "layout-body-background": "#0a1622",

            // —— 文本 ——
            "text-color": "rgba(255, 255, 255, 0.85)",
            "text-color-secondary": "rgba(255, 255, 255, 0.55)",
            "heading-color": "rgba(255, 255, 255, 0.92)",
            "disabled-color": "rgba(255, 255, 255, 0.30)",

            // —— 描边 ——
            "border-color-base": "rgba(120, 180, 220, 0.18)",
            "border-color-split": "rgba(120, 180, 220, 0.10)",

            // —— 输入 / 占位符 ——
            "input-placeholder-color": "rgba(255, 255, 255, 0.35)",

            // —— 表格 ——
            "table-header-bg": "#13243a",
            "table-row-hover-bg": "#16283a",
            "table-header-color": "rgba(255, 255, 255, 0.92)",

            // —— 菜单 / 列表项 hover/选中 ——
            "item-hover-bg": "rgba(26, 165, 196, 0.12)",
            "item-active-bg": "rgba(26, 165, 196, 0.18)",

            // —— 状态色(沿用设计规范)——
            "success-color": "#45ad8d",
            "warning-color": "#ecbe84",
            "error-color": "#ef443c",
          },
          javascriptEnabled: true, // 必须设置为 true
        },
      },
    },
  },
  devServer: {
    client: { overlay: false }, //彻底关闭 webpack-dev-server 的错误遮罩
    proxy: {
      "/dev-api": {
        // 匹配以 /dev-api 开头的请求
        target: "http://192.168.112.213:48080", // 后端服务地址
        ws: true, // 同时支持 WebSocketß
        changeOrigin: true, // 是否改变请求头中的 origin
        pathRewrite: {
          "^/dev-api": "", // 将 /dev-api 前缀去掉，如果后端接口不带 /dev-api
        },
      },
      "/admin-api": {
        // 匹配以 /dev-api 开头的请求
        target: "http://192.168.112.213:48080", // 后端服务地址
        ws: true, // 同时支持 WebSocketß
        changeOrigin: true, // 是否改变请求头中的 origin
        pathRewrite: {
          "^/admin-api": "/admin-api", // 将 /admin-api 前缀去掉，如果后端接口不带 /admin-api
        },
      },
    },
  },
});
