<template>
  <a-switch
    :checked="value"
    @change="onChange"
    :disabled="disabled"
    :size="size"
  >
    <!-- 选中状态：实战 -->
    <template slot="checkedChildren">
      <span class="switch-content">
        <img :src="actualIcon" class="switch-icon" alt="实战" />
        实战
      </span>
    </template>
    <!-- 未选中状态：仿真 -->
    <template slot="unCheckedChildren">
      <span class="switch-content">
        <img :src="simulateIcon" class="switch-icon" alt="仿真" />
        仿真
      </span>
    </template>
  </a-switch>
</template>

<script>
export default {
  name: "SimulationSwitch",
  props: {
    // 绑定的值，true=实战，false=仿真
    value: {
      type: Boolean,
      default: false,
    },
    // 是否禁用
    disabled: {
      type: Boolean,
      default: false,
    },
    // 开关尺寸：default 或 small
    size: {
      type: String,
      default: "default",
      validator: (val) => ["default", "small"].includes(val),
    },
  },
  computed: {
    // 实战图标（蓝色圆形）
    actualIcon() {
      return this.createIconDataURI("#4285F4");
    },
    // 仿真图标（红色圆形）
    simulateIcon() {
      return this.createIconDataURI("#EA4335");
    },
  },
  methods: {
    // 生成 SVG 图标的 Data URI
    createIconDataURI(color) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="${color}"/></svg>`;
      return "data:image/svg+xml," + encodeURIComponent(svg);
    },
    // 切换事件，向上传递新值
    onChange(checked) {
      this.$emit("input", checked);
    },
  },
};
</script>

<style scoped>
.switch-content {
  display: inline-flex;
  align-items: center;
  line-height: 1;
  white-space: nowrap;
}
.switch-icon {
  margin-right: 4px;
  width: 16px;
  height: 16px;
}
</style>