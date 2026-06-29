<template>
  <div class="matrix-square-bracket" :style="rootStyle">
    <div class="matrix-row">
      <!-- 左括号 SVG (方括号 [ ) -->
      <div class="bracket-svg left" :style="{ width: bracketWidth }">
        <svg
          :width="bracketWidthNum"
          :height="svgHeight"
          viewBox="0 0 40 100"
          preserveAspectRatio="none"
          :style="{ stroke: bracketColor }"
        >
          <!-- 绘制 [ ： 顶部横线 + 左侧竖线 + 底部横线 -->
          <path
            d="M 32 4 L 8 4 C 6 4, 4 6, 4 8 L 4 92 C 4 94, 6 96, 8 96 L 32 96"
            :stroke="bracketColor"
            :stroke-width="strokeWidth"
            fill="none"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <!-- 可选：中间稍微内收的细微曲线（提高印刷感）-->
        </svg>
      </div>

      <!-- 矩阵网格 -->
      <div ref="matrixGrid" class="matrix-grid" :style="gridStyle">
        <div v-for="(cell, idx) in flattenedMatrix" :key="idx" class="matrix-cell" :style="cellStyle">
          {{ cell }}
        </div>
      </div>

      <!-- 右括号 SVG (方括号 ] ) -->
      <div class="bracket-svg right" :style="{ width: bracketWidth }">
        <svg
          :width="bracketWidthNum"
          :height="svgHeight"
          viewBox="0 0 40 100"
          preserveAspectRatio="none"
          :style="{ stroke: bracketColor }"
        >
          <!-- 绘制 ] ： 顶部横线 + 右侧竖线 + 底部横线 -->
          <path
            d="M 8 4 L 32 4 C 34 4, 36 6, 36 8 L 36 92 C 36 94, 34 96, 32 96 L 8 96"
            :stroke="bracketColor"
            :stroke-width="strokeWidth"
            fill="none"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "MatrixSquareBracket",
  props: {
    matrix: {
      type: Array,
      default: () => [
        [0.31, 0.51, 0],
        [0.22, 0.688, 0.577],
        [0, 0, 1],
      ],
    },
    precision: { type: Number, default: 3 },
    // 深色主题开关
    darkTheme: { type: Boolean, default: true },
    // 自定义样式
    fontSize: { type: String, default: "1rem" },
    textColor: { type: String, default: "" },
    bracketColor: { type: String, default: "" },
    strokeWidth: { type: Number, default: 2.5 },
    bracketWidth: { type: String, default: "24px" },
    verticalOverflow: { type: Number, default: 16 }, // 上下超出像素
    cellPadding: { type: String, default: "10px 14px" },
    cellGap: { type: String, default: "6px 10px" },
    matrixBg: { type: String, default: "" },
    matrixRadius: { type: String, default: "16px" },
    fontFamily: {
      type: String,
      default: 'ui-monospace, "SF Mono", "Cascadia Code", monospace',
    },
    textAlign: { type: String, default: "center" },
  },
  data() {
    return {
      gridHeight: 0,
      svgHeight: 100,
      resizeObserver: null,
    };
  },
  computed: {
    formattedMatrix() {
      const rows = this.matrix.slice(0, 3);
      const result = [];
      for (let i = 0; i < 3; i++) {
        const row = rows[i] || [];
        const newRow = [];
        for (let j = 0; j < 3; j++) {
          let val = j < row.length ? row[j] : 0;
          if (typeof val !== "number") val = 0;
          newRow.push(this.formatNumber(val));
        }
        result.push(newRow);
      }
      return result;
    },
    flattenedMatrix() {
      return this.formattedMatrix.flat();
    },
    rootStyle() {
      return {
        fontFamily: this.fontFamily,
        display: "inline-block",
      };
    },
    gridStyle() {
      let bg = this.matrixBg;
      if (!bg) {
        bg = this.darkTheme ? "#1e293b" : "#f8fafc";
      }
      return {
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(70px, auto))",
        gap: this.cellGap,
        backgroundColor: bg,
        borderRadius: this.matrixRadius,
        padding: "12px 8px",
        boxShadow: this.darkTheme ? "0 4px 12px rgba(0,0,0,0.3)" : "0 1px 3px rgba(0,0,0,0.05)",
      };
    },
    cellStyle() {
      let color = this.textColor;
      if (!color) {
        color = this.darkTheme ? "#e2e8f0" : "#1e293b";
      }
      return {
        padding: this.cellPadding,
        textAlign: this.textAlign,
        fontSize: this.fontSize,
        color: color,
        whiteSpace: "nowrap",
        transition: "background 0.15s",
        borderRadius: "8px",
      };
    },
    bracketColorFinal() {
      if (this.bracketColor) return this.bracketColor;
      return this.darkTheme ? "#94a3b8" : "#334155";
    },
    bracketWidthNum() {
      const match = this.bracketWidth.match(/\d+/);
      return match ? parseInt(match[0]) : 24;
    },
  },
  watch: {
    gridHeight: {
      handler() {
        if (this.gridHeight > 0) {
          this.svgHeight = this.gridHeight + this.verticalOverflow * 2;
        }
      },
      immediate: true,
    },
  },
  mounted() {
    this.initResizeObserver();
    this.updateHeight();
  },
  beforeDestroy() {
    if (this.resizeObserver) this.resizeObserver.disconnect();
  },
  methods: {
    formatNumber(value) {
      if (isNaN(value)) return "0";
      const fixed = value.toFixed(this.precision);
      let trimmed = fixed.replace(/(\.?0+)$/, "");
      if (trimmed === "" || trimmed === "-") trimmed = "0";
      return trimmed;
    },
    initResizeObserver() {
      const gridEl = this.$refs.matrixGrid;
      if (!gridEl) return;
      this.resizeObserver = new ResizeObserver(() => this.updateHeight());
      this.resizeObserver.observe(gridEl);
    },
    updateHeight() {
      const gridEl = this.$refs.matrixGrid;
      if (gridEl) this.gridHeight = gridEl.offsetHeight;
    },
  },
};
</script>

<style lang="less" scoped>
.matrix-square-bracket {
  display: inline-block;
  vertical-align: middle;
}

.matrix-row {
  display: flex;
  align-items: center;
  gap: 4px;
}

.bracket-svg {
  display: flex;
  align-items: center;
  svg {
    display: block;
    width: 100%;
    height: auto;
  }
}

.matrix-cell {
  background: rgba(255, 255, 255, 0.03);
  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
}
</style>
