<!-- src/views/menu1/Explosion.vue -->
<template>
  <div class="container">
    <btn-node :nodes="flowNodes" @node-click="onNodeClick" />
    <div class="form-wrap">
      <div class="form-iten-wrap">
        <div class="form-item">
          <div class="label">
            <span>模板名称: </span>
          </div>
          <div>
            <a-select
              size="large"
              placeholder="请选择图像分析模板"
              :default-value="['tmpl1']"
              style="width: 400px"
              @change="handleChange"
              v-model="form.flowTmplCd"
            >
              <a-select-option v-for="tmpl in tmpls" :key="tmpl.value">
                {{ tmpl.label }}
              </a-select-option>
            </a-select>
          </div>
        </div>
      </div>
      <div class="form-iten-wrap">
        <div class="form-item">
          <div class="label">
            <span>数据源: </span>
          </div>
          <div>
            <!-- <a-radio-group v-model="form.datasource" button-style="solid">
            <a-radio-button value="drone"> 无人机图像 </a-radio-button>
            <a-radio-button value="local"> 本地文件 </a-radio-button>
          </a-radio-group> -->
            <a-radio-group :options="plainOptions" v-model="form.params.dataSourceCategory" @change="onChange" />
          </div>
        </div>
      </div>

      <div class="form-iten-wrap" v-show="pipelineInputSwitch[0]">
        <div class="form-item">
          <div class="label">
            <span>目标类型: </span>
          </div>
          <div>
            <a-select
              size="large"
              placeholder="Please select"
              :default-value="'tmpl1'"
              style="width: 400px"
              @change="handleChange"
              v-model="form.params.targetType"
            >
              <a-select-option v-for="targetType in targetTypes" :key="targetType.value">
                {{ targetType.label }}
              </a-select-option>
            </a-select>
          </div>
        </div>
      </div>

      <div class="form-iten-wrap" v-show="pipelineInputSwitch[1]">
        <div class="form-item">
          <div class="label">
            <span>炸点检测图像路径: </span>
          </div>
          <div class="input-wrap">
            <a-input placeholder="请输入炸点检测图像路径" v-model="form.params.vedioPath" />
          </div>
        </div>
      </div>
      <div class="form-iten-wrap" v-show="pipelineInputSwitch[2]">
        <div class="form-item">
          <div class="label">
            <span>未配准HS前图像路径: </span>
          </div>
          <div class="input-wrap">
            <a-input placeholder="请输入未配准的HS前图像路径" v-model="form.params.preImagePath" />
          </div>
        </div>
      </div>
      <div class="form-iten-wrap" v-show="pipelineInputSwitch[3]">
        <div class="form-item">
          <div class="label">
            <span>未配准HS后图像路径: </span>
          </div>
          <div class="input-wrap">
            <a-input placeholder="请输入未配准的HS后图像路径" v-model="form.params.postImagePath" />
          </div>
        </div>
      </div>
      <div class="form-iten-wrap" v-show="pipelineInputSwitch[4]">
        <div class="form-item">
          <div class="label">
            <span>配准HS前图像路径: </span>
          </div>
          <div class="input-wrap">
            <a-input placeholder="请输入经过配准的HS前图像路径" v-model="form.params.preImagePathAligned" />
          </div>
        </div>
      </div>
      <div class="form-iten-wrap" v-show="pipelineInputSwitch[5]">
        <div class="form-item">
          <div class="label">
            <span>配准HS后图像路径: </span>
          </div>
          <div class="input-wrap">
            <a-input placeholder="请输入经过配准的HS后图像路径" v-model="form.params.postImagePathAligned" />
          </div>
        </div>
      </div>

      <div class="footer">
        <div class="modal-buttons">
          <a-button @click="settingAllNodes" type="primary">全流程</a-button>
          <a-button @click="handleClear" type="default">重置</a-button>
          <a-button @click="startTask" type="primary">保存</a-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// import FlowNode from "@/components/FlowNode";
import { saveSubTaskParams, selectSubTask } from "@/api/task";
import BtnNode from "@/components/BtnNode";
import {
  BLAST_DETECTION,
  DAMAGE_EVALUATION,
  DAMAGE_EXTRACTION,
  IMAGE_REGISTRATION,
  // imageRoutePages,
  pipeline,
  scoreMap,
} from "@/utils/task/pipeline";

export default {
  name: "Task-Begin",
  components: {
    // FlowNode,
    BtnNode,
  },
  data() {
    return {
      plainOptions: [
        { label: "无人机图像", value: 1 },
        { label: "本地文件", value: 0 },
      ],
      form: {
        id: "",
        taskId: "",
        deviceId: "",
        flowTmplCd: "",
        params: {
          pipeline: [],
          targetType: "missile_vehicle",
          dataSourceCategory: 0,
          vedioPath: "",
          preImagePath: "",
          postImagePath: "",
          preImagePathAligned: "",
          postImagePathAligned: "",
        },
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
      tmplsNodeMap: {
        tmpl1: ["start", BLAST_DETECTION, IMAGE_REGISTRATION, "end"],
        tmpl2: ["start", BLAST_DETECTION, IMAGE_REGISTRATION, DAMAGE_EXTRACTION, "end"],
        tmpl3: ["start", BLAST_DETECTION, IMAGE_REGISTRATION, DAMAGE_EXTRACTION, DAMAGE_EVALUATION, "end"],
        tmpl4: ["start", IMAGE_REGISTRATION, DAMAGE_EXTRACTION, DAMAGE_EVALUATION, "end"],
        tmpl5: ["start", DAMAGE_EXTRACTION, DAMAGE_EVALUATION, "end"],
      },
      tmpls: [
        {
          label: "ZD检查+图片匹配",
          value: "tmpl1",
        },
        {
          label: "ZD检查+图片匹配+HS信息提取",
          value: "tmpl2",
        },
        {
          label: "ZD检查+图片匹配+HS信息提取+HS综合毁伤估计",
          value: "tmpl3",
        },
        {
          label: "图片匹配+HS信息提取+HS综合毁伤估计",
          value: "tmpl4",
        },
        {
          label: "HS信息提取+HS综合毁伤估计",
          value: "tmpl5",
        },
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
      // selectedTmpl: "tmpl1",
    };
  },
  computed: {
    pipelineInputSwitch() {
      if (this.selectedNodes.length === 0) {
        return [false, false, false, false, false, false];
      }
      const firestPipelineNodeKey = this.selectedNodes[0]["key"];
      if (this.form.params.dataSourceCategory === 1) {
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
    taskName() {
      // todo 后面从状态数中获取
      return "实装-XX任务-20260202100000";
    },
    selectedNodes: {
      get() {
        return this.flowNodes.filter(node => node.status === "active");
      },
      set(val) {
        this.flowNodes = this.flowNodes.map(node => {
          if (node.key !== "start" && node.key !== "end") {
            if (val.includes(node.key)) {
              node.status = "active";
            } else {
              node.status = "done";
            }
          }
          return node;
        });
      },
    },
    taskPair() {
      const { taskId, deviceId } = this.$route.query;
      return {
        taskId,
        deviceId,
      };
    },
  },
  watch: {
    // "$route.query.taskNo": {
    //   handler(newVal) {
    //     this.form.id = newVal;
    //   },
    //   immediate: true,
    // },
    taskPair: {
      handler() {
        this.fetchSubtask();
      },
      immediate: true,
    },
  },
  methods: {
    fetchSubtask() {
      const { taskId, deviceId } = this.taskPair;
      if (taskId && deviceId) {
        selectSubTask(taskId, deviceId).then(res => {
          if (res.code === 0) {
            if (res.data) {
              Object.assign(this.form, res.data);
              let pipeline = this.form.params.pipeline;
              if (pipeline) {
                this.selectedNodes = ["start", ...pipeline, "end"];
              }
            }
          }
        });
      }
    },
    onChange(e) {
      console.log("radio checked", e.target.value);
      if (e.target.value === 1) {
        // 无人机图像, 重置仿真文件路径
        Object.assign(this.form.params, {
          targetType: "aircraft",
          vedioPath: "",
          preImagePath: "",
          postImagePath: "",
          preImagePathAligned: "",
          postImagePathAligned: "",
        });
      }
    },
    handleChange(value) {
      // this.selectedTmpl = value;
      this.selectedNodes = this.tmplsNodeMap[value];
    },
    onNodeClick({ node, index }) {
      if (node.key === "start" || node.key === "end") {
        return;
      }
      this.$set(this.flowNodes[index], "status", node.status === "active" ? "done" : "active");
    },
    startTask() {
      if (this.selectedNodes.length === 0) {
        return this.$message.warn("请选择任务节点");
      }
      // 检查组合是否有效
      if (!this.validPipeline()) {
        return this.$message.warn("流程任务节点组合无效");
      }
      this.form.params["pipeline"] = this.selectedNodes.map(t => t.key);
      const { taskId, deviceId } = this.taskPair;
      if (!taskId) {
        return this.$message.warn("表单缺失任务标识！");
      }
      if (!deviceId) {
        return this.$message.warn("表单缺失设备标识！");
      }
      this.form.deviceId = deviceId;
      this.form.taskId = taskId;
      saveSubTaskParams(this.form).then(res => {
        if (res.code === 0) {
          return this.$router.push("/admin/tasktlp").catch(() => {});
        }
      });
      // this.$confirm({
      //   title: "开始任务",
      //   content: `是否开始执行 “${this.taskName}” 任务？`,
      //   okText: "确认",
      //   cancelText: "取消",
      //   onOk: () => {
      //     localStorage.setItem("nodes", this.selectedNodes);
      //     this.form.params["pipeline"] = this.selectedNodes.map(t => t.key);
      //     startSimulate(this.form).then(res => {
      //       if (res.code === 0) {
      //         let fristNodeKey = this.selectedNodes[0]["key"];
      //         return this.$router.push(imageRoutePages.get(fristNodeKey)).catch(() => {});
      //       }
      //       this.$message.error(res.msg);
      //     });
      //   },
      //   onCancel() {
      //     // this.$message.info('已取消删除');
      //   },
      // });
    },
    handleClear() {
      this.form = {
        datasource: "drone",
        flowTmpl: "",
        datapath: "",
      };
      this.flowNodes.forEach(node => (node.status = "done"));
    },
    settingAllNodes() {
      // this.selectedTmpl = "tmpl3";
      this.form.flowTmpl = "tmpl3";
      this.flowNodes
        .filter(node => node.key !== "start" && node.key !== "end")
        .forEach(node => (node.status = "active"));
    },

    validPipeline() {
      let pipelineScore = this.selectedNodes.map(node => scoreMap[node.key]).reduce((a, b) => a + b, 0);
      console.log(pipeline);
      return pipeline.includes(pipelineScore);
    },
  },
};
</script>

<style scoped lang="less">
.container {
  display: flex;
  flex-direction: column;
  padding-top: 120px;
  // justify-content: space-around;
  align-items: center;
  min-height: 100vh;
  position: relative;
  .form-wrap {
    min-width: 500px;
    text-align: center;
    .form-iten-wrap {
      color: rgab(255, 255, 255, 0.8);
      font-size: 12px;
      padding: 10px 10px;
      .form-item {
        display: flex;
        flex-direction: row;
        /* justify-content: space-between; */
        height: 40px;
        line-height: 40px;
        .label {
          min-width: 120px;
          text-align: right;
          padding-right: 1em;
        }
        .input-wrap {
          width: 100%;
        }
      }
    }
    .footer {
      position: absolute;
      height: 100px;
      bottom: 160px;
      left: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      .modal-buttons {
        display: flex;
        gap: 20px;
      }
    }
  }

  ::v-deep .ant-radio-wrapper {
    color: rgba(255, 255, 255, 0.8);
    font-size: 12px;
  }
}
</style>
