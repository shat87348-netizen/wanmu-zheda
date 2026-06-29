<template>
  <div class="mission-dashboard">
    <!-- 左侧面板 (3/10 宽度) -->
    <div class="left-panel hud-panel" v-show="!isHistoryMode">
      <div class="panel-header">
        <div class="view-switch">
          <a-tag @click="activeStatus = 10" style="cursor: pointer" :color="activeStatus === 10 ? '#597ef7' : ''">
            全部({{ taskStatusCounts[10] || 0 }})
          </a-tag>
          <a-tag @click="activeStatus = 0" style="cursor: pointer" :color="activeStatus === 0 ? '#1aa5c4' : ''">
            待启动({{ taskStatusCounts[0] || 0 }})
          </a-tag>
          <a-tag @click="activeStatus = 1" style="cursor: pointer" :color="activeStatus === 1 ? '#ecbe84' : ''">
            进行中({{ taskStatusCounts[1] || 0 }})
          </a-tag>
          <a-tag @click="activeStatus = 9" style="cursor: pointer" :color="activeStatus === 9 ? '#45ad8d' : ''">
            已完成({{ taskStatusCounts[9] || 0 }})
          </a-tag>
          <a-button
            type="danger"
            @click="editTask"
            icon="edit"
            size="small"
            :disabled="activeStatus !== 0 || !selectedTask || selectedTask.status !== 0"
            >编辑任务</a-button
          >
          <a-button type="primary" @click="toCreateTask" icon="plus" size="small">添加任务</a-button>
        </div>
      </div>

      <div class="card-list-container">
        <!-- 任务列表模式 -->
        <div v-if="!showTemplateMode" class="mission-list">
          <a-spin :spinning="false">
            <div v-if="taskList.length === 0" class="empty-state">
              <a-empty />
            </div>
            <div v-else class="cards-grid">
              <div
                :class="['mission-card', { 'card-selected': selectedTaskId === task.id }]"
                v-for="task in taskList"
                :key="task.id"
                @click="selectTask(task.id)"
              >
                <div class="card-icon" :style="{ background: getIconBgColor(task.templateId) }">
                  <a-icon :type="getTemplateIcon(task.templateId)" style="font-size: 28px; color: #fff" />
                </div>
                <div class="card-content">
                  <div class="card-title">
                    <span>{{ task.name }}</span>
                    <!-- <a-tag
                      :color="task.status === 1 ? '#ecbe84' : task.status === 9 ? '#45ad8d' : '#1aa5c4'"
                      size="small"
                    > -->
                    <a-tag size="small">
                      {{ task.status === 1 ? "运行中" : task.status === 9 ? "已完成" : "待启动" }}
                    </a-tag>
                  </div>
                  <div class="card-desc">{{ task.remark || "暂无描述" }}</div>
                  <div class="card-meta">
                    <span><a-icon type="tag" /> {{ task.category === 1 ? "实装" : "仿真" }}</span>
                    <span><a-icon type="deployment-unit" /> 设备: {{ task.deviceIds.length }}台</span>
                  </div>
                </div>
              </div>
            </div>
          </a-spin>
        </div>
      </div>
    </div>

    <!-- 右侧面板 (7/10 宽度) -->
    <div class="right-panel hud-panel">
      <div class="device-header">
        <span class="section-title"><a-icon type="cloud-server" /> 设备列表</span>
        <div class="action-buttons" v-show="activeStatus === 0">
          <a-button type="primary" @click="startCurrentMission" icon="play-circle" :disabled="!canStartMission"
            >开启任务</a-button
          >
        </div>
      </div>
      <div class="device-grid">
        <div
          :class="['device-card', { 'device-selected': selectedDeviceIds.includes(device.id) }]"
          v-for="device in deviceList"
          :key="device.id"
          @click="handleDeviceClick($event, device.id)"
        >
          <div class="device-icon">
            <!-- <a-icon :type="device.type === 'uav' ? 'rocket' : 'satellite'" style="font-size: 24px" /> -->
            <img :src="device.category === 0 ? u32 : u89" :alt="device.name" class="img-can" />
          </div>
          <floating-popover trigger="hover" :offsetX="15" :offsetY="15">
            <template #title>
              <div class="custom-popover-title">
                <a-icon type="dashboard" />
                <span>{{ device.name + "当前状态" }}</span>
              </div>
            </template>
            <device-dashboard v-if="device.statusInfo" :deviceInfo="device.statusInfo" />
            <template #trigger>
              <div class="device-info">
                <div class="device-name">{{ device.name }}</div>
                <div class="device-type">{{ device.typeName }}</div>
                <a-badge
                  :status="device.status !== -1 ? 'success' : 'error'"
                  :text="device.status !== -1 ? '在线' : '离线'"
                />
              </div>
            </template>
          </floating-popover>
        </div>
      </div>
      <!-- 任务处理流程展示区 -->
      <div class="process-flow" v-show="deviceList.length > 0">
        <div class="flow-title">
          <!-- <a-icon type="apartment" />  -->
          任务处理流程 ({{ currentProcessSteps.length }}阶段)
          <!-- <a-tag v-if="selectedTaskId" :color="processFlowColor">{{ currentProcessName }}</a-tag> -->
        </div>
        <div class="steps-container">
          <div
            v-for="(step, idx) in currentProcessSteps"
            :key="idx"
            :class="[
              'step-item',
              { 'step-active': idx < activeStepIndex },
              { 'step-current': idx === activeStepIndex && isTaskRunning },
            ]"
            @click="toDetailPage(step.key)"
          >
            <div class="step-indicator">{{ idx + 1 }}</div>
            <div class="step-name">{{ step.name }}</div>
            <div class="step-status-icon">
              <a-icon v-if="idx < activeStepIndex" type="check-circle" theme="filled" style="color: #45ad8d" />
              <a-icon v-else-if="idx === activeStepIndex && isTaskRunning" type="loading" style="color: #1aa5c4" />
            </div>
          </div>
        </div>
        <div class="flow-extra" v-if="isTaskRunning">
          <a-progress :percent="stepProgressPercent" size="small" :showInfo="false" strokeColor="#1aa5c4" />
          <span>流程执行中...</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import FloatingPopover from "@/components/FloatingPopover";
import DeviceDashboard from "../components/DeviceDashboard";
import { list as taskList, start, selectSubTask, deviceRunningStatusByTaskId, statistics } from "@/api/task";
import { mapActions } from "vuex";
import u32 from "@/assets/u32.png";

function normalizeTaskStatistics(raw) {
  if (!raw) return {};
  const { waitingCount, runningCount, completedCount, totalCount } = raw;
  return {
    0: waitingCount || 0,
    1: runningCount || 0,
    9: completedCount || 0,
    10: totalCount || 0,
  };
}
import u89 from "@/assets/u89.png";
import { nodeKeys, pipelineMap, imageRoutePages } from "@/utils/task/pipeline";

function getTemplateIcon(tplId) {
  const map = { tpl1: "thunderbolt", tpl2: "global", tpl3: "heart", tpl4: "cluster" };
  return map[tplId] || "rocket";
}

export default {
  name: "TaskList",
  components: {
    FloatingPopover,
    DeviceDashboard,
  },
  data() {
    return {
      u32,
      u89,
      showTemplateMode: false, // false:任务列表 true:模板列表
      selectedTaskId: null,
      selectedTemplateId: "tpl1", // 默认选中第一个模板
      taskList: [], // 任务数组
      // deviceList: mockDevices,
      selectedDeviceIds: [], // 右侧多选设备id
      // 流程模拟相关
      activeStepIndex: 0,
      isTaskRunning: false,
      runningTaskId: null,
      deviceRunStatusTimer: null,
      taskNo: null,
      selectedSubTask: {
        // 设备对应的子任务
        id: null,
        deviceId: null,
        taskId: null,
        status: 0,
        pipeline: [],
        pipelineNodeDone: [],
      },

      queryForm: {
        taskNo: null,
        pageSize: 10,
        status: [0],
      },
      activeStatus: 0,
      taskStatusCounts: {},
    };
  },
  computed: {
    isHistoryMode() {
      return this.$route.query.mode === "history";
    },
    selectedTask() {
      if (!this.selectedTaskId) return null;
      return this.taskList.find(t => t.id === this.selectedTaskId);
    },
    deviceList() {
      if (this.selectedTask) {
        return [...this.selectedTask.devices];
      }
      return [];
    },

    subTaskTuple() {
      return {
        taskId: this.selectedTaskId,
        deviceId: this.selectedDeviceIds[0],
      };
    },
    currentTaskName() {
      return this.selectedTask ? this.selectedTask.name : "无";
    },
    getSelectedTaskDevicesCount() {
      if (!this.selectedTask) return 0;
      return this.selectedTask.deviceIds.length;
    },
    currentProcessSteps() {
      if (!this.selectedSubTask.id) {
        //["ZD检测", "图像匹配", "HS信息提取", "综合HS估计"];
        return nodeKeys.map(s => ({ name: pipelineMap.get(s), key: s }));
      }
      const pipeline = this.selectedSubTask.pipeline;
      return pipeline.map(node => ({ name: pipelineMap.get(node), key: node }));
    },
    currentProcessName() {
      return "通用流程";
    },
    processFlowColor() {
      if (this.isTaskRunning) return "processing";
      if (this.selectedTask?.status === 0) return "green";
      return "default";
    },
    stepProgressPercent() {
      if (!this.currentProcessSteps.length) return 0;
      return (this.activeStepIndex / this.currentProcessSteps.length) * 100;
    },
    canStartMission() {
      if (!this.selectedTask) return false;
      return this.selectedTask.status === 0 && this.selectedTask.deviceIds.length > 0;
    },
  },
  watch: {
    subTaskTuple: {
      handler(newVal) {
        this.fetchSubtask(newVal);
      },
      immediate: true,
    },

    "$route.query.taskId": {
      handler(newVal) {
        this.taskNo = newVal;
      },
      immediate: true,
    },
    selectedTaskId(newId) {
      if (this.deviceRunStatusTimer) clearInterval(this.deviceRunStatusTimer);
      if (this.isTaskRunning && this.runningTaskId !== newId) {
        this.stopFlowSimulation();
      }
      this.isTaskRunning = false;
      this.runningTaskId = null;
      if (newId && this.selectedTask) {
        this.deviceRunStatusByTaskId();
        if (this.selectedTask.deviceIds && this.selectedTask.deviceIds.length > 0) {
          this.selectedDeviceIds = [this.selectedTask.deviceIds[0]];
        }
        if (this.selectedTask.status === 1) {
          this.activeStepIndex = this.currentProcessSteps.length;
          this.isTaskRunning = true;
          this.runningTaskId = this.selectedTask.id;
        } else {
          this.activeStepIndex = 0;
        }
      } else {
        this.selectedDeviceIds = [];
        this.activeStepIndex = 0;
      }
    },
    "$store.state.websocket.lastMessage": {
      handler(data) {
        if (data && data.type === "step_update") {
          // 执行组件内自定义逻辑
          const payload = JSON.parse(data.content);
          const { taskId, status, step } = payload;
          const { id, pipeline } = this.selectedSubTask;
          if (status === "completed" && taskId === id) {
            let index = pipeline.indexOf(step);
            this.activeStepIndex = index + 1;
          }
        }
      },
      deep: true,
    },

    activeStatus: {
      handler() {
        this.fetchTasks();
      },
      immediate: true,
    },
  },
  mounted() {
    const { taskId, activeStatus } = this.$route.query;
    if (taskId) {
      this.taskNo = taskId;
    }
    if (activeStatus) {
      this.activeStatus = parseInt(activeStatus);
    }
    this.fetchTaskStatusCounts();
  },
  beforeDestroy() {
    this.clearTimer();
  },
  methods: {
    ...mapActions("task", ["toggleTask", "toggleSubTask"]),

    clearTimer() {
      if (this.deviceRunStatusTimer) clearInterval(this.deviceRunStatusTimer);
      this.deviceRunStatusTimer = null;
    },

    async deviceRunStatusByTaskId() {
      const taskId = this.selectedTask?.id;
      if (!taskId) {
        this.clearTimer();
        return;
      }
      try {
        let res = await deviceRunningStatusByTaskId(taskId);
        if (res.code === 0) {
          if (res.data && this.taskList && this.taskList.length > 0) {
            let index = this.taskList.findIndex(t => t.id === this.selectedTaskId);
            let groupByDeviceId = array => {
              const map = {};
              array.forEach(item => {
                const key = item.id;
                if (!map[key]) map[key] = item;
              });
              return map;
            };
            const devicesInfoMap = groupByDeviceId(res.data);
            if (index !== -1) {
              let taskDevices = this.taskList[index]["devices"];
              // 添加设备信息
              const taskDevicesPlus = taskDevices.map(item => {
                const { status, statusInfo } = devicesInfoMap[item.id];
                return {
                  ...item,
                  status,
                  statusInfo,
                };
              });
              this.$set(this.taskList, index, {
                ...this.taskList[index],
                devices: taskDevicesPlus,
              });
            }
          }
        }
      } finally {
        // 组件未销毁且任务仍选中才继续轮询
        if (!this._isDestroyed && this.selectedTask?.id === taskId) {
          this.pollingTimer = setTimeout(this.deviceRunStatusByTaskId, 5000);
        }
      }
    },

    fetchSubtask(taskPair) {
      const { taskId, deviceId } = taskPair;
      if (taskId && deviceId) {
        selectSubTask(taskId, deviceId).then(res => {
          if (res.code === 0) {
            if (res.data) {
              const { id, deviceId, taskId, status, params, pipelineNodeDone } = res.data;
              Object.assign(this.selectedSubTask, {
                id,
                deviceId,
                taskId,
                status,
                pipelineNodeDone,
                pipeline: params.pipeline,
              });
              this.activeStepIndex = pipelineNodeDone.filter(Boolean).length;
            } else {
              Object.assign(this.selectedSubTask, {
                id: null,
                deviceId: null,
                taskId: null,
                status: 0,
                pipeline: [],
                pipelineNodeDone: [],
              });
              this.activeStepIndex = 0;
            }
          }
        });
      }
    },
    fetchTasks() {
      Object.assign(this.queryForm, { status: [this.activeStatus] });
      if (this.taskNo) {
        Object.assign(this.queryForm, { taskNo: this.taskNo });
      }
      taskList(this.queryForm).then(res => {
        if (res.code === 0) {
          this.taskList = res.data.list;
          if (this.taskList.length > 0) {
            this.selectedTaskId = this.taskList[0].id;
            this.toggleTask(this.taskList[0]);
          }
        }
      });
    },
    fetchTaskStatusCounts() {
      statistics().then(res => {
        if (res.code === 0) {
          this.taskStatusCounts = normalizeTaskStatistics(res.data);
        }
      });
    },
    toDetailPage(nodekey) {
      const { id: subtaskId } = this.selectedSubTask;
      this.toggleSubTask(this.selectedSubTask);
      if (!subtaskId) {
        return this.$message.warning("当前任务未开启，请检查配置并开启任务");
      }
      const page = imageRoutePages.get(nodekey);
      this.$router.push(`${page}?taskNo=${subtaskId}`).catch(() => {});
    },

    selectTask(taskId) {
      // if (this.isTaskRunning && this.runningTaskId === this.selectedTaskId) {
      //   this.$message.warning("当前任务正在执行中，请等待完成");
      //   return;
      // }
      this.selectedTaskId = taskId;
      this.toggleTask(this.selectedTask);
    },
    handleDeviceClick(event, deviceId) {
      this.selectedDeviceIds = [deviceId];
    },
    startCurrentMission() {
      if (!this.canStartMission) {
        if (!this.selectedTask) this.$message.error("请先选中任务");
        else if (this.selectedTask.deviceIds.length === 0) this.$message.error("任务未绑定任何设备，请先绑定设备");
        else if (this.selectedTask.status === 1) this.$message.warning("任务已在运行中");
        return;
      }
      const task = this.selectedTask;
      start(task.id).then(res => {
        if (res.code === 0) {
          task.status = 1;
          this.isTaskRunning = true;
          this.runningTaskId = task.id;
          this.activeStepIndex = 0;
          this.$message.success(`任务“${task.name}” 已启动`);
        }
      });
      // task.status = "running";
      // this.isTaskRunning = true;
      // this.runningTaskId = task.id;
      // this.activeStepIndex = 0;
      // this.startFlowSimulation(task);
      // this.$message.success(`任务“${task.name}” 已启动，按模板流程执行...`);
    },
    stopFlowSimulation() {
      this.isTaskRunning = false;
      if (this.selectedTask && this.selectedTask.status === "running") {
        this.selectedTask.status = "pending";
      }
    },
    getTemplateIcon(templateId) {
      return getTemplateIcon(templateId);
    },
    getIconBgColor(templateId) {
      const colors = { tpl1: "#1aa5c4", tpl2: "#2f86c9", tpl3: "#3a63c4", tpl4: "#5b52b8" };
      return colors[templateId] || "#2c3e8f";
    },

    toCreateTask() {
      this.$router.push("/admin/tasktlp").catch(() => {});
    },

    editTask() {
      const { id } = this.selectedTask;
      this.$router.push(`/admin/tasktlp?taskId=${id}`).catch(() => {});
    },
  },
};
</script>

<style lang="less" scoped>
@bg-page: #0a1622;
@bg-card: #0f1f2e;
@bg-card-hover: #16283a;
@text-primary: rgba(255, 255, 255, 0.85);
@text-secondary: rgba(255, 255, 255, 0.55);
@border-color: rgba(120, 180, 220, 0.18);
@accent-color: #1aa5c4;
@accent-hover: #46c8de;

.mission-dashboard {
  display: flex;
  gap: 24px;
  min-height: calc(100vh - 48px);
  background-color: @bg-page;
  padding: 0;
  font-size: 12px;
  color: @text-primary;
  height: 100vh;
  overflow: hidden;
  // 左右通用卡片背景
  .left-panel,
  .right-panel {
    background-color: @bg-card;
    // border-radius: 4px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
    border: 1px solid @border-color;
    overflow: hidden;
  }

  .left-panel {
    flex: 3;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .panel-header {
      padding: 20px 20px 12px 20px;
      border-bottom: 1px solid @border-color;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      background: transparent;

      .view-switch {
        display: flex;
        // gap: 8px;
        justify-content: flex-end;
        width: 100%;
        .ant-btn {
          border-radius: 2px;
          font-weight: 500;
          // background: transparent;
          // border-color: @border-color;
          // color: @text-primary;

          // &:hover,
          // &:focus {
          //   border-color: @accent-color;
          //   color: @accent-color;
          // }
          // &.ant-btn-primary {
          //   background: @accent-color;
          //   border-color: @accent-color;
          //   color: #fff;
          //   &:hover {
          //     background: @accent-hover;
          //   }
          // }
        }
      }

      .action-buttons {
        display: flex;
        gap: 12px;

        .ant-btn {
          background: transparent;
          border-color: @border-color;
          color: @text-primary;
          &:hover {
            border-color: @accent-color;
            color: @accent-color;
          }
          &.ant-btn-primary {
            background: @accent-color;
            border-color: @accent-color;
            color: #fff;
          }
          &.ant-btn-danger-ghost {
            color: #ef443c;
            border-color: #ef443c;
            &:hover {
              background: rgba(255, 123, 114, 0.1);
            }
          }
        }
      }
    }

    .card-list-container {
      flex: 1;
      overflow-y: auto;
      padding: 16px 20px 24px;
      overflow-y: auto;
      overflow-x: hidden;
      .cards-grid {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .mission-card,
      .template-card {
        display: flex;
        align-items: center;
        background-color: @bg-card-hover; // 任务项背景色 rgb(34,41,49)
        border-radius: 4px;
        border: 1px solid @border-color;
        padding: 16px;
        transition: all 0.2s;
        cursor: pointer;

        &:hover {
          transform: translateY(-2px);
          border-color: @accent-color;
          background-color: lighten(@bg-card-hover, 3%);
        }

        &.card-selected,
        &.template-selected {
          background-color: darken(@accent-color, 15%);
          border-left: 4px solid @accent-color;
          border-color: @accent-color;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }

        .card-icon {
          width: 56px;
          height: 56px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 16px;
          flex-shrink: 0;
          background: rgba(255, 255, 255, 0.1);
        }

        .card-content {
          flex: 1;
          .card-title {
            font-size: 14px; // 标题 14px
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 6px;
            color: @text-primary;
          }
          .card-desc {
            font-size: 12px;
            color: @text-secondary;
            margin-bottom: 8px;
            line-height: 1.4;
            text-align: left;
          }
          .card-meta {
            display: flex;
            gap: 16px;
            font-size: 12px;
            color: @text-secondary;
            span {
              display: inline-flex;
              align-items: center;
              gap: 4px;
            }
          }
        }
      }

      .empty-state {
        text-align: center;
        padding: 60px 20px;
        color: @text-secondary;
        cursor: pointer;
      }

      .template-hint {
        background: rgba(255, 255, 255, 0.05);
        margin-top: 20px;
        padding: 10px;
        border-radius: 4px;
        font-size: 12px;
        color: @text-secondary;
        text-align: center;
      }
    }
  }

  .right-panel {
    flex: 7;
    padding: 20px 24px;
    display: flex;
    flex-direction: column;
    overflow-y: auto;

    .device-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 18px;

      .section-title {
        font-size: 14px;
        font-weight: 600;
        color: @text-primary;
      }
      .multi-hint {
        font-size: 12px;
        color: @text-secondary;
        background: rgba(255, 255, 255, 0.05);
        padding: 4px 10px;
        border-radius: 4px;
      }
    }

    .device-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
      max-height: 380px;
      overflow-y: auto;
      padding-right: 4px;

      .device-card {
        background-color: @bg-card; // 无人机项背景色 rgb(18,25,33)
        border: 1px solid @border-color;
        border-radius: 4px;
        padding: 14px 16px;
        display: flex;
        align-items: center;
        gap: 14px;
        transition: all 0.2s;
        cursor: pointer;

        &:hover {
          background-color: @bg-card-hover;
          border-color: @accent-color;
        }

        &.device-selected {
          background-color: @bg-card-hover;
          border: 2px solid @accent-color;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        }

        .device-icon {
          width: 80px;
          height: 80px;
          font-size: 28px;
          color: @text-primary;
          .img-can {
            width: 100%;
            height: 100%;
            object-fit: contain;
          }
        }
        .device-info {
          .device-name {
            font-weight: 600;
            font-size: 14px;
            margin-bottom: 4px;
          }
          .device-type {
            font-size: 12px;
            color: @text-secondary;
            margin-bottom: 6px;
          }
          .ant-badge {
            .ant-badge-status-text {
              color: @text-secondary;
              font-size: 12px;
            }
          }
        }
      }
    }

    .bind-area {
      background: rgba(255, 255, 255, 0.05);
      border-radius: 4px;
      padding: 16px;
      margin: 12px 0 20px;

      .current-task-info {
        margin-bottom: 12px;
        font-size: 12px;
        color: @text-secondary;
        strong {
          color: @text-primary;
          font-size: 13px;
        }
      }
      .ant-btn {
        border-radius: 2px;
        font-weight: 500;
        background: @accent-color;
        border-color: @accent-color;
        &:hover {
          background: @accent-hover;
        }
        &[disabled] {
          background: rgba(255, 255, 255, 0.2);
          border-color: transparent;
          color: rgba(255, 255, 255, 0.4);
        }
      }
      .bind-tip {
        font-size: 12px;
        margin-top: 8px;
        color: @accent-color;
        text-align: center;
      }
    }

    .process-flow {
      background: rgba(255, 255, 255, 0.03);
      border-radius: 4px;
      border: 1px solid @border-color;
      padding: 16px;
      margin-top: 8px;

      .flow-title {
        font-weight: 600;
        margin-bottom: 16px;
        display: flex;
        justify-content: center;
        align-items: center;
        font-size: 13px;
        color: @text-primary;
      }

      .steps-container {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        cursor: pointer;
        .step-item {
          flex: 1;
          text-align: center;
          padding: 8px 4px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 2px;
          transition: all 0.3s;

          .step-indicator {
            width: 28px;
            height: 28px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 2px;
            line-height: 28px;
            margin: 0 auto 6px;
            font-weight: bold;
            font-size: 12px;
            color: @text-primary;
          }
          .step-name {
            font-size: 11px;
            font-weight: 500;
            color: @text-secondary;
          }
          .step-status-icon {
            margin-top: 6px;
            font-size: 12px;
          }
          &.step-active {
            background: rgba(59, 130, 246, 0.2);
            .step-indicator {
              background: @accent-color;
              color: white;
            }
            .step-name {
              color: @accent-color;
            }
          }
          &.step-current {
            background: rgba(250, 173, 20, 0.2);
            border: 1px solid #ecbe84;
          }
        }
      }
      .flow-extra {
        margin-top: 14px;
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 12px;
        color: @text-secondary;
        .ant-progress-bg {
          background-color: @accent-color;
        }
      }
    }
  }
}

// modal 暗色主题已统一到 src/assets/styles/global.less

// 覆盖 antd 消息提示暗色 (全局可能会影响，但加深度)
/deep/ .ant-message-notice-content {
  background-color: @bg-card-hover;
  border: 1px solid @border-color;
  color: @text-primary;
  border-radius: 2px;
}

// 覆盖进度条等
/deep/ .ant-progress-inner {
  background-color: rgba(255, 255, 255, 0.1);
}

// 覆盖 tag
/deep/ .ant-tag {
  background: rgba(255, 255, 255, 0.1);
  border-color: @border-color;
  color: @text-primary;
  font-size: 12px;
}

// 覆盖 badge 文字
/deep/ .ant-badge-status-text {
  color: @text-secondary;
}

// 滚动条样式
// ::-webkit-scrollbar {
//   width: 6px;
//   height: 6px;
// }
// ::-webkit-scrollbar-track {
//   background: rgba(255, 255, 255, 0.05);
//   border-radius: 4px;
// }
// ::-webkit-scrollbar-thumb {
//   background: rgba(255, 255, 255, 0.2);
//   border-radius: 4px;
// }
// ::-webkit-scrollbar-thumb:hover {
//   background: rgba(255, 255, 255, 0.3);
// }

.card-list-container::-webkit-scrollbar,
.device-grid::-webkit-scrollbar,
.process-flow::-webkit-scrollbar {
  width: 3px; // 更细的滚动条
  height: 3px;
}

.card-list-container::-webkit-scrollbar-track,
.device-grid::-webkit-scrollbar-track,
.process-flow::-webkit-scrollbar-track {
  background: transparent; // 完全透明轨道，无存在感
  border-radius: 0;
}

.card-list-container::-webkit-scrollbar-thumb,
.device-grid::-webkit-scrollbar-thumb,
.process-flow::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.15); // 极淡的白色滑块
  border-radius: 0; // 方形更不显眼，或可设为 2px 圆角
}

.card-list-container::-webkit-scrollbar-thumb:hover,
.device-grid::-webkit-scrollbar-thumb:hover,
.process-flow::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.25); // 稍微可见，但仍不突出
}

// 隐藏滚动条两端的按钮
.card-list-container::-webkit-scrollbar-button,
.device-grid::-webkit-scrollbar-button,
.process-flow::-webkit-scrollbar-button {
  display: none;
}

// Firefox 兼容
.card-list-container,
.device-grid,
.process-flow {
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.15) transparent;
}
</style>
