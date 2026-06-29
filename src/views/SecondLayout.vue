<template>
  <div class="components-layout-second-basic">
    <a-menu :selectedKeys="currentMainMenu" mode="horizontal" theme="dark" class="main-menu" @click="itemClick">
      <a-menu-item key="menu0"> <a-icon type="appstore" />任务列表 </a-menu-item>
      <!-- <a-menu-item key="menu1" :disabled="menu1Disabled"> <a-icon type="appstore" />任务发起 </a-menu-item> -->
      <a-menu-item key="menu2"> <a-icon type="appstore" />历史记录 </a-menu-item>
      <!-- <a-menu-item key="menu3">
        <a-icon type="line-chart" />任务统计
      </a-menu-item> -->
    </a-menu>
    <!-- <div class="switch-content" v-show="currentMainMenu[0] === 'menu1'">
      <img :src="modeImg" class="switch-icon" alt="仿真" />
    </div> -->
    <div class="componets-bady">
      <router-view />
    </div>
  </div>
</template>
<script>
import u57png from "@/assets/images/u57.png";
import u58png from "@/assets/images/u58.png";
export default {
  computed: {
    // 当前主菜单选中项（根据路由路径判断）
    currentMainMenu: {
      get() {
        const path = this.$route.path;
        if (path.startsWith("/admin/dashbord/tasklist")) return ["menu0"];
        if (path.startsWith("/admin/dashbord/task-begin")) return ["menu1"];
        if (path.startsWith("/admin/dashbord/history")) return ["menu2"];
        if (path.startsWith("/admin/dashbord/menu3")) return ["menu3"];
        return [];
      },
      set() {},
    },
    modeImg() {
      return this.$store.getters.mode === 0 ? u57png : u58png;
    },
    taskBeginEnable() {
      return this.$store.getters.mode === 1;
    },

    menu1Disabled() {
      const { taskId, deviceId } = this.$route.query;
      return !taskId || !deviceId;
    },
  },
  methods: {
    itemClick({ key }) {
      switch (key) {
        case "menu0":
          this.$router.push("/admin/dashbord/tasklist").catch(() => {});
          break;
        case "menu1":
          this.$router.push("/admin/dashbord/task-begin").catch(() => {});
          break;
        case "menu2":
          this.$router.push("/admin/dashbord/history").catch(() => {});
          break;
        case "menu3":
          this.$router.push("/admin/dashbord/menu3").catch(() => {});
          break;
      }
    },
  },
};
</script>
<style lang="less" scoped>
.components-layout-second-basic {
  padding-left: 24px;
  padding-right: 24px;
  position: relative;
  .main-menu {
    margin-top: 10px;
    text-align: left;
    background: none;
  }
  .switch-content {
    position: absolute;
    top: 0;
    right: 1%;
    height: 40px;
    width: 40px;
    .switch-icon {
      width: 100%;
      height: 100%;
    }
  }

  .componets-bady {
    background: rgb(25 32 42);
    border: 1px solid rgba(255, 255, 255, 0.15);
    margin-top: 10px;
  }
}
</style>
