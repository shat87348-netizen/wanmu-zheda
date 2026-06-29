<template>
  <div class="mission-dashboard">
    <!-- 左侧面板 (3/10 宽度) -->
    <div class="left-panel hud-panel">
      <div class="panel-header">
        <div class="view-switch">
          <a-button :type="!showTemplateMode ? 'primary' : 'default'" @click="showTemplateMode = false">
            <a-icon type="unordered-list" /> 任务列表
          </a-button>
          <a-button :type="showTemplateMode ? 'primary' : 'default'" @click="showTemplateMode = true">
            <a-icon type="appstore" /> 任务模板库
          </a-button>
        </div>
        <div class="action-buttons">
          <a-button type="primary" ghost @click="openCreateModal" icon="plus-circle">新建任务</a-button>
          <a-button type="danger" ghost @click="startCurrentMission" icon="play-circle" :disabled="!canStartMission"
            >开启任务</a-button
          >
        </div>
      </div>

      <div class="card-list-container">
        <!-- 任务列表模式 -->
        <div v-if="!showTemplateMode" class="mission-list">
          <a-spin :spinning="false">
            <div v-if="taskList.length === 0" class="empty-state">
              <a-icon type="frown" style="font-size: 48px; color: #bfbfbf" />
              <p>暂无任务，点击「新建任务」开始</p>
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
                    <a-tag :color="task.status === 'running' ? 'green' : 'blue'" size="small">
                      {{ task.status === "running" ? "运行中" : "待启动" }}
                    </a-tag>
                  </div>
                  <div class="card-desc">{{ task.description || "暂无描述" }}</div>
                  <div class="card-meta">
                    <span><a-icon type="tag" /> {{ task.type === "real" ? "实装" : "仿真" }}</span>
                    <span><a-icon type="deployment-unit" /> 设备: {{ task.deviceIds.length }}台</span>
                  </div>
                </div>
              </div>
            </div>
          </a-spin>
        </div>

        <!-- 模板列表模式 (4个预设模板) -->
        <div v-else class="template-list">
          <div class="cards-grid">
            <div
              :class="['template-card', { 'template-selected': selectedTemplateId === template.id }]"
              v-for="template in templates"
              :key="template.id"
              @click="selectedTemplateId = template.id"
            >
              <div class="card-icon" :style="{ background: getIconBgColor(template.id) }">
                <a-icon :type="getTemplateIcon(template.id)" style="font-size: 28px; color: #fff" />
              </div>
              <div class="card-content">
                <div class="card-title">{{ template.name }}</div>
                <div class="card-desc">{{ template.description }}</div>
                <div class="card-meta">
                  <a-tag color="purple">{{ template.processDesc }}</a-tag>
                </div>
              </div>
            </div>
          </div>
          <div class="template-hint"><a-icon type="bulb" /> 点击模板选中，再点击「新建任务」将使用该模板的处理流程</div>
        </div>
      </div>
    </div>

    <!-- 右侧面板 (7/10 宽度) -->
    <div class="right-panel hud-panel">
      <div class="device-header">
        <span class="section-title"><a-icon type="cloud-server" /> 设备库 (无人机/仿真卫星)</span>
        <span class="multi-hint"><a-icon type="info-circle" /> Ctrl + 鼠标左键 多选设备</span>
      </div>
      <div class="device-grid">
        <div
          :class="['device-card', { 'device-selected': selectedDeviceIds.includes(device.id) }]"
          v-for="device in deviceList"
          :key="device.id"
          @click="handleDeviceClick($event, device.id)"
        >
          <div class="device-icon">
            <a-icon :type="device.type === 'uav' ? 'rocket' : 'satellite'" style="font-size: 24px" />
          </div>
          <div class="device-info">
            <div class="device-name">{{ device.name }}</div>
            <div class="device-type">{{ device.typeName }}</div>
            <a-badge
              :status="device.status === 'online' ? 'success' : 'error'"
              :text="device.status === 'online' ? '在线' : '离线'"
            />
          </div>
        </div>
      </div>

      <div class="bind-area">
        <div class="current-task-info">
          <span><a-icon type="pushpin" /> 当前选中任务: </span>
          <strong>{{ currentTaskName || "未选中任务" }}</strong>
        </div>
        <a-button
          type="primary"
          @click="bindDevicesToTask"
          :disabled="!selectedTaskId || selectedDeviceIds.length === 0"
          block
        >
          <a-icon type="link" /> 绑定所选设备到当前任务
        </a-button>
        <div class="bind-tip" v-if="selectedTaskId && getSelectedTaskDevicesCount">
          当前任务已绑定 {{ getSelectedTaskDevicesCount }} 台设备
        </div>
      </div>

      <!-- 任务处理流程展示区 -->
      <div class="process-flow">
        <div class="flow-title">
          <a-icon type="apartment" /> 任务处理流程 (四阶段)
          <a-tag v-if="selectedTaskId" :color="processFlowColor">{{ currentProcessName }}</a-tag>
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

    <!-- 创建任务对话框 -->
    <a-modal
      title="✈️ 创建新任务"
      :visible="createModalVisible"
      @ok="confirmCreateTask"
      @cancel="createModalVisible = false"
      okText="确认创建"
      cancelText="取消"
      width="520px"
    >
      <a-form :form="createForm" layout="vertical">
        <a-form-item label="任务名称" required>
          <a-input v-model="newTaskForm.name" placeholder="例如：长白山巡检任务" />
        </a-form-item>
        <a-form-item label="任务类型" required>
          <a-radio-group v-model="newTaskForm.type">
            <a-radio value="real">实装 (真实无人机)</a-radio>
            <a-radio value="sim">仿真 (仿真卫星/无人机)</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="任务描述">
          <a-textarea v-model="newTaskForm.description" :rows="3" placeholder="描述任务目标、区域等" />
        </a-form-item>
        <div class="modal-tip" style="color: rgba(255, 255, 255, 0.8); font-size: 12px">
          <a-icon type="info-circle" /> 当前选用模板: <strong>{{ selectedTemplateForCreate?.name || "未选择" }}</strong>
          (任务处理流程将基于此模板)
        </div>
      </a-form>
    </a-modal>
  </div>
</template>

<script>
// 模拟设备数据
const mockDevices = [
  { id: "dev1", name: "御风无人机-01", type: "uav", typeName: "无人机", status: "online" },
  { id: "dev2", name: "翼龙无人机-02", type: "uav", typeName: "无人机", status: "online" },
  { id: "dev3", name: "天巡仿真卫星-A", type: "sat", typeName: "仿真卫星", status: "online" },
  { id: "dev4", name: "遥感卫星-模拟器", type: "sat", typeName: "仿真卫星", status: "offline" },
  { id: "dev5", name: "蜂群无人机-03", type: "uav", typeName: "无人机", status: "online" },
];

// 预设4个任务模板
const templatesData = [
  {
    id: "tpl1",
    name: "⚡ 快速侦察模板",
    description: "高机动突防，实时回传",
    processDesc: "ZD检测·图像匹配",
    steps: ["ZD检测", "图像匹配"],
  },
  {
    id: "tpl2",
    name: "🌾 精细测绘模板",
    description: "三维建模，精准航线",
    processDesc: "ZD检测·图像匹配·HS信息提取.综合HS估计",
    steps: ["ZD检测", "图像匹配", "HS信息提取", "综合HS估计"],
  },
  {
    id: "tpl3",
    name: "🚨 应急搜救模板",
    description: "红外搜索，生命探测",
    processDesc: "ZD检测·图像匹配·HS信息提取",
    steps: ["区域扫描", "热源定位", "目标识别"],
  },
  {
    id: "tpl4",
    name: "🛰️ 仿真推演模板",
    description: "数字孪生，策略模拟",
    processDesc: "图像匹配·HS信息提取.综合HS估计",
    steps: ["图像匹配", "HS信息提取", "综合HS估计"],
  },
];

function getTemplateIcon(tplId) {
  const map = { tpl1: "thunderbolt", tpl2: "global", tpl3: "heart", tpl4: "cluster" };
  return map[tplId] || "rocket";
}

export default {
  name: "TaskList",
  data() {
    return {
      showTemplateMode: false, // false:任务列表 true:模板列表
      selectedTaskId: null,
      selectedTemplateId: "tpl1", // 默认选中第一个模板
      taskList: [], // 任务数组
      deviceList: mockDevices,
      selectedDeviceIds: [], // 右侧多选设备id
      createModalVisible: false,
      newTaskForm: {
        name: "",
        type: "real",
        description: "",
      },
      // 流程模拟相关
      activeStepIndex: 0,
      isTaskRunning: false,
      runningTaskId: null,
      stepTimer: null,
      createForm: this.$form.createForm(this, { name: "createForm" }), // antd 表单占位
    };
  },
  computed: {
    selectedTemplateForCreate() {
      return this.templates.find(t => t.id === this.selectedTemplateId) || this.templates[0];
    },
    templates() {
      return templatesData;
    },
    selectedTask() {
      if (!this.selectedTaskId) return null;
      return this.taskList.find(t => t.id === this.selectedTaskId);
    },
    currentTaskName() {
      return this.selectedTask ? this.selectedTask.name : "无";
    },
    getSelectedTaskDevicesCount() {
      if (!this.selectedTask) return 0;
      return this.selectedTask.deviceIds.length;
    },
    currentProcessSteps() {
      if (!this.selectedTask) {
        const defaultTpl = this.templates.find(t => t.id === this.selectedTemplateId) || this.templates[0];
        return defaultTpl.steps.map(s => ({ name: s }));
      }
      const template = this.templates.find(t => t.id === this.selectedTask.templateId) || this.templates[0];
      return template.steps.map(s => ({ name: s }));
    },
    currentProcessName() {
      if (!this.selectedTask) return "未选择任务";
      const tpl = this.templates.find(t => t.id === this.selectedTask.templateId);
      return tpl ? tpl.name.split(" ")[0] : "通用流程";
    },
    processFlowColor() {
      if (this.isTaskRunning) return "processing";
      if (this.selectedTask?.status === "running") return "green";
      return "default";
    },
    stepProgressPercent() {
      if (!this.currentProcessSteps.length) return 0;
      return (this.activeStepIndex / this.currentProcessSteps.length) * 100;
    },
    canStartMission() {
      if (!this.selectedTask) return false;
      return this.selectedTask.status !== "running" && this.selectedTask.deviceIds.length > 0;
    },
  },
  watch: {
    selectedTaskId(newId) {
      if (this.stepTimer) clearInterval(this.stepTimer);
      if (this.isTaskRunning && this.runningTaskId !== newId) {
        this.stopFlowSimulation();
      }
      this.isTaskRunning = false;
      this.runningTaskId = null;
      if (this.selectedTask) {
        this.selectedDeviceIds = [...this.selectedTask.deviceIds];
        if (this.selectedTask.status === "running") {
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
  },
  mounted() {
    // 初始化演示任务
    this.taskList = [
      {
        id: "task_1001",
        name: "南部山区巡检",
        description: "实装无人机电力巡检",
        type: "real",
        templateId: "tpl2",
        deviceIds: ["dev1", "dev2"],
        status: "pending",
      },
      {
        id: "task_1002",
        name: "港口仿真推演",
        description: "仿真卫星区域监控演练",
        type: "sim",
        templateId: "tpl4",
        deviceIds: ["dev3"],
        status: "pending",
      },
    ];
    this.selectedTaskId = this.taskList[0].id;
  },
  beforeDestroy() {
    if (this.stepTimer) clearInterval(this.stepTimer);
  },
  methods: {
    selectTask(taskId) {
      if (this.isTaskRunning && this.runningTaskId === this.selectedTaskId) {
        this.$message.warning("当前任务正在执行中，请等待完成");
        return;
      }
      this.selectedTaskId = taskId;
    },
    openCreateModal() {
      this.newTaskForm = { name: "", type: "real", description: "" };
      this.createModalVisible = true;
    },
    confirmCreateTask() {
      if (!this.newTaskForm.name.trim()) {
        this.$message.error("请输入任务名称");
        return;
      }
      const newId = "task_" + Date.now();
      const newTask = {
        id: newId,
        name: this.newTaskForm.name,
        description: this.newTaskForm.description || "无详细描述",
        type: this.newTaskForm.type,
        templateId: this.selectedTemplateId,
        deviceIds: [],
        status: "pending",
      };
      this.taskList.unshift(newTask);
      this.createModalVisible = false;
      this.selectedTaskId = newId;
      this.showTemplateMode = false;
      this.$message.success(`任务“${newTask.name}”已创建，请绑定设备`);
    },
    handleDeviceClick(event, deviceId) {
      if (event.ctrlKey) {
        if (this.selectedDeviceIds.includes(deviceId)) {
          this.selectedDeviceIds = this.selectedDeviceIds.filter(id => id !== deviceId);
        } else {
          this.selectedDeviceIds.push(deviceId);
        }
      } else {
        this.selectedDeviceIds = [deviceId];
      }
    },
    bindDevicesToTask() {
      if (!this.selectedTaskId) {
        this.$message.warning("请先在左侧选中一个任务");
        return;
      }
      const task = this.taskList.find(t => t.id === this.selectedTaskId);
      if (!task) return;
      if (this.selectedDeviceIds.length === 0) {
        this.$message.warning("未选中任何设备，请在右侧通过Ctrl+左键多选设备");
        return;
      }
      task.deviceIds = [...this.selectedDeviceIds];
      this.$message.success(`成功为任务“${task.name}”绑定 ${task.deviceIds.length} 台设备`);
    },
    startCurrentMission() {
      if (!this.canStartMission) {
        if (!this.selectedTask) this.$message.error("请先选中任务");
        else if (this.selectedTask.deviceIds.length === 0) this.$message.error("任务未绑定任何设备，请先绑定设备");
        else if (this.selectedTask.status === "running") this.$message.warning("任务已在运行中");
        return;
      }
      const task = this.selectedTask;
      task.status = "running";
      this.isTaskRunning = true;
      this.runningTaskId = task.id;
      this.activeStepIndex = 0;
      this.startFlowSimulation(task);
      this.$message.success(`任务“${task.name}” 已启动，按模板流程执行...`);
    },
    startFlowSimulation(task) {
      if (this.stepTimer) clearInterval(this.stepTimer);
      const stepsCount = this.currentProcessSteps.length;
      if (stepsCount === 0) return;
      let step = 0;
      this.stepTimer = setInterval(() => {
        if (!this.isTaskRunning || this.runningTaskId !== task.id) {
          clearInterval(this.stepTimer);
          return;
        }
        if (step < stepsCount - 1) {
          step++;
          this.activeStepIndex = step;
          this.$message.info(
            `✅ 流程阶段 ${step + 1}/${stepsCount}: ${this.currentProcessSteps[step]?.name || "进行中"}`
          );
        } else {
          clearInterval(this.stepTimer);
          this.activeStepIndex = stepsCount;
          this.$message.success(`🎉 任务“${task.name}” 所有流程执行完毕！`);
          task.status = "completed";
          this.isTaskRunning = false;
          this.runningTaskId = null;
          this.stepTimer = null;
        }
      }, 1800);
    },
    stopFlowSimulation() {
      if (this.stepTimer) clearInterval(this.stepTimer);
      this.stepTimer = null;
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
  },
};
</script>

<style lang="less" scoped>
@bg-page: rgb(24, 29, 35);
@bg-card: rgb(18, 25, 33);
@bg-card-hover: rgb(34, 41, 49);
@text-primary: rgba(255, 255, 255, 0.8);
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

  // 左右通用卡片背景
  .left-panel,
  .right-panel {
    background-color: @bg-card;
    border-radius: 4px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
    border: 1px solid @border-color;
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
        gap: 8px;

        .ant-btn {
          border-radius: 2px;
          font-weight: 500;
          background: transparent;
          border-color: @border-color;
          color: @text-primary;

          &:hover,
          &:focus {
            border-color: @accent-color;
            color: @accent-color;
          }
          &.ant-btn-primary {
            background: @accent-color;
            border-color: @accent-color;
            color: #fff;
            &:hover {
              background: @accent-hover;
            }
          }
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
          font-size: 28px;
          color: @text-primary;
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
        justify-content: space-between;
        align-items: center;
        font-size: 13px;
        color: @text-primary;
      }

      .steps-container {
        display: flex;
        justify-content: space-between;
        gap: 12px;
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
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
}
::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}
</style>