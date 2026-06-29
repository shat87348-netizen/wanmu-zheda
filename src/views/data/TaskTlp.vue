<template>
  <div class="mission-dashboard">
    <!-- 左侧面板 (3/10 宽度) -->
    <div class="left-panel hud-panel">
      <div class="panel-header">
        <div class="template-title"><a-icon type="appstore" /> 任务模板库</div>
        <div class="action-buttons">
          <a-button type="primary" @click="openDeviceParamDrawer" icon="setting"> 任务参数配置 </a-button>
        </div>
      </div>

      <div class="card-list-container">
        <div class="template-list">
          <!-- <div class="template-hint">
            <a-icon type="bulb" />
            「新建任务」左侧模板选中，接着设备绑定，最后进行设备参数配置
          </div> -->
          <div class="cards-grid">
            <div
              :class="['template-card', { 'template-selected': selectedTemplateId === template.id }]"
              v-for="template in templates"
              :key="template.id"
              @click="selectTemplate(template.id)"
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
          @dblclick.stop="handleDeviceDblClick(device)"
        >
          <div class="device-icon">
            <img :src="device.category === 0 ? u32 : u89" :alt="device.name" class="img-can" />
          </div>
          <div class="device-info">
            <div class="device-name">{{ device.name }}</div>
            <div class="device-type">{{ device.category === 0 ? "无人机" : "仿真卫星" }}</div>
            <a-badge
              :status="device.status !== -1 ? 'success' : 'error'"
              :text="device.status !== -1 ? '在线' : '离线'"
            />
          </div>
        </div>
      </div>

      <!-- <div class="bind-area">
        <div class="current-task-info">
          <span><a-icon type="pushpin" /> 当前任务: </span>
          <strong>{{ currentTask?.name || "未创建任务" }}</strong>
          <a-button type="link" size="small" @click="createTaskFromTemplate" v-if="selectedTemplateId">
            新建任务
          </a-button>
        </div>
        <a-button
          type="primary"
          @click="bindDevicesToTask"
          :disabled="!currentTask || selectedDeviceIds.length === 0"
          block
        >
          <a-icon type="link" /> 绑定所选设备到当前任务
        </a-button>
        <div class="bind-tip" v-if="currentTask && currentTask.deviceIds?.length">
          当前任务已绑定 {{ currentTask.deviceIds.length }} 台设备
        </div>
      </div> -->

      <!-- 任务处理流程展示区 -->
      <div class="process-flow">
        <div class="flow-title">
          <!-- <a-icon type="apartment" />  -->
          任务处理流程 ({{ currentProcessSteps.length }}阶段)
          <!-- <a-tag v-if="currentTask" :color="processFlowColor">{{ currentProcessName }}</a-tag> -->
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

    <!-- 设备参数配置抽屉 -->
    <a-drawer
      title="任务参数配置"
      placement="right"
      :closable="true"
      :visible="deviceParamDrawerVisible"
      @close="deviceParamDrawerVisible = false"
      width="480px"
      wrapClassName="custom-dark-drawer"
    >
      <div v-if="boundDevicesList.length === 0" class="drawer-empty">
        <a-icon type="info-circle" /> 暂无绑定设备，请先绑定设备
      </div>
      <a-form-model v-else ref="currentTaskForm" :model="currentTask" :rules="currentTaskRules">
        <a-form-model-item label="任务名称" prop="name" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
          <a-input placeholder="请输入任务名称" v-model="currentTask.name" />
        </a-form-model-item>
        <a-form-model-item label="任务描述" prop="remark" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
          <a-textarea placeholder="请输入任务描述" :rows="4" v-model="currentTask.remark" />
        </a-form-model-item>
        <div class="drawer-params-list">
          <div
            v-for="device in boundDevicesList"
            :key="device.id"
            class="drawer-param-card"
            :class="{ 'param-configured': isDeviceParamConfigured(device.id) }"
          >
            <div class="param-card-info">
              <div class="device-name">{{ device.name }}</div>
              <div class="device-type">{{ device.category === 0 ? "无人机" : "仿真卫星" }}</div>
            </div>
            <div class="param-card-status">
              <a-tag :color="isDeviceParamConfigured(device.id) ? '#45ad8d' : ''">
                {{ isDeviceParamConfigured(device.id) ? "已配置" : "未配置" }}
              </a-tag>
            </div>
            <div class="param-card-action">
              <a-button size="small" @click="openDeviceParamModal(device)"> <a-icon type="form" /> 配置参数 </a-button>
            </div>
          </div>
        </div>
        <div class="drawer-footer" v-if="boundDevicesList.length > 0">
          <a-button type="primary" block @click="saveAllDeviceParams">保存所有参数</a-button>
        </div>
      </a-form-model>
    </a-drawer>

    <!-- 设备参数配置弹窗 -->
    <a-modal
      title="配置设备参数"
      :visible="deviceParamModalVisible"
      @ok="submitDeviceParam"
      @cancel="deviceParamModalVisible = false"
      okText="确定"
      cancelText="取消"
      width="720px"
    >
      <a-form-model ref="deviceParamForm" :model="currentDeviceParam" :rules="deviceParamRules">
        <a-form-model-item
          label="数据源"
          prop="dataSourceCategory"
          :label-col="{ span: 6 }"
          :wrapper-col="{ span: 18 }"
        >
          <a-radio-group :options="plainOptions" v-model="currentDeviceParam.dataSourceCategory" />
        </a-form-model-item>
        <a-form-model-item
          label="目标类型"
          prop="targetType"
          :label-col="{ span: 6 }"
          :wrapper-col="{ span: 18 }"
          v-show="pipelineInputSwitch[0]"
        >
          <a-select v-model="currentDeviceParam.targetType" placeholder="请选择">
            <a-select-option v-for="targetType in targetTypes" :key="targetType.value">
              {{ targetType.label }}
            </a-select-option>
          </a-select>
        </a-form-model-item>
        <a-form-model-item
          label="炸点检测图像路径"
          prop="vedioPath"
          :label-col="{ span: 6 }"
          :wrapper-col="{ span: 18 }"
          v-show="pipelineInputSwitch[1]"
          :rules="{
            required: pipelineInputSwitch[1],
            message: '炸点检测图像路径不能为空',
            trigger: 'blur',
          }"
        >
          <a-input placeholder="请输入炸点检测图像路径" v-model="currentDeviceParam.vedioPath" />
        </a-form-model-item>
        <a-form-model-item
          label="未配准的HS前图像路径"
          prop="preImagePath"
          :label-col="{ span: 6 }"
          :wrapper-col="{ span: 18 }"
          v-show="pipelineInputSwitch[2]"
          :rules="{
            required: pipelineInputSwitch[2],
            message: '未配准的HS前图像路径不能为空',
            trigger: 'blur',
          }"
        >
          <a-input placeholder="请输入未配准的HS前图像路径" v-model="currentDeviceParam.preImagePath" />
        </a-form-model-item>
        <a-form-model-item
          label="未配准HS后图像路径"
          prop="postImagePath"
          :label-col="{ span: 6 }"
          :wrapper-col="{ span: 18 }"
          v-show="pipelineInputSwitch[3]"
          :rules="{
            required: pipelineInputSwitch[3],
            message: '未配准HS后图像路径不能为空',
            trigger: 'blur',
          }"
        >
          <a-input placeholder="请输入未配准的HS后图像路径" v-model="currentDeviceParam.postImagePath" />
        </a-form-model-item>
        <a-form-model-item
          label="配准HS前图像路径"
          prop="preImagePathAligned"
          :label-col="{ span: 6 }"
          :wrapper-col="{ span: 18 }"
          v-show="pipelineInputSwitch[4]"
          :rules="{
            required: pipelineInputSwitch[4],
            message: '配准HS前图像路径不能为空',
            trigger: 'blur',
          }"
        >
          <a-input placeholder="请输入经过配准的HS前图像路径" v-model="currentDeviceParam.preImagePathAligned" />
        </a-form-model-item>
        <a-form-model-item
          label="配准HS后图像路径"
          prop="postImagePathAligned"
          :label-col="{ span: 6 }"
          :wrapper-col="{ span: 18 }"
          v-show="pipelineInputSwitch[5]"
          :rules="{
            required: pipelineInputSwitch[5],
            message: '配准HS后图像路径不能为空',
            trigger: 'blur',
          }"
        >
          <a-input placeholder="请输入经过配准的HS后图像路径" v-model="currentDeviceParam.postImagePathAligned" />
        </a-form-model-item>
      </a-form-model>
    </a-modal>
  </div>
</template>

<script>
import { list } from "@/api/device";
import { create, bindDevice, getTask, update } from "@/api/task";
import u32 from "@/assets/u32.png";
import u89 from "@/assets/u89.png";

import { BLAST_DETECTION, DAMAGE_EVALUATION, DAMAGE_EXTRACTION, IMAGE_REGISTRATION } from "@/utils/task/pipeline";
// 预设4个任务模板
const templatesData = [
  {
    id: "tpl0",
    category: 1, // 任务类型 0 仿真 1 实战
    name: "🌾 实装模板",
    description: "",
    processDesc: "ZD检测·图像匹配·HS信息提取·综合HS估计",
    steps: ["ZD检测", "图像匹配", "HS信息提取", "综合HS估计"],
    pipeline: [BLAST_DETECTION, IMAGE_REGISTRATION, DAMAGE_EXTRACTION, DAMAGE_EVALUATION],
  },
  // {
  //   id: "tpl1",
  //   category: 0, // 任务类型 0 仿真 1 实战
  //   name: "⚡ 快速侦察模板",
  //   description: "高机动突防，实时回传",
  //   processDesc: "ZD检测·图像匹配",
  //   steps: ["ZD检测", "图像匹配"],
  //   pipeline: [BLAST_DETECTION, IMAGE_REGISTRATION],
  // },
  // {
  //   id: "tpl2",
  //   category: 0,
  //   name: "🌾 精细测绘模板",
  //   description: "三维建模，精准航线",
  //   processDesc: "ZD检测·图像匹配·HS信息提取·综合HS估计",
  //   steps: ["ZD检测", "图像匹配", "HS信息提取", "综合HS估计"],
  //   pipeline: [BLAST_DETECTION, IMAGE_REGISTRATION, DAMAGE_EXTRACTION, DAMAGE_EVALUATION],
  // },
  // {
  //   id: "tpl3",
  //   category: 0,
  //   name: "🚨 应急搜救模板",
  //   description: "红外搜索，生命探测",
  //   processDesc: "ZD检测·图像匹配·HS信息提取",
  //   steps: ["区域扫描", "热源定位", "目标识别"],
  //   pipeline: [BLAST_DETECTION, IMAGE_REGISTRATION, DAMAGE_EXTRACTION, DAMAGE_EVALUATION],
  // },
  {
    id: "tpl11",
    category: 0,
    name: "🛰️ 仿真推演模板 #1,2,3,4",
    description: "",
    processDesc: "ZD检测.图像匹配·HS信息提取·综合HS估计",
    steps: ["ZD检测", "图像匹配", "HS信息提取", "综合HS估计"],
    pipeline: [BLAST_DETECTION, IMAGE_REGISTRATION, DAMAGE_EXTRACTION, DAMAGE_EVALUATION],
  },
  {
    id: "tpl12",
    category: 0,
    name: "🛰️ 仿真推演模板 #1",
    description: "",
    processDesc: "ZD检测",
    steps: ["ZD检测"],
    pipeline: [BLAST_DETECTION],
  },
  {
    id: "tpl13",
    category: 0,
    name: "🛰️ 仿真推演模板 #1,2",
    description: "",
    processDesc: "ZD检测.图像匹配",
    steps: ["ZD检测", "图像匹配"],
    pipeline: [BLAST_DETECTION, IMAGE_REGISTRATION],
  },
  {
    id: "tpl14",
    category: 0,
    name: "🛰️ 仿真推演模板 #1,2,3",
    description: "",
    processDesc: "ZD检测.图像匹配·HS信息提取",
    steps: ["ZD检测", "图像匹配", "HS信息提取"],
    pipeline: [BLAST_DETECTION, IMAGE_REGISTRATION, DAMAGE_EXTRACTION],
  },
  {
    id: "tpl15",
    category: 0,
    name: "🛰️ 仿真推演模板 #2",
    description: "",
    processDesc: "图像匹配",
    steps: ["图像匹配"],
    pipeline: [IMAGE_REGISTRATION],
  },
  {
    id: "tpl16",
    category: 0,
    name: "🛰️ 仿真推演模板 #2,3",
    description: "",
    processDesc: "图像匹配·HS信息提取",
    steps: ["图像匹配", "HS信息提取"],
    pipeline: [IMAGE_REGISTRATION, DAMAGE_EXTRACTION],
  },
  {
    id: "tpl17",
    category: 0,
    name: "🛰️ 仿真推演模板 #2,3,4",
    description: "",
    processDesc: "图像匹配·HS信息提取·综合HS估计",
    steps: ["图像匹配", "HS信息提取", "综合HS估计"],
    pipeline: [IMAGE_REGISTRATION, DAMAGE_EXTRACTION, DAMAGE_EVALUATION],
  },
  {
    id: "tpl18",
    category: 0,
    name: "🛰️ 仿真推演模板 #3",
    description: "",
    processDesc: "HS信息提取",
    steps: ["HS信息提取"],
    pipeline: [DAMAGE_EXTRACTION],
  },
  {
    id: "tpl19",
    category: 0,
    name: "🛰️ 仿真推演模板 #3,4",
    description: "",
    processDesc: "HS信息提取·综合HS估计",
    steps: ["HS信息提取", "综合HS估计"],
    pipeline: [DAMAGE_EXTRACTION, DAMAGE_EVALUATION],
  },
  {
    id: "tpl20",
    category: 0,
    name: "🛰️ 仿真推演模板 #4",
    description: "",
    processDesc: "综合HS估计",
    steps: ["综合HS估计"],
    pipeline: [DAMAGE_EVALUATION],
  },
];

function getTemplateIcon(tplId) {
  const map = { tpl1: "thunderbolt", tpl2: "global", tpl3: "heart", tpl4: "cluster" };
  return map[tplId] || "global";
}

export default {
  name: "TaskMission",
  data() {
    return {
      u32,
      u89,
      selectedTemplateId: "tpl0", // 当前选中的模板
      currentTask: null, // 当前任务对象（简化，实际应通过API获取）
      deviceList: [], // 所有设备
      selectedDeviceIds: [], // 右侧多选设备id
      // 流程模拟
      activeStepIndex: 0,
      isTaskRunning: false,
      stepTimer: null,
      // 设备参数配置抽屉
      deviceParamDrawerVisible: false,
      deviceParamMap: {}, // { deviceId: { hsDocPath, matchThreshold, algorithmVersion, remark } }
      deviceParamModalVisible: false,
      currentDevice: null,
      currentDeviceParam: {
        pipeline: [],
        targetType: "missile_vehicle",
        dataSourceCategory: 1,
        vedioPath: "",
        preImagePath: "",
        postImagePath: "",
        preImagePathAligned: "",
        postImagePathAligned: "",
      },
      deviceParamRules: {
        dataSourceCategory: [{ required: true, message: "数据源不能为空", trigger: "blur" }],
        targetType: [{ required: true, message: "目标类型不能为空", trigger: "blur" }],
      },
      currentTaskRules: {
        name: [{ required: true, message: "任务名称不能为空", trigger: "blur" }],
      },
      targetTypes: [
        {
          label: "飞机",
          value: "aircraft",
        },
        {
          label: "导弹车",
          value: "missile_vehicle",
        },
        {
          label: "装甲车",
          value: "radar_vehicle",
        },
      ],
      plainOptions: [
        { label: "无人机图像", value: 1 },
        { label: "本地文件", value: 0 },
      ],
      flowNodes: [
        { key: "start", name: "开始", status: "done", icon: "play-circle" },
        {
          key: BLAST_DETECTION,
          name: "ZD检测识别",
          status: "active",
          icon: "scan",
        },
        {
          key: IMAGE_REGISTRATION,
          name: "图像匹配",
          status: "done",
          icon: "picture",
        },
        {
          key: DAMAGE_EXTRACTION,
          name: "HS信息提取",
          status: "done",
          icon: "table",
        },
        {
          key: DAMAGE_EVALUATION,
          name: "综合HS估计",
          status: "done",
          icon: "line-chart",
        },
        { key: "end", name: "结束", status: "done", icon: "stop" },
      ],
    };
  },
  watch: {
    selectedTemplate: {
      handler(new_template) {
        if (new_template) {
          // 无人机图像, 重置仿真文件路径
          Object.assign(this.currentDeviceParam, {
            targetType: "missile_vehicle",
            dataSourceCategory: new_template.category === 1 ? 1 : 0,
            pipeline: new_template.pipeline,
            vedioPath: "",
            preImagePath: "",
            postImagePath: "",
            preImagePathAligned: "",
            postImagePathAligned: "",
          });
          // this.deviceParamMap = {};
        }
      },
      immediate: true,
    },
  },
  computed: {
    templates() {
      return templatesData;
    },
    // 当前选中的模板对象
    selectedTemplate() {
      return this.templates.find(t => t.id === this.selectedTemplateId) || this.templates[1];
    },
    // 当前处理流程步骤
    currentProcessSteps() {
      return this.selectedTemplate.steps.map(s => ({ name: s }));
    },
    currentProcessName() {
      return this.selectedTemplate.name.split(" ")[0];
    },
    processFlowColor() {
      if (this.isTaskRunning) return "processing";
      if (this.currentTask?.status === "running") return "green";
      return "default";
    },
    stepProgressPercent() {
      if (!this.currentProcessSteps.length) return 0;
      return (this.activeStepIndex / this.currentProcessSteps.length) * 100;
    },
    // 当前任务绑定的设备列表
    boundDevicesList() {
      if (!this.currentTask || !this.currentTask.deviceIds) return [];
      return this.deviceList.filter(d => this.currentTask.deviceIds.includes(d.id));
    },
    pipelineInputSwitch() {
      if (this.selectedNodes.length === 0) {
        return [false, false, false, false, false, false];
      }
      const firestPipelineNodeKey = this.selectedNodes[0]["key"];
      if (this.currentDeviceParam.dataSourceCategory === 1) {
        if (
          firestPipelineNodeKey === BLAST_DETECTION ||
          firestPipelineNodeKey === DAMAGE_EXTRACTION ||
          firestPipelineNodeKey === DAMAGE_EVALUATION
        ) {
          return [true, false, false, false, false, false];
        }
        return [false, false, false, false, false, false];
      }

      if (firestPipelineNodeKey === BLAST_DETECTION) {
        return [true, true, false, false, false, false];
      }
      if (firestPipelineNodeKey === IMAGE_REGISTRATION) {
        return [false, false, true, true, false, false];
      }
      if (firestPipelineNodeKey === DAMAGE_EXTRACTION) {
        return [false, false, false, false, true, true];
      }
      if (firestPipelineNodeKey === DAMAGE_EVALUATION) {
        return [false, false, false, false, true, true];
      }
      return [true, true, true, true, true, true];
    },
    selectedNodes() {
      const selectedTemplate = this.templates.find(t => t.id === this.selectedTemplateId);
      const pipeline = selectedTemplate.pipeline;
      return this.flowNodes.filter(node => pipeline.includes(node.key));
    },
    shouldEditDeviceParam() {
      const category = this.currentTask.category;
      if (category === 1) {
        return this.$store.getters.specialEdit;
      }
      return true;
    },
    isEdit() {
      return this.$route.query.taskId && this.$route.query.taskId != "";
    },
  },
  mounted() {
    this.fetchDevices();
    // 模拟一个初始任务（实际应通过路由参数或用户选择获取
    if (this.isEdit) {
      this.getTaskById(this.$route.query.taskId);
      return;
    }
    this.currentTask = {
      id: null,
      name: "示例任务",
      templateId: this.selectedTemplateId,
      category: this.selectedTemplate.category,
      pipeline: this.selectedTemplate.pipeline,
      deviceIds: [],
      status: 0,
    };
  },
  beforeDestroy() {
    if (this.stepTimer) clearInterval(this.stepTimer);
  },
  methods: {
    getTaskById(taskId) {
      getTask(taskId).then(res => {
        if (res.code === 0) {
          const task = res.data;
          if (task) {
            const { subTaskParams4Devices, id, name, category, templateId, remark } = task;
            this.selectedTemplateId = templateId;
            const deviceIds = subTaskParams4Devices.map(item => item.deviceId);
            this.selectedDeviceIds = [...deviceIds];
            subTaskParams4Devices.forEach(item => {
              const { deviceId, params } = item;
              this.$set(this.deviceParamMap, deviceId, { deviceId, ...params });
            });
            this.currentTask = { id, name, category, templateId, remark, deviceIds };
          }
        }
      });
    },
    fetchDevices() {
      list().then(res => {
        if (res.code === 0) {
          this.deviceList = res.data;
        }
      });
    },
    selectTemplate(templateId) {
      this.selectedTemplateId = templateId;
      // if (this.currentTask) {
      //   this.currentTask.templateId = templateId;
      // }
      // this.selectedDeviceIds = [];
      Object.assign(this.currentTask, {
        templateId: this.selectedTemplateId,
        category: this.selectedTemplate.category,
      });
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
      this.currentTask.deviceIds = this.selectedDeviceIds;
    },
    handleDeviceDblClick() {},
    bindDevicesToTask() {
      if (!this.currentTask) {
        this.$message.warning("请先创建一个任务（点击「新建任务」）");
        return;
      }
      if (this.selectedDeviceIds.length === 0) {
        this.$message.warning("未选中任何设备，请在右侧通过Ctrl+左键多选设备");
        return;
      }
      bindDevice({ taskNo: this.currentTask.id, deviceIds: [...this.selectedDeviceIds] })
        .then(res => {
          if (res.code === 0) {
            this.currentTask.deviceIds = [...this.selectedDeviceIds];
            this.$message.success(
              `成功为任务“${this.currentTask.name}”绑定 ${this.currentTask.deviceIds.length} 台设备`
            );
          }
        })
        .catch(() => {
          // 模拟成功
          this.currentTask.deviceIds = [...this.selectedDeviceIds];
          this.$message.success(`绑定成功（模拟）`);
        });
    },
    // 打开设备参数配置抽屉
    openDeviceParamDrawer() {
      if (this.boundDevicesList.length === 0) {
        this.$message.warning("请先为当前任务绑定设备");
        return;
      }
      this.deviceParamDrawerVisible = true;
    },
    // 设备参数相关方法
    isDeviceParamConfigured(deviceId) {
      const param = this.deviceParamMap[deviceId];
      if (!param) return false;
      const {
        dataSourceCategory,
        targetType,
        vedioPath,
        preImagePath,
        postImagePath,
        preImagePathAligned,
        postImagePathAligned,
      } = param;

      if (dataSourceCategory === 1) {
        return true; // 无人机图像无需额外字段
      }

      // 本地文件：必须填写目标类型
      if (!targetType?.trim()) return false;

      // 根据当前模板的第一个 pipeline 节点来判断需要检查哪些路径
      const firstPipelineNode = this.selectedTemplate?.pipeline?.[0];
      if (firstPipelineNode === BLAST_DETECTION) {
        return !!vedioPath?.trim();
      }
      if (firstPipelineNode === IMAGE_REGISTRATION) {
        return !!(preImagePath?.trim() && postImagePath?.trim());
      }
      if (firstPipelineNode === DAMAGE_EXTRACTION || firstPipelineNode === DAMAGE_EVALUATION) {
        return !!(preImagePathAligned?.trim() && postImagePathAligned?.trim());
      }
      // 没有匹配到任何节点时，如果有任意参数就算已配置（兜底）
      return !!targetType?.trim();
    },
    openDeviceParamModal(device) {
      this.currentDevice = device;
      const existing = this.deviceParamMap[device.id];
      if (existing) {
        Object.assign(this.currentDeviceParam, { ...existing });
      } else {
        Object.assign(this.currentDeviceParam, {
          vedioPath: "",
          preImagePath: "",
          postImagePath: "",
          preImagePathAligned: "",
          postImagePathAligned: "",
        });
      }
      this.deviceParamModalVisible = true;
    },
    submitDeviceParam() {
      this.$refs.deviceParamForm.validate(valid => {
        if (valid) {
          this.$set(this.deviceParamMap, this.currentDevice.id, { ...this.currentDeviceParam });
          this.deviceParamModalVisible = false;
          // this.$message.success(`${this.currentDevice.name} 参数已保存`);
        }
      });
    },
    saveAllDeviceParams() {
      this.$refs.currentTaskForm.validate(valid => {
        if (valid) {
          const missingDevices = [];
          for (let device of this.boundDevicesList) {
            // const param = this.deviceParamMap[device.id];
            if (!this.isDeviceParamConfigured(device.id)) {
              missingDevices.push(device.name);
            }
          }
          if (missingDevices.length > 0) {
            this.$message.error(`以下设备缺少必填参数：${missingDevices.join(", ")}`);
            return;
          }

          const paramsList = this.boundDevicesList.map(device => ({
            deviceId: device.id,
            flowTmplCd: this.selectedTemplateId,
            params: {
              ...this.deviceParamMap[device.id],
              pipeline: this.selectedTemplate.pipeline,
            },
          }));

          const reqParmsVO = {
            ...this.currentTask,
            subTaskParams4Devices: paramsList,
          };
          console.log("批量保存参数:", reqParmsVO);
          const confirm = (taskName, id) => {
            this.$confirm({
              title: "操作提示",
              content: `任务（${taskName}）已保存，是否跳转到任务列表界面执行任务？`,
              okText: "确认",
              cancelText: "取消",
              onOk: () => {
                this.$router.push(`/admin/dashbord/tasklist?taskIiid=${id}&activeStatus=0`).catch(() => {});
              },
              onCancel() {},
            });
          };
          if (this.isEdit) {
            update(reqParmsVO).then(res => {
              if (res.code === 0) {
                this.deviceParamMap = {};
                // this.$message.success("任务及设备参数已更新");
                confirm(this.currentTask.name, this.currentTask.id);
              }
            });
            return;
          }
          create(reqParmsVO).then(res => {
            if (res.code === 0) {
              const taskId = res.data.id;
              this.currentTask.id = taskId;
              this.deviceParamMap = {};
              // this.$message.success("任务及设备参数已保存");
              confirm(this.currentTask.name, this.currentTask.id);
            }
          });
          // 实际请求：batchSaveDeviceParams(paramsList)
        }
      });
    },
    getTemplateIcon(templateId) {
      console.log(templateId);
      // return getTemplateIcon(templateId);
      return getTemplateIcon("tpl2");
    },
    getIconBgColor(templateId) {
      const colors = { tpl1: "#1aa5c4", tpl2: "#2f86c9", tpl3: "#3a63c4", tpl4: "#5b52b8" };
      // return colors[templateId] || "#2c3e8f";
      const template = this.templates.find(t => t.id === templateId);
      return template.category === 1 ? colors["tpl1"] : colors["tpl2"];
    },
  },
};
</script>

<style lang="less" scoped>
@bg-page: rgb(24, 29, 35);
@bg-card: rgb(25 32 42);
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
  height: 100vh;
  overflow: hidden;

  .left-panel,
  .right-panel {
    overflow: hidden;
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

      .view-switch .ant-btn,
      .action-buttons .ant-btn {
        background: transparent;
        border-color: @border-color;
        color: @text-primary;
        border-radius: 2px;
        &:hover {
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
        &.ant-btn-danger-ghost {
          color: #ef443c;
          border-color: #ef443c;
          &:hover {
            background: rgba(255, 123, 114, 0.1);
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
        background-color: @bg-card-hover;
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
            font-size: 14px;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 6px;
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
        margin-bottom: 20px;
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
        background-color: @bg-card;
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

    // 新增设备参数配置区域样式
    .device-params-area {
      margin-top: 20px;
      background: rgba(255, 255, 255, 0.03);
      border-radius: 4px;
      padding: 16px;
      border: 1px solid @border-color;

      .params-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
        font-weight: 600;
        color: @text-primary;
      }
      .empty-params {
        text-align: center;
        color: @text-secondary;
        padding: 24px;
      }
      .params-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
        max-height: 300px;
        overflow-y: auto;
        .param-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: @bg-card-hover;
          border-radius: 4px;
          padding: 12px 16px;
          border: 1px solid @border-color;
          transition: all 0.2s;
          &:hover {
            border-color: @accent-color;
          }
          &.param-configured {
            border-left: 3px solid #45ad8d;
          }
          .param-card-info {
            flex: 2;
            .device-name {
              font-weight: 600;
              font-size: 14px;
              color: @text-primary;
            }
            .device-type {
              font-size: 12px;
              color: @text-secondary;
            }
          }
          .param-card-status {
            flex: 1;
            text-align: center;
          }
          .param-card-action {
            flex: 1;
            text-align: right;
          }
        }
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
        // justify-content: space-between;
        justify-content: center;
        align-items: center;
        font-size: 13px;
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
        .ant-progress-bg {
          background-color: @accent-color;
        }
      }
    }
  }
}

.drawer-empty {
  text-align: center;
  color: @text-secondary;
  padding: 48px 24px;
}
.drawer-params-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  .drawer-param-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: @bg-card-hover;
    border-radius: 4px;
    padding: 12px 16px;
    border: 1px solid @border-color;
    transition: all 0.2s;
    &:hover {
      border-color: @accent-color;
    }
    &.param-configured {
      border-left: 3px solid #45ad8d;
    }
    .param-card-info {
      flex: 2;
      .device-name {
        font-weight: 600;
        font-size: 14px;
        color: @text-primary;
      }
      .device-type {
        font-size: 12px;
        color: @text-secondary;
      }
    }
    .param-card-status {
      flex: 1;
      text-align: center;
    }
    .param-card-action {
      flex: 1;
      text-align: right;
    }
  }
}
.drawer-footer {
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid @border-color;
}

// 抽屉 / modal 暗色主题已统一到 src/assets/styles/global.less

/deep/ .ant-tag {
  background: rgba(255, 255, 255, 0.1);
  border-color: @border-color;
  color: @text-primary;
}
/deep/ .ant-badge-status-text {
  color: @text-secondary;
}
</style>
