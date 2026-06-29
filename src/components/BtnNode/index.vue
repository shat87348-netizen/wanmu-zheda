<template>
  <div class="process-flow">
    <div
      v-for="(node, index) in nodes"
      :key="index"
      class="flow-item"
      :class="{
        'flow-item--pending': node.status === 'pending',
        'flow-item--active': node.status === 'active',
        'flow-item--done': node.status === 'done',
      }"
      @click="handleNodeClick(node, index)"
    >
      <!-- 节点卡片三层结构 -->
      <div class="node-card">
        <div class="node-card__layer node-card__layer--back"></div>
        <div class="node-card__layer node-card__layer--mid">
          <a-icon :type="node.icon || 'appstore'" />
          <span class="node-name">{{ node.name }}</span>
        </div>
        <div class="node-card__layer node-card__layer--front"></div>
      </div>

      <!-- 节点间双箭头，最后一个不显示 -->
      <div v-if="index < nodes.length - 1" class="arrow">
        <div class="arrow__triangle arrow__triangle--front"></div>
        <div class="arrow__triangle arrow__triangle--back"></div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "ProcessFlow",
  props: {
    nodes: {
      type: Array,
      required: true,
      validator: val => {
        return val.every(node => ["pending", "active", "done"].includes(node.status));
      },
    },
  },
  methods: {
    handleNodeClick(node, index) {
      this.$emit("node-click", { node, index });
    },
  },
};
</script>

<style lang="less" scoped>
@bg-dark: #141414;
// @color-pending: rgb(171, 86, 91, 1);
@color-pending: #8c8c8c;
@color-active: rgba(66, 159, 132, 1);
@color-done: #8c8c8c;
@text-color: rgba(255, 255, 255, 0.85);
@arrow-color: #8c8c8c;

.process-flow {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 24px 16px;
  padding: 24px;
  // background-color: @bg-dark;
  overflow: visible;

  .flow-item {
    display: inline-flex;
    align-items: center;
    cursor: pointer;
    margin: 8px;

    .node-card {
      position: relative;
      width: 160px;
      height: 50px;

      &__layer {
        position: absolute;
        width: 100%;
        height: 100%;
        border-radius: 8px;
        transition: all 0.2s;
      }

      // 底层
      &__layer--back {
        // background: rgba(0, 0, 0, 0.6);
        background: darken(@color-pending, 32%);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        z-index: 1;
        transform: translate(0, 0);
      }

      // 中间层（内容区域）相对底层向左上偏移5px
      &__layer--mid {
        z-index: 2;
        transform: translate(-5px, -5px);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        font-size: 14px;
        color: @text-color;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
        background: darken(@color-pending, 16%);
      }

      // 最上层（带缺口的边框）相对中间层再向左上偏移5px
      &__layer--front {
        background: transparent;
        z-index: 3;
        transform: translate(-10px, -10px);
        pointer-events: none;
        border: 2px solid transparent;
        border-radius: 8px;
        box-sizing: border-box;
        // 默认边框色
        border-color: @color-pending;

        // 左侧边框中部缺口（矩形）
        &::before {
          content: "";
          position: absolute;
          left: -2px;
          top: 50%;
          transform: translateY(-50%);
          width: 4px;
          height: 30%;
          background-color: @bg-dark;
          z-index: 4;
        }
      }

      // 悬浮增强偏移
      &:hover {
        .node-card__layer--mid {
          transform: translate(-4px, -4px);
        }
        .node-card__layer--front {
          transform: translate(-7px, -7px);
        }
      }
    }

    .node-name {
      font-weight: 500;
      white-space: nowrap;
    }
  }

  // 使用深度选择器确保状态样式生效
  ::v-deep .flow-item--active {
    .node-card__layer--back {
      background: darken(@color-active, 32%);
    }
    .node-card__layer--mid {
      background: darken(@color-active, 16%);
      // box-shadow: 0 0 8px fade(@color-active, 50%);
    }
    .node-card__layer--front {
      border-color: @color-active;
      // box-shadow: 0 0 8px fade(@color-active, 50%);
    }
  }

  ::v-deep .flow-item--done {
    .node-card__layer--back {
      background: darken(@color-done, 32%);
    }
    .node-card__layer--mid {
      background: darken(@color-done, 16%);
    }
    .node-card__layer--front {
      border-color: @color-done;
    }
  }

  // 双箭头样式（固定颜色，两个三角形重叠）
  .arrow {
    position: relative;
    width: 40px;
    height: 24px;
    margin: 0 12px 0 8px;
    flex-shrink: 0;

    &__triangle {
      position: absolute;
      top: 50%;
      left: 0;
      transform: translateY(-50%);
      width: 0;
      height: 0;
      border-style: solid;
      border-width: 8px 0 8px 12px;
      border-color: transparent transparent transparent @arrow-color;
    }

    &__triangle--front {
      z-index: 3;
      left: 6px;
    }

    &__triangle--back {
      z-index: 2;
      filter: brightness(0.5);
      transform: translateY(-50%) scale(0.8);
      transform-origin: left center;
      // left: 2px;
    }
  }
  // 禁止第一个和最后一个节点的悬浮偏移效果
  .flow-item:first-child,
  .flow-item:last-child {
    .node-card:hover {
      .node-card__layer--mid {
        transform: translate(-5px, -5px) !important;
      }
      .node-card__layer--front {
        transform: translate(-10px, -10px) !important;
      }
    }
  }
}

// 响应式小屏幕适配
@media (max-width: 768px) {
  .process-flow {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;

    .flow-item {
      width: 100%;
      margin: 4px 0;

      .node-card {
        width: 100%;
        max-width: 280px;
      }
    }

    .arrow {
      transform: rotate(90deg);
      margin: 8px auto;
      width: 24px;
      height: 40px;

      &__triangle {
        border-width: 8px 0 8px 12px;
      }
      &__triangle--front,
      &__triangle--back {
        left: 0;
      }
      &__triangle--back {
        transform: translateY(-50%) scale(0.8);
        transform-origin: center;
      }
    }
  }
}
</style>
