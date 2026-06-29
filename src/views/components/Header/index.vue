<template>
  <div class="app-header-dark">
    <!-- 左侧：应用图标 + 系统名 -->
    <div class="header-left" @mouseenter="onMouseEnter" @mouseleave="onMouseLeave">
      <a-tooltip placement="topRight">
        <template slot="title"> 点击回到主页 </template>
        <a-icon :type="isTaskPage ? 'solution' : 'appstore'" class="left-icon" @click="rollback" />
      </a-tooltip>
      <span class="system-name">{{ title }}</span>
      <span v-show="isTaskPage && isButtonVisible" class="hover-container" @click="openModal">
        <a-icon type="form" class="left-icon" />
      </span>
    </div>

    <!-- 右侧：时间区域、设置菜单、用户菜单 -->
    <div class="header-right">
      <!-- 时间显示区域 -->
      <div class="time-area" @click="handleClick" :style="{ background: specialEdit ? '#0c4a5a' : '' }">
        <a-icon type="clock-circle" />
        <span class="time-text">系统时间：{{ currentTime }}</span>
      </div>
      <div class="switch-content" v-show="isTaskPage">
        <img :src="modeImg" class="switch-icon" alt="仿真" />
      </div>
      <!-- 设置图标 + 下拉菜单（点击触发） -->
      <a-dropdown :trigger="['click']" placement="bottomRight">
        <span class="action-icon"> <span class="action-text"> 设置</span><a-icon type="setting" /> </span>
        <a-menu slot="overlay" @click="handleSettingMenuClick" :selected-keys="settingSelectedKeys">
          <!-- <a-menu-item key="system">系统设置</a-menu-item> -->
          <!-- <a-menu-item key="task"> <a-icon type="file-sync" />任务模板 </a-menu-item> -->
          <a-menu-item key="device"> <a-icon type="database" />设备管理 </a-menu-item>
        </a-menu>
      </a-dropdown>

      <!-- 用户图标 + 下拉菜单（点击触发） -->
      <a-dropdown :trigger="['click']" placement="bottomRight">
        <span class="action-icon user-icon">
          <span class="action-text">
            {{ userName }}
          </span>
          <a-icon type="user" />
        </span>
        <a-menu slot="overlay" @click="handleUserMenuClick" :selected-keys="userSelectedKeys">
          <a-menu-item key="shortcut" v-if="$auth.hasRole('super_admin')">
            <a-icon type="user-add" />添加用户
          </a-menu-item>
          <a-menu-item key="preference"> <a-icon type="api" />修改密码 </a-menu-item>
          <a-menu-divider />
          <a-menu-item key="logout"> <a-icon type="logout" /> 退出登录</a-menu-item>
        </a-menu>
      </a-dropdown>
    </div>

    <a-modal title="修改任务ID" :visible="isModalVisible" @ok="handleModalOk" @cancel="handleModalCancel">
      <a-input v-model="taskName" placeholder="请输入新的任务ID" />
    </a-modal>

    <a-modal :footer="null" title="修改密码" v-model="pwdModalVisible">
      <reset-pwd @close="pwdModalVisible = false" />
    </a-modal>

    <a-modal :footer="null" title="添加用户" v-model="addUserModalVisible">
      <add-user @close="addUserModalVisible = false" />
    </a-modal>
  </div>
</template>

<script>
import u57png from "@/assets/images/u57.png";
import u58png from "@/assets/images/u58.png";
import { updateTask } from "@/api/task";
import addUser from "@/views/profile/addUser.vue";
import resetPwd from "@/views/profile/resetPwd.vue";
export default {
  name: "AppHeader",
  components: {
    addUser,
    resetPwd,
  },
  data() {
    return {
      currentTime: "", // 格式 YYYY-MM-DD HH:mm:ss
      timer: null,
      isButtonVisible: false, // 悬浮按钮显隐
      isModalVisible: false, // 模态框显隐
      clickCount: 0, // 当前连续点击次数
      clickTimer: null, // 计时器 ID
      timeWindow: 500, // 时间窗口（毫秒）
      taskName: "",
      pwdModalVisible: false,
      addUserModalVisible: false,
    };
  },
  computed: {
    modeImg() {
      return this.$store.getters.mode === 0 ? u57png : u58png;
    },
    userName() {
      return this.$store.getters.name;
    },
    task() {
      return this.$store.getters.task;
    },
    mode() {
      return this.$store.getters.mode;
    },
    settingSelectedKeys() {
      return [this.$store.getters.shortcutMenu];
    },
    userSelectedKeys() {
      return this.mode === 0 ? ["shortcut"] : ["preference"];
    },
    currentTaskName() {
      return this.task.name;
    },
    isTaskPage() {
      const currentPath = this.$route.path;
      let taskPages = [
        "/image/analysis/comparedamage",
        "/image/analysis/extrinfo",
        "/image/analysis/imgmatching",
        "/image/analysis/firepoint",
        "/image/analysis/demangeDetails",
      ];
      return taskPages.some(path => currentPath.startsWith(path));
    },

    title() {
      return this.isTaskPage ? this.currentTaskName : "交互软件";
    },
    specialEdit() {
      return this.$store.getters.specialEdit;
    },
  },
  mounted() {
    this.updateTime();
    this.timer = setInterval(this.updateTime, 1000);
  },
  beforeDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.clickTimer) {
      clearTimeout(this.clickTimer);
    }
  },
  methods: {
    swichMode() {
      this.$store.dispatch("task/toggleMode", this.mode === 1 ? 0 : 1);
    },
    rollback() {
      this.$router.push("/admin/dashbord/tasklist").catch(() => {});
    },
    onFiveClicks() {
      console.log("连续点击了 5 次！");
      this.$store.dispatch("task/togglespecialEdit");
    },

    reset() {
      this.clickCount = 0;
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
    },
    handleClick() {
      if (this.clickTimer) {
        clearTimeout(this.clickTimer);
      }

      // 增加点击计数
      this.clickCount++;

      // 如果达到 5 次，触发事件并重置
      if (this.clickCount === 5) {
        this.onFiveClicks();
        this.reset();
        return;
      }
      this.clickTimer = setTimeout(() => {
        this.reset();
      }, this.timeWindow);
    },

    openModal() {
      this.taskName = this.currentTaskName;
      this.isModalVisible = true;
    },
    handleModalOk() {
      updateTask({
        id: this.task.id,
        name: this.taskName,
      }).then(res => {
        if (res.code === 0) {
          this.$store.dispatch("task/toggleTaskName", this.taskName);
          this.isModalVisible = false;
        }
      });
    },
    handleModalCancel() {
      this.isModalVisible = false;
    },
    onMouseEnter() {
      this.isButtonVisible = true;
    },
    onMouseLeave() {
      this.isButtonVisible = false;
    },
    // 更新时间
    updateTime() {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const seconds = String(now.getSeconds()).padStart(2, "0");
      this.currentTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    },

    // 设置菜单点击处理
    handleSettingMenuClick({ key }) {
      switch (key) {
        case "task":
          this.$store.dispatch("task/toggleShortcutMenu", "task");
          this.$router.push("/admin/tasktlp").catch(() => {});
          break;
        case "device":
          this.$store.dispatch("task/toggleShortcutMenu", "device");
          this.$router.push("/admin/device").catch(() => {});
          break;
        default:
          break;
      }
    },

    // 用户菜单点击处理
    handleUserMenuClick({ key }) {
      switch (key) {
        case "preference":
          this.pwdModalVisible = true;
          break;
        case "shortcut":
          this.addUserModalVisible = true;
          break;
        case "logout":
          this.loginout();
          break;
        default:
          break;
      }
    },

    loginout() {
      this.$confirm({
        title: "提示",
        content: "确定注销并退出系统吗？",
        okText: "确认",
        cancelText: "取消",
        onOk: () => {
          this.$store.dispatch("LogOut").then(() => {
            this.$router.push({ path: "/login" }).catch(() => {});
          });
        },
        onCancel() {},
      });
    },
  },
};
</script>

<style lang="less" scoped>
.app-header-dark {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  // padding: 0 24px;
  background-color: #0c1a28; // 深海军蓝背景
  // border-bottom: 2px solid rgba(255, 255, 255, 0.15);
  color: rgba(255, 255, 255, 0.85);

  .header-left {
    display: flex;
    align-items: center;
    gap: 12px;

    .left-icon {
      font-size: 20px;
      color: rgba(255, 255, 255, 0.85);
      cursor: pointer;
      transition: color 0.3s;

      &:hover {
        color: #46c8de;
      }
    }

    .system-name {
      font-size: 16px;
      font-weight: 500;
      letter-spacing: 1px;
      color: rgba(255, 255, 255, 0.85);
    }

    .hover-container {
      width: 100px;
      border: 1px dashed rgba(255, 255, 255, 0.5);
    }
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 20px;

    .time-area {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: rgba(255, 255, 255, 0.65);
      background: rgba(255, 255, 255, 0.08);
      padding: 0 12px;
      height: 32px;
      border-radius: 4px;
      line-height: 1;
      cursor: pointer;
      .anticon-clock-circle {
        font-size: 14px;
        color: #46c8de;
      }

      .time-text {
        white-space: nowrap;
        letter-spacing: 0.5px;
        font-variant-numeric: tabular-nums;
        font-feature-settings: "tnum";
      }
    }

    .switch-content {
      width: 40px;
      .switch-icon {
        width: 100%;
        height: 100%;
      }
    }

    .action-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 52px;
      height: 32px;
      font-size: 18px;
      color: rgba(255, 255, 255, 0.85);
      cursor: pointer;
      border-radius: 4px;
      transition: all 0.3s;

      &:hover {
        background-color: rgba(255, 255, 255, 0.08);
        color: #46c8de;
      }

      .action-text {
        white-space: nowrap;
        letter-spacing: 0.5px;
        font-size: 14px;
        padding-right: 0.2em;
      }
    }
  }
}
</style>
