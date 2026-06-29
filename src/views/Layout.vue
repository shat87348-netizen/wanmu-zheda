<template>
  <div id="components-layout-demo-basic">
    <div class="rollback" v-show="isTaskPage">
      <a-button type="default" size="large" ghost icon="rollback" style="border: none" @click="goBack"> 返回 </a-button>
    </div>
    <a-layout>
      <a-layout-header><Header /></a-layout-header>
      <!-- 内容区域 -->
      <a-layout-content class="lay-content">
        <router-view />
      </a-layout-content>
    </a-layout>
  </div>
</template>

<script>
// import StepMenu from "@/components/StepMenu";
import { Layout } from "ant-design-vue";
import Header from "./components/Header";
export default {
  name: "Layout-body",
  components: {
    // StepMenu,
    ALayout: Layout,
    ALayoutContent: Layout.Content,
    Header,
  },
  data() {
    return {
      // 菜单一的步骤配置
      menu1Steps: [
        { key: "firepoint", name: "ZD检查识别", path: "/image/firepoint" },
        { key: "imgmatching", name: "图像匹配", path: "/image/imgmatching" },
        { key: "extrinfo", name: "HS信息提取", path: "/image/extrinfo" },
        {
          key: "comparedamage",
          name: "综合HS估计",
          path: "/image/comparedamage",
        },
      ],
    };
  },
  computed: {
    isTaskPage() {
      const currentPath = this.$route.path;
      let taskPages = [
        "/image/analysis/comparedamage",
        "/image/analysis/extrinfo",
        "/image/analysis/imgmatching",
        "/image/analysis/firepoint",
        "/image/analysis/demangeDetails",
        "/admin/tasktlp",
      ];
      return taskPages.some(path => currentPath.startsWith(path));
    },
    // 当前主菜单选中项（根据路由路径判断）
    currentMainMenu: {
      get() {
        const path = this.$route.path;
        if (path.startsWith("/image")) return ["menu1"];
        if (path.startsWith("/menu2")) return ["menu2"];
        if (path.startsWith("/menu3")) return ["menu3"];
        return [];
      },
      set() {},
    },
    // 是否显示子菜单（菜单一相关路由）
    isMenu1() {
      return this.$route.path.startsWith("/image");
    },
    // 当前子菜单选中项
    currentSubMenu: {
      get() {
        if (!this.isMenu1) return [];
        const path = this.$route.path;
        if (path.includes("/firepoint")) return ["firepoint"];
        if (path.includes("/imgmatching")) return ["imgmatching"];
        if (path.includes("/extrinfo")) return ["extrinfo"];
        return [];
      },
      set() {},
    },
  },
  methods: {
    itemClick({ key }) {
      switch (key) {
        case "menu1":
          this.$router.push("/menu1/explosion");
          break;
        case "menu2":
          this.$router.push("/menu2");
          break;
        case "menu3":
          this.$router.push("/menu3");
          break;
      }
    },
    goBack() {
      this.$router.back();
    },
  },
};
</script>

<style lang="less" scoped>
#components-layout-demo-basic {
  text-align: center;
  .rollback {
    background: rgba(26, 165, 196, 0.85);
    position: absolute;
    left: 40px;
    top: 60px;
    z-index: 999;
    border-radius: 2px;
  }
}
#components-layout-demo-basic .ant-layout-header,
#components-layout-demo-basic .ant-layout-footer {
  background: #0c1a28;
  color: rgba(255, 255, 255, 0.85);
  border-bottom: 2px solid rgba(120, 180, 220, 0.18);
}
#components-layout-demo-basic .ant-layout-footer {
  line-height: 1.5;
}
#components-layout-demo-basic .ant-layout-content {
  background: #0a1622;
  color: rgba(255, 255, 255, 0.85);
}
#components-layout-demo-basic > .ant-layout {
  margin-bottom: 48px;
}
#components-layout-demo-basic > .ant-layout:last-child {
  margin: 0;
}
.lay-content {
  padding-left: 24px;
  padding-right: 24px;
}
</style>
