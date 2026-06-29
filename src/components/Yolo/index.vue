<!-- components/AnnotationCanvas.vue -->
<template>
  <div class="annotation-container" ref="container">
    <!-- 图像容器 -->
    <div class="image-container">
      <img
        ref="image"
        :src="imageUrl"
        :style="imageStyle"
        @load="onImageLoad"
        @error="onImageError"
        crossorigin="anonymous"
      />
    </div>

    <!-- 标注画布 -->
    <canvas
      ref="canvas"
      class="canvas-layer main-canvas"
      @mousedown="onMouseDown"
      @mousemove="onMouseMove"
      @mouseup="onMouseUp"
    ></canvas>

    <!-- 临时绘制层-->
    <canvas
      v-if="editable && isDrawing"
      ref="tempCanvas"
      class="canvas-layer temp-canvas"
      :width="containerSize.width"
      :height="containerSize.height"
    ></canvas>
    <!-- 当前操作提示 -->
    <div v-if="editable && isDrawing" class="drawing-hint">
      绘制标记框: {{ Math.abs(currentX - dragStart.x) }} ×
      {{ Math.abs(currentY - dragStart.y) }}
    </div>
  </div>
</template>

<script>
import { CoordinateManager, ImageRenderer } from "@/utils/core";
export default {
  name: "AnnotationCanvas",

  props: {
    imageUrl: {
      type: String,
      required: true,
    },
    annotations: {
      type: Array,
      default: () => [],
    },
    options: {
      type: Object,
      default: () => ({}),
    },
    editable: {
      type: Boolean,
      default: false,
    },
    availableClasses: {
      type: Array,
      default: () => [],
    },
    displayAnnotations: {
      type: Array,
      default: () => [],
    },
    viewFilterClass: {
      type: String,
      default: "none",
    },
    activeAnnotation: {
      type: Object,
      default: () => ({}),
    },
    selectedClass: {
      type: String,
      required: "",
    },
  },

  data() {
    return {
      coordinateManager: null,
      renderer: null,
      displayParams: null,
      selectedAnnotation: null,
      isDragging: false,

      // 绘图状态
      isDrawing: false,
      currentX: 0,
      currentY: 0,
      mouseX: 0,
      mouseY: 0,

      dragStart: { x: 0, y: 0 },
      containerSize: { width: 0, height: 0 },
    };
  },

  computed: {
    modeText() {
      return !this.editable ? "查看模式" : "标记模式";
    },

    operationHint() {
      if (!this.editable) {
        return this.viewFilterClass === "all"
          ? "点击筛选按钮查看特定类型的标记"
          : `当前仅显示${this.currentFilterLabel}类标记`;
      } else {
        return "拖拽创建新标记，双击列表项可编辑 L拖拽 > 移动标注  Ctrl+单击 > 删除标注";
      }
    },
    currentFilterLabel() {
      if (this.viewFilterClass === "all") return "全部";
      const cls = this.availableClasses.find(c => c.name === this.viewFilterClass);
      return cls ? cls.label : this.viewFilterClass;
    },

    imageWidth() {
      return this.displayParams ? this.displayParams.naturalWidth : 0;
    },

    imageHeight() {
      return this.displayParams ? this.displayParams.naturalHeight : 0;
    },

    imageStyle() {
      const strategy = this.options.strategy || "contain";
      return {
        width: "100%",
        height: "100%",
        "object-fit": strategy,
      };
    },

    showInstructions() {
      return this.editable && this.annotations.length > 0;
    },
    // 两个画布共享相同的样式
    canvasStyle() {
      const { width, height } = this.containerSize;
      if (!width || !height) {
        return {};
      }
      return {
        width: `${width}px`,
        height: `${height}px`,
      };
    },
  },

  mounted() {
    this.init();
    this.setupResizeObserver();
  },

  beforeUnmount() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  },

  methods: {
    init() {
      // 初始化坐标管理器
      this.coordinateManager = new CoordinateManager({
        strategy: this.options.strategy || "contain",
      });

      // 初始化渲染器
      this.renderer = new ImageRenderer({
        getColor: this.getClassColor,
        lineWidth: this.options.lineWidth,
        strokeStyle: this.options.strokeColor,
        showLabel: this.options.showLabels !== false,
      });

      // 获取容器尺寸
      this.updateContainerSize();
    },

    setupResizeObserver() {
      if (typeof ResizeObserver !== "undefined") {
        this.resizeObserver = new ResizeObserver(() => {
          this.updateContainerSize();
          this.render();
        });

        if (this.$refs.container) {
          this.resizeObserver.observe(this.$refs.container);
        }
      }
    },

    updateContainerSize() {
      const container = this.$refs.container;
      if (!container) return;

      this.containerSize = {
        width: container.clientWidth,
        height: container.clientHeight,
      };
    },

    onImageLoad() {
      const image = this.$refs.image;

      if (!image || !this.coordinateManager) {
        return;
      }

      // 计算显示参数
      this.displayParams = this.coordinateManager.calculateDisplayParams(this.containerSize, image);

      // 渲染
      this.render();

      // 通知父组件
      this.$emit("image-loaded", {
        image,
        displayParams: this.displayParams,
      });
    },

    onImageError(error) {
      this.$emit("image-error", error);
    },

    render() {
      if (!this.$refs.canvas || !this.$refs.image || !this.displayParams) {
        return;
      }

      // 渲染图像到Canvas
      const { ctx } = this.renderer.renderImageToCanvas(this.$refs.image, this.$refs.canvas, this.displayParams);

      // 绘制标注
      this.renderer.drawAnnotations(ctx, this.annotations, this.displayParams);

      // 高亮选中的标注
      if (this.selectedAnnotation) {
        this.highlightSelectedAnnotation(ctx);
      }
    },

    highlightSelectedAnnotation(ctx) {
      const displayBox = this.coordinateManager.normalizeToDisplay(this.selectedAnnotation, this.displayParams);

      // 绘制高亮边框
      ctx.strokeStyle = "#00FF00";
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(displayBox.x, displayBox.y, displayBox.width, displayBox.height);
      ctx.setLineDash([]);

      const corners = [
        { x: displayBox.x, y: displayBox.y }, // 左上
        { x: displayBox.x + displayBox.width, y: displayBox.y }, // 右上
        { x: displayBox.x, y: displayBox.y + displayBox.height }, // 左下
        {
          x: displayBox.x + displayBox.width,
          y: displayBox.y + displayBox.height,
        }, // 右下
      ];
      const color = this.getClassColor(this.selectedAnnotation.class);
      ctx.fillStyle = "white";
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;

      corners.forEach(corner => {
        ctx.beginPath();
        ctx.arc(corner.x, corner.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    },

    onMouseDown(event) {
      const rect = this.$refs.canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      // 检查是否点击了标注
      this.selectedAnnotation = this.findAnnotationAtPoint(x, y);
      this.$emit("annotation-selected", this.selectedAnnotation);

      if (!this.editable || !this.displayParams) return;

      if (this.selectedAnnotation) {
        if (event.ctrlKey || event.metaKey) {
          // Ctrl+点击：删除标注
          this.$emit("annotation-delete", this.selectedAnnotation);
          this.selectedAnnotation = null;
        } else {
          // 开始拖拽
          this.mouseX = Math.round(x);
          this.mouseY = Math.round(y);
          this.isDragging = true;
          this.dragStart = { x, y };
        }
      } else {
        // 开始绘制新标记
        this.isDrawing = true;
        this.dragStart = { x, y };
        this.currentX = x;
        this.currentY = y;
        this.mouseX = Math.round(x);
        this.mouseY = Math.round(y);
        if (this.options.allowCreate) {
          this.drawTempRectangle(x, y, 1, 1);
        }
      }
    },

    onMouseMove(event) {
      if (!this.editable) return;

      if (!this.isDragging && !this.isDrawing) {
        return;
      }

      const rect = this.$refs.canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      const deltaX = x - this.dragStart.x;
      const deltaY = y - this.dragStart.y;
      this.mouseX = Math.round(x);
      this.mouseY = Math.round(y);
      if (this.isDragging) {
        // 更新标注位置
        const updatedAnnotation = this.moveAnnotation(this.selectedAnnotation, deltaX, deltaY);
        // 通知父组件
        this.$emit("annotation-update", {
          original: this.selectedAnnotation,
          updated: { ...this.selectedAnnotation, ...updatedAnnotation },
        });
        Object.assign(this.selectedAnnotation, updatedAnnotation);
        // this.selectedAnnotation = updatedAnnotation;
      }

      if (this.isDrawing) {
        this.currentX = x;
        this.currentY = y;
        this.drawTempRectangle(this.dragStart.x, this.dragStart.y, deltaX, deltaY);
      }

      // 重新渲染
      this.render();
    },

    onMouseUp() {
      if (this.editable) {
        if (this.isDragging) {
          this.isDragging = false;
        }
        if (this.isDrawing) {
          this.isDrawing = false;
          const { x: drawingStartX, y: drawingStartY } = this.dragStart;
          const width = Math.abs(this.currentX - drawingStartX);
          const height = Math.abs(this.currentY - drawingStartY);
          if (width > 10 && height > 10) {
            this.createAnnotationAtPoint(drawingStartX, drawingStartY, width, height);
          }
        }
        this.render();
        // 清除临时画布
        this.clearTempCanvas();
      }
    },

    findAnnotationAtPoint(x, y) {
      for (const annotation of this.annotations) {
        // 后端数据没有归一化，这里把显示坐标转换为归一化坐标
        const { naturalWidth, naturalHeight } = this.displayParams;
        const { x_center_norm, y_center_norm, width_norm, height_norm } = annotation;
        const normAnnotation = this.coordinateManager.originalToYOLONormalized(
          x_center_norm,
          y_center_norm,
          width_norm,
          height_norm,
          naturalWidth,
          naturalHeight
        );
        const displayBox = this.coordinateManager.normalizeToDisplay(normAnnotation, this.displayParams);
        // ---归一化 end
        // const displayBox = this.coordinateManager.normalizeToDisplay(annotation, this.displayParams);

        if (
          x >= displayBox.x &&
          x <= displayBox.x + displayBox.width &&
          y >= displayBox.y &&
          y <= displayBox.y + displayBox.height
        ) {
          return annotation;
        }
      }
      return null;
    },

    createAnnotationAtPoint(x, y, width = 100, height = 100) {
      // 将显示坐标转换为归一化坐标
      const normalizedBox = this.coordinateManager.displayToNormalize(
        {
          x: x - width / 2, // 默认宽度100px
          y: y - height / 2, // 默认高度100px
          width: width,
          height: height,
        },
        this.displayParams
      );
      this.$emit("annotation-create", {
        ...normalizedBox,
        label: this.selectedClass || "新建标注",
      });
    },

    moveAnnotation(annotation, deltaX, deltaY) {
      // 将归一化坐标转换为显示坐标
      const displayBox = this.coordinateManager.normalizeToDisplay(annotation, this.displayParams);

      // 更新显示坐标
      const updatedDisplayBox = {
        ...displayBox,
        x: displayBox.x + deltaX,
        y: displayBox.y + deltaY,
      };

      // 转换回归一化坐标
      return this.coordinateManager.displayToNormalize(updatedDisplayBox, this.displayParams);
    },

    drawTempRectangle(x, y, width, height) {
      const tempCanvas = this.$refs.tempCanvas;
      if (!tempCanvas) return;

      const ctx = tempCanvas.getContext("2d");
      ctx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
      const color = this.getClassColor(this.selectedClass);
      // 绘制半透明填充
      ctx.fillStyle = color + "40";
      ctx.fillRect(x, y, width, height);

      // 绘制边框
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);
      ctx.strokeRect(x, y, width, height);
      ctx.setLineDash([]);
    },

    clearTempCanvas() {
      const tempCanvas = this.$refs.tempCanvas;
      if (tempCanvas) {
        const ctx = tempCanvas.getContext("2d");
        ctx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
      }
    },

    getClassLabel(className) {
      const cls = this.availableClasses.find(c => c.name === className);
      return cls ? cls.label : className;
    },

    getClassColor(className) {
      const cls = this.availableClasses.find(c => c.name === className);
      return cls ? cls.color : "red";
    },

    // 公开方法：重新渲染
    refresh() {
      this.render();
    },

    // 公开方法：获取Canvas上下文
    getCanvasContext() {
      return this.$refs.canvas?.getContext("2d");
    },

    // 公开方法：获取显示参数
    getDisplayParams() {
      return this.displayParams;
    },
  },

  watch: {
    activeAnnotation: {
      handler(vewVal) {
        this.selectedAnnotation = vewVal;
        this.render();
      },
      deep: true,
    },
    annotations: {
      handler() {
        this.render();
      },
      deep: true,
    },

    imageUrl() {
      this.selectedAnnotation = null;
      this.isDragging = false;
    },

    options: {
      handler() {
        this.init();
        this.render();
      },
      deep: true,
    },
  },
};
</script>

<style scoped>
.annotation-container {
  flex: 1;
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 100%;
}

.image-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.canvas-layer {
  position: absolute;
  top: 0;
  left: 0;
  background-color: transparent; /* 完全透明 */
  pointer-events: none;
}

/* 主画布在下方，临时画布在上方 */
.main-canvas {
  z-index: 1;
  /* background: #1aa5c4; */
  pointer-events: auto;
  cursor: crosshair;
}

.temp-canvas {
  z-index: 2;
  /* border: 2px solid red; */
}

.instructions {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 10px;
  border-radius: 5px;
  font-size: 12px;
}

.instruction-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
}

.instruction-item:last-child {
  margin-bottom: 0;
}

.key {
  font-weight: bold;
  margin-right: 10px;
}

.desc {
  opacity: 0.8;
}
</style>
