<!-- CustomPopover.vue -->
<template>
  <div class="custom-popover-wrapper">
    <a-popover
      v-model="localVisible"
      :trigger="trigger"
      :placement="placement"
      overlayClassName="dark-popover-overlay"
      :getPopupContainer="() => $el.parentElement || document.body"
      @visibleChange="handleVisibleChange"
    >
      <!-- 标题插槽 -->
      <template slot="title" v-if="$slots.title">
        <div class="dark-popover-title">
          <slot name="title"></slot>
        </div>
      </template>

      <!-- 内容插槽 -->
      <template slot="content">
        <div class="dark-popover-content">
          <slot></slot>
        </div>
      </template>

      <!-- 触发元素插槽 -->
      <div class="trigger-node">
        <slot name="trigger">
          <a-button type="link">Hover/Click me</a-button>
        </slot>
      </div>
    </a-popover>
  </div>
</template>

<script>
export default {
  name: "CustomPopover",
  props: {
    // 触发方式：hover | click | focus
    trigger: {
      type: String,
      default: "hover",
      validator: val => ["hover", "click", "focus"].includes(val),
    },
    // 弹出位置：top | left | right | bottom 等，支持 topLeft 等组合
    placement: {
      type: String,
      default: "topLeft",
    },
    // 手动控制显示隐藏（可选）
    visible: {
      type: Boolean,
      default: undefined,
    },
  },
  data() {
    return {
      localVisible: false,
    };
  },
  watch: {
    visible: {
      handler(val) {
        if (val !== undefined) this.localVisible = val;
      },
      immediate: true,
    },
  },
  methods: {
    handleVisibleChange(visible) {
      if (this.visible === undefined) {
        this.localVisible = visible;
      }
      this.$emit("visibleChange", visible);
    },
  },
};
</script>

<style lang="less" scoped>
.custom-popover-wrapper {
  display: inline-block;
}

.trigger-node {
  cursor: pointer;
  display: inline-block;
}
</style>

<!-- 全局样式覆盖（不使用 scoped，但通过类名限定作用域） -->
<style lang="less">
/* 黑色主题气泡卡片样式 */
.dark-popover-overlay {
  // 弹窗整体背景和边框
  .ant-popover-inner {
    background-color: #1f1f1f;
    border: 1px solid #3a3a3a;
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  }

  // 箭头样式 - 覆盖所有方向
  .ant-popover-arrow {
    background-color: transparent !important;
    border-width: 0 !important;
    &::after {
      content: "";
      position: absolute;
      width: 0;
      height: 0;
      border-style: solid;
      border-width: 6px;
      border-color: transparent;
    }
  }

  // 根据 placement 重新绘制箭头颜色（与背景色一致）
  &[x-placement^="top"] .ant-popover-arrow::after {
    bottom: -6px;
    left: -6px;
    border-top-color: #1f1f1f;
    border-bottom-width: 0;
  }
  &[x-placement^="bottom"] .ant-popover-arrow::after {
    top: -6px;
    left: -6px;
    border-bottom-color: #1f1f1f;
    border-top-width: 0;
  }
  &[x-placement^="left"] .ant-popover-arrow::after {
    right: -6px;
    top: -6px;
    border-right-color: #1f1f1f;
    border-left-width: 0;
  }
  &[x-placement^="right"] .ant-popover-arrow::after {
    left: -6px;
    top: -6px;
    border-left-color: #1f1f1f;
    border-right-width: 0;
  }

  // 标题区域
  .ant-popover-title {
    background-color: #1f1f1f;
    border-bottom: 1px solid #3a3a3a;
    padding: 10px 16px;
    margin: 0;
    color: #e5e5e5;
    font-weight: 500;
  }

  // 内容区域
  .ant-popover-inner-content {
    background-color: #1f1f1f;
    padding: 12px 16px;
    color: #cccccc;
    font-size: 13px;
    line-height: 1.5;
  }

  // 自定义标题内部样式（如果用户提供了标题插槽）
  .dark-popover-title {
    display: flex;
    align-items: center;
    gap: 8px;
    .anticon {
      color: #1aa5c4;
    }
  }

  // 自定义内容内部样式
  .dark-popover-content {
    // 你可以在使用时自由定义内容样式
  }
}
</style>