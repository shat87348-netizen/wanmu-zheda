<template>
  <div class="matrix-display" :class="[`bracket-${bracket}`]" :style="containerStyle">
    <!-- 遍历每一行 -->
    <div
      v-for="(row, rowIndex) in normalizedData"
      :key="rowIndex"
      class="matrix-row"
      :class="{
        'first-row': rowIndex === 0,
        'last-row': rowIndex === rowCount - 1,
      }"
    >
      <!-- 左括号 -->
      <span class="bracket left-bracket">{{ leftBracketChar(rowIndex) }}</span>

      <!-- 行内单元格容器 -->
      <div class="row-cells" :style="rowCellsStyle">
        <div v-for="(cell, colIndex) in row" :key="colIndex" class="matrix-cell" :style="cellStyle">
          {{ formatCell(cell) }}
        </div>
      </div>

      <!-- 右括号 -->
      <span class="bracket right-bracket">{{ rightBracketChar(rowIndex) }}</span>
    </div>
  </div>
</template>

<script>
export default {
  name: "MatrixDisplay",
  props: {
    // 二维数组，如 [[1,2,3],[4,5,6]]
    data: {
      type: Array,
      required: true,
      validator: val => {
        if (!Array.isArray(val)) return false;
        // 至少需要一行
        if (val.length === 0) return false;
        // 检查每行是否为数组
        return val.every(row => Array.isArray(row));
      },
    },
    // 括号样式: 'square' (方括号) 或 'round' (圆括号)
    bracket: {
      type: String,
      default: "square",
      validator: val => ["square", "round"].includes(val),
    },
    // 单元格内容水平对齐
    align: {
      type: String,
      default: "right", // 数值矩阵通常右对齐
      validator: val => ["left", "center", "right"].includes(val),
    },
    // 单元格固定宽度（如 '60px'），默认根据内容自适应
    cellWidth: {
      type: String,
      default: "auto",
    },
    // 单元格高度（通常与行高配合）
    cellHeight: {
      type: String,
      default: "auto",
    },
    // 单元格内边距（左右）
    cellPadding: {
      type: String,
      default: "0.5em",
    },
    // 括号字体大小（通常与单元格字体一致或略大）
    bracketFontSize: {
      type: String,
      default: "1.2em",
    },
    // 自定义容器样式（内联样式对象或 class）
    containerStyle: {
      type: [Object, String],
      default: () => ({}),
    },
  },
  computed: {
    // 规范化数据：确保所有行存在，缺失的填充空字符串或 null
    normalizedData() {
      return this.data.map(row => row.map(cell => cell ?? "")); // 将 null/undefined 转为空字符串
    },
    rowCount() {
      return this.normalizedData.length;
    },
    // 单元格样式
    cellStyle() {
      return {
        textAlign: this.align,
        width: this.cellWidth,
        height: this.cellHeight,
        paddingLeft: this.cellPadding,
        paddingRight: this.cellPadding,
        lineHeight: this.cellHeight !== "auto" ? this.cellHeight : "normal",
        fontWeight: 600,
      };
    },
    // 行内容器的样式（flex 布局）
    rowCellsStyle() {
      return {
        display: "flex",
        flexWrap: "nowrap",
        alignItems: "center",
      };
    },
  },
  methods: {
    formatNumberToFit(num, maxChars) {
      let str = num.toString();
      if (str.length <= maxChars) return str;
      // 尝试减少有效数字位数
      for (let precision = str.length - 3; precision > 0; precision--) {
        let candidate = num.toPrecision(precision);
        if (candidate.length <= maxChars) return candidate;
      }
      return num.toExponential(1); // 最后保底
    },

    // 格式化单元格显示（可扩展，比如处理数字精度）
    formatCell(value) {
      if (typeof value === "number") {
        return this.formatNumberToFit(value, 12);
      }
      return this.formatNumberToFit(Number(value), 12);
    },
    // 根据行索引获取左括号字符
    leftBracketChar(rowIndex) {
      const { bracket, rowCount } = this;
      if (bracket === "round") {
        return "(";
      } else {
        // square
        if (rowCount === 1) return "[";
        if (rowIndex === 0) return "⎡";
        if (rowIndex === rowCount - 1) return "⎣";
        return "⎢";
      }
    },
    // 根据行索引获取右括号字符
    rightBracketChar(rowIndex) {
      const { bracket, rowCount } = this;
      if (bracket === "round") {
        return ")";
      } else {
        if (rowCount === 1) return "]";
        if (rowIndex === 0) return "⎤";
        if (rowIndex === rowCount - 1) return "⎦";
        return "⎥";
      }
    },
  },
};
</script>

<style scoped>
.matrix-display {
  display: inline-block; /* 使矩阵整体宽度根据内容收缩 */
  font-family: "Courier New", monospace; /* 等宽字体有助于对齐 */
  line-height: 1.5;
  background-color: transparent;
}

.matrix-row {
  display: flex;
  align-items: center;
  white-space: nowrap;
}

.bracket {
  font-size: v-bind(bracketFontSize);
  line-height: 1;
  user-select: none; /* 禁止选中括号 */
  font-family: "Segoe UI", "Arial Unicode MS", sans-serif; /* 包含所需unicode字符的字体 */
}

.left-bracket {
  margin-right: 0.1em;
}

.right-bracket {
  margin-left: 0.1em;
}

/* 行内单元格容器 */
.row-cells {
  display: flex;
}

.matrix-cell {
  box-sizing: border-box;
  min-width: 2em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 可选：为方括号模式添加微调，使括号更协调 */
.bracket-square .left-bracket,
.bracket-square .right-bracket {
  font-weight: normal;
}

/* 若 bracketFontSize 较大，可微调垂直位置 */
.matrix-row.first-row .left-bracket,
.matrix-row.first-row .right-bracket {
  /* 可根据需要微调，例如垂直偏移 */
}

.matrix-row.last-row .left-bracket,
.matrix-row.last-row .right-bracket {
  /* 同上 */
}
</style>
