<template>
  <div class="step-menu">
    <div
      v-for="(step, index) in steps"
      :key="step.key"
      class="step-item"
      :class="getStepClass(step.key)"
      @click="selected(step.key)"
    >
      <a-button class="step-button">{{ step.name }}</a-button>
      <span v-if="index < steps.length - 1" class="step-arrow">→</span>
    </div>
  </div>
</template>

<script>
export default {
  name: "StepMenu",
  props: {
    // 步骤数组，每个对象包含 key（路由元信息中标识）、name（显示名）、path（路由路径）
    steps: {
      type: Array,
      required: true,
      validator: (value) => {
        return value.every((item) => "key" in item && "name" in item);
      },
    },
    selectedNodes: {
      type: Array,
      required: true,
    },
  },
  data() {
    return {};
  },
  computed: {
    // 当前步骤的 key（从路由 meta 中获取，或根据路径匹配）
    currentStepKey() {
      const path = this.$route.path;
      const matched = this.steps.find((step) => step.path === path);
      return matched ? matched.key : null;
    },
  },
  methods: {
    findNodeByKey(key) {
      return this.steps.find((d) => d.key === key);
    },
    // 判断步骤状态：已完成（之前）、激活（当前）、待执行（之后）
    getStepClass(stepKey) {
      if (stepKey === "start" || stepKey === "end") {
        return "pending";
      }
      const stepIndex = this.selectedNodes.findIndex((key) => key === stepKey);
      console.log(stepIndex);
      return stepIndex === -1 ? "pending" : "completed";
    },

    selected(key) {
      const index = this.selectedNodes.indexOf(key);
      if (index === -1) {
        this.$emit("nodeClick", "add", key);
        // this.selectedNodes.push(key);
      } else {
        // this.selectedNodes.splice(index, 1);
        this.$emit("nodeClick", "remove", key);
      }
    },
  },
};
</script>

<style scoped>
.step-menu {
  display: flex;
  align-items: center;
  justify-content: left;
  padding: 16px 0;
  /* background: #f0f2f5; */
}

.step-item {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.step-button {
  min-width: 100px;
  height: 40px;
  border: 1px solid #d9d9d9;
  border-radius: 0; /* 矩形块 */
  font-weight: 500;
  transition: none; /* 移除按钮默认过渡效果，避免点击闪烁 */
  box-shadow: none;
  color: #fff;
}

/* 激活状态：绿色 */
.step-item.active .step-button {
  background-color: #45ad8d;
  border-color: #45ad8d;
  color: #fff;
}

/* 已完成状态：蓝色 */
.step-item.completed .step-button {
  background-color: #1aa5c4;
  border-color: #1aa5c4;
  color: #fff;
}

/* 待执行状态：灰色 */
.step-item.pending .step-button {
  background-color: #f5f5f5;
  border-color: #d9d9d9;
  color: rgba(0, 0, 0, 0.65);
}

.step-arrow {
  margin: 0 8px;
  font-size: 18px;
  color: #999;
  font-weight: bold;
}
</style>