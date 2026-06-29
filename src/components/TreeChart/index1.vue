<template>
  <div class="battery-tree">
    <tree-node :node="treeData" :show-value="showValue" :is-root="true" @node-click="handleNodeClick" />
    <svg class="lines-svg" ref="linesSvg"></svg>
  </div>
</template>

<script>
let nodeIdCounter = 0;

const TreeNode = {
  name: "TreeNode",
  props: {
    node: Object,
    showValue: Boolean,
    isRoot: Boolean,
  },
  data() {
    return {
      nodeId: `node_${nodeIdCounter++}`,
    };
  },
  methods: {
    onNodeClick() {
      console.log("点击了节点：", this.node.name, this.node);
      this.$emit("node-click", this.node);
    },
    // value 代表损伤程度（越大越严重），按四档量化为红色格数：
    // 完好<=0.25 -> 0 格红，0.25<=轻度<0.5 -> 1 格，0.5<=中度<0.75 -> 2 格，重度>=0.75 -> 3 格
    getLossCells(value) {
      if (typeof value !== "number") return 0;
      const v = Math.min(Math.max(value, 0), 1);
      if (v >= 0.75) return 3;
      if (v >= 0.5) return 2;
      if (v >= 0.25) return 1;
      return 0;
    },
    formatValue(value) {
      if (typeof value !== "number") return "0";
      return value.toFixed(2).replace(/\.?0+$/, "");
    },
  },
  render(h) {
    const node = this.node;
    const hasChildren = node.children && node.children.length;

    // 损伤格数从顶部往下数，剩余（绿色）格数从底部往上填满
    const lossCells = this.getLossCells(node.value);
    const filledCells = 4 - lossCells;
    const cells = [];
    for (let i = 0; i < 4; i++) {
      cells.push(
        h("div", {
          key: i,
          class: ["battery-cell", i < filledCells ? "battery-cell--level" : "battery-cell--loss"],
        })
      );
    }

    const fill = h("div", { class: "battery-fill" }, cells);

    const text = h("div", { class: "battery-text" }, [
      h("div", { class: "name" }, node.name || ""),
      this.showValue ? h("div", { class: "value" }, this.formatValue(node.value)) : null,
    ]);

    const battery = h("div", { class: "battery" }, [
      h("div", { class: "battery-cap" }),
      h(
        "div",
        {
          class: "battery-body",
          on: {
            click: this.onNodeClick,
          },
        },
        [fill, text]
      ),
    ]);

    let childrenVnodes = null;
    if (hasChildren) {
      childrenVnodes = h("div", { class: "children" }, [
        node.children.map((child, idx) => {
          return h(TreeNode, {
            key: `${this.nodeId}_child_${idx}`,
            props: { node: child, showValue: this.showValue },
            on: this.$listeners,
          });
        }),
      ]);
    }

    return h("div", { class: ["node", { root: this.isRoot }] }, [battery, childrenVnodes]);
  },
};

export default {
  name: "BatteryTree",
  components: { TreeNode },
  props: {
    treeData: { type: Object, required: true },
    showValue: { type: Boolean, default: true },
  },
  data() {
    return {
      drawTimer: null,
      resizeObserver: null,
    };
  },
  mounted() {
    this.$nextTick(() => {
      this.drawLines();
    });
    if (window.ResizeObserver) {
      this.resizeObserver = new ResizeObserver(() => {
        this.scheduleDrawLines();
      });
      this.resizeObserver.observe(this.$el);
    } else {
      window.addEventListener("resize", this.handleResize);
    }
  },
  beforeDestroy() {
    if (this.drawTimer) {
      clearTimeout(this.drawTimer);
      cancelAnimationFrame(this.drawTimer);
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    } else {
      window.removeEventListener("resize", this.handleResize);
    }
  },
  methods: {
    handleNodeClick(node) {
      this.$emit("node-click", node);
    },
    scheduleDrawLines() {
      if (this.drawTimer) {
        clearTimeout(this.drawTimer);
        cancelAnimationFrame(this.drawTimer);
      }
      this.drawTimer = setTimeout(() => {
        this.drawTimer = requestAnimationFrame(() => this.drawLines());
      }, 30);
    },
    drawLines() {
      const svg = this.$refs.linesSvg;
      if (!svg) return;
      while (svg.firstChild) svg.removeChild(svg.firstChild);

      const containerRect = this.$el.getBoundingClientRect();
      if (containerRect.width === 0) return;

      const allNodes = this.$el.querySelectorAll(".node");
      for (const nodeEl of allNodes) {
        const batteryBody = nodeEl.querySelector(".battery-body");
        const childrenContainer = nodeEl.querySelector(".children");
        if (!batteryBody || !childrenContainer) continue;

        const parentRect = batteryBody.getBoundingClientRect();
        const parentBottomX = (parentRect.left + parentRect.right) / 2 - containerRect.left;
        const parentBottomY = parentRect.bottom - containerRect.top;

        const childNodes = Array.from(childrenContainer.children).filter(el => el.classList.contains("node"));

        for (const childNode of childNodes) {
          const cap = childNode.querySelector(".battery-cap");
          if (!cap) continue;
          const capRect = cap.getBoundingClientRect();
          const childTopX = (capRect.left + capRect.right) / 2 - containerRect.left;
          const childTopY = capRect.top - containerRect.top;

          const turnY = parentBottomY + 20;
          const d = `M ${parentBottomX} ${parentBottomY} L ${parentBottomX} ${turnY} L ${childTopX} ${turnY} L ${childTopX} ${childTopY}`;
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("d", d);
          path.setAttribute("stroke", "#6c9ebf");
          path.setAttribute("stroke-width", "0.5");
          path.setAttribute("fill", "none");
          path.setAttribute("stroke-linecap", "round");
          svg.appendChild(path);
        }
      }
    },
    handleResize() {
      this.scheduleDrawLines();
    },
  },
  watch: {
    treeData: {
      deep: true,
      handler() {
        this.$nextTick(() => this.scheduleDrawLines());
      },
    },
    showValue() {
      this.scheduleDrawLines();
    },
  },
};
</script>

<style lang="less">
.battery-tree {
  position: relative;
  padding: 30px 20px;
  min-height: 500px;
  overflow-x: auto;

  .lines-svg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 5;
  }

  .node {
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    z-index: 2;

    &.root {
      margin-top: 10px;
    }

    .children {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 40px;
      margin-top: 50px;
      width: 100%;
    }
  }

  .battery {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 80px;
  }

  .battery-cap {
    width: 28px;
    height: 8px;
    background: #b0b8c5;
    border-radius: 4px 4px 0 0;
    margin-bottom: -2px;
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.1), 0 -1px 1px rgba(0, 0, 0, 0.1);
    z-index: 2;
  }

  .battery-body {
    position: relative;
    width: 80px;
    height: 110px;
    background: rgba(35, 80, 109, 0.9);
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2), inset 0 1px 2px rgba(255, 255, 255, 0.1);
    overflow: hidden;
    cursor: pointer;
    &::before {
      content: "";
      position: absolute;
      top: 5%;
      left: 0;
      width: 100%;
      height: 90%;
      background: linear-gradient(
        90deg,
        rgba(255, 255, 255, 0.1) 0%,
        rgba(255, 255, 255, 0.4) 20%,
        rgba(255, 255, 255, 0.1) 40%,
        rgba(255, 255, 255, 0.3) 60%,
        rgba(255, 255, 255, 0.1) 80%,
        rgba(255, 255, 255, 0.4) 100%
      );
      border-radius: 8px;
      pointer-events: none;
      opacity: 0.6;
    }

    &::after {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 4px;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0));
      border-radius: 8px 8px 0 0;
      pointer-events: none;
    }
  }

  // 新增填充容器，统一边距
  .battery-fill {
    position: absolute;
    top: 4px;
    bottom: 4px;
    left: 5px;
    right: 5px;
    overflow: hidden;
    border-radius: 6px;
    z-index: 1;
    padding: 8px 6px;
    display: flex;
    flex-direction: column-reverse;
    gap: 3px;
  }

  // 电量格，从底部向上共 4 格，每格代表 25%，做出立体感（顶部高光 + 底部投影 + 内嵌边框）
  .battery-cell {
    width: 100%;
    flex: 1;
    border-radius: 3px;
    transition: background 0.3s ease-out, box-shadow 0.3s ease-out;
  }

  // 可用电量（薄荷绿，点亮态：高光更强、带外发光）
  .battery-cell--level {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 35%, rgba(0, 0, 0, 0.12) 100%),
      linear-gradient(135deg, #6ee7b7 0%, #10b981 100%);
    box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -2px 3px rgba(4, 90, 64, 0.45),
      0 0 6px rgba(16, 185, 129, 0.55);
  }

  // 损失电量（玫红，未点亮态：高光更弱、偏暗沉）
  .battery-cell--loss {
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0) 35%, rgba(0, 0, 0, 0.18) 100%),
      linear-gradient(135deg, #fda4af 0%, #f43f5e 100%);
    box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.3), inset 0 -2px 3px rgba(120, 10, 35, 0.4),
      0 0 4px rgba(244, 63, 94, 0.35);
  }

  .battery-text {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    pointer-events: none;
    z-index: 10;

    .name {
      position: absolute;
      top: 50%;
      left: 0;
      right: 0;
      transform: translateY(-50%);
      text-align: center;
      font-weight: 600;
      font-size: 12px;
      color: white;
      text-shadow: 0 1px 2px black;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      padding: 0 5px;
    }

    .value {
      position: absolute;
      bottom: 20%;
      left: 0;
      right: 0;
      text-align: center;
      font-size: 11px;
      font-weight: normal;
      color: white;
      text-shadow: 0 1px 1px black;
      padding: 0 5px;
    }
  }
}
</style>
