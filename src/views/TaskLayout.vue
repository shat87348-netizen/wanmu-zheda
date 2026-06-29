<template>
  <div class="components-layout-second-basic">
    <!-- <div class="back-btn">
      <a-button ghost @click="rollback" icon="rollback" style="border: none">回到主页</a-button>
    </div> -->
    <BtnNode :nodes="flowNodes" @node-click="onNodeClick" />
    <div class="componets-bady">
      <router-view />
    </div>
  </div>
</template>
<script>
import BtnNode from "@/components/BtnNode";
import { mapState, mapActions } from "vuex";
import { BLAST_DETECTION, DAMAGE_EVALUATION, DAMAGE_EXTRACTION, IMAGE_REGISTRATION } from "@/utils/task/pipeline";

export default {
  components: {
    BtnNode,
  },
  computed: {
    ...mapState("websocket", ["connectionStatus", "currentTaskId", "currentStep"]),
    subTask() {
      return this.$store.getters.subTask;
    },
  },
  data() {
    return {
      flowNodes: [
        { key: "start", name: "开始", status: "done", icon: "play-circle" },
        { key: BLAST_DETECTION, name: "ZD检测识别", status: "pending", icon: "scan" },
        { key: IMAGE_REGISTRATION, name: "图像匹配", status: "pending", icon: "picture" },
        { key: DAMAGE_EXTRACTION, name: "HS信息提取", status: "pending", icon: "table" },
        {
          key: DAMAGE_EVALUATION,
          name: "综合HS估计",
          status: "pending",
          icon: "line-chart",
        },
        { key: "end", name: "结束", status: "done", icon: "stop" },
      ],
    };
  },

  watch: {
    "$route.path"(path) {
      this.computedFlowNodesStatus(path);
    },
    "$store.state.websocket.lastMessage": {
      handler(data) {
        if (data && data.type === "step_update") {
          // 执行组件内自定义逻辑
          const payload = JSON.parse(data.content);
          if (payload.taskId === this.subTask.id) {
            this.routeToStep({ step: payload.step, taskId: payload.taskId });
          }
        }
      },
      deep: true,
    },
  },

  created() {
    const path = this.$route.path;
    this.computedFlowNodesStatus(path);
  },

  methods: {
    ...mapActions("websocket", ["sendMessage", "routeToStep"]),
    sendTestMessage() {
      this.sendMessage({ type: "test", data: "hello" });
    },
    activeNodeKey(path) {
      if (path.startsWith("/image/analysis/comparedamage")) {
        return DAMAGE_EVALUATION;
      } else if (path.startsWith("/image/analysis/extrinfo")) {
        return DAMAGE_EXTRACTION;
      } else if (path.startsWith("/image/analysis/imgmatching")) {
        return IMAGE_REGISTRATION;
      } else if (path.startsWith("/image/analysis/demangeDetails")) {
        return DAMAGE_EVALUATION;
      }
      return BLAST_DETECTION;
    },
    computedFlowNodesStatus(path) {
      const { id, pipeline } = this.subTask;
      const flowPipeline = this.flowNodes.map(f => f.key);
      let activeTopLimit = flowPipeline.indexOf(this.activeNodeKey(path));
      if (id) {
        // 存在任务
        for (let i = 0; i < this.flowNodes.length; i++) {
          // 跳过开始和结束节点
          const nodeKey = this.flowNodes[i]["key"];
          if (nodeKey === "start" || nodeKey === "end") {
            continue;
          }
          if (i <= activeTopLimit && pipeline.includes(nodeKey)) {
            this.$set(this.flowNodes[i], "status", "active");
          } else {
            this.$set(this.flowNodes[i], "status", "pending");
          }
        }
      } else {
        for (let i = 0; i < this.flowNodes.length; i++) {
          // 跳过开始和结束节点
          const nodeKey = this.flowNodes[i]["key"];
          if (nodeKey === "start" || nodeKey === "end") {
            continue;
          }
          if (i <= activeTopLimit) {
            this.$set(this.flowNodes[i], "status", "active");
          } else {
            this.$set(this.flowNodes[i], "status", "pending");
          }
        }
      }
    },

    onNodeClick({ node }) {
      if (node.key === "start" || node.key === "end") {
        return;
      }
      const { pipeline, id } = this.subTask;
      if (!pipeline.includes(node.key)) {
        return;
      }
      switch (node.key) {
        case BLAST_DETECTION:
          this.toPage(`/image/analysis/firepoint?taskNo=${id}`);
          break;
        case IMAGE_REGISTRATION:
          this.toPage(`/image/analysis/imgmatching?taskNo=${id}`);
          break;
        case DAMAGE_EXTRACTION:
          this.toPage(`/image/analysis/extrinfo?taskNo=${id}`);
          break;
        default:
          this.toPage(`/image/analysis/comparedamage?taskNo=${id}`);
      }
    },
    toPage(uri) {
      this.$router.push(uri).catch(() => {});
    },
    rollback() {
      this.$router.push("/admin/dashbord/history").catch(() => {});
    },
  },
};
</script>
<style lang="less" scoped>
.components-layout-second-basic {
  .back-btn {
    text-align: left;
  }
  padding-left: 24px;
  padding-right: 24px;
  position: relative;
  .componets-bady {
    background: rgb(25 32 42);
    border: 1px solid rgba(255, 255, 255, 0.15);
    margin-top: 10px;
  }
}
</style>
