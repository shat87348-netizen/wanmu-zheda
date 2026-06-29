<template>
  <div class="image-annotation-canvas" ref="container" :style="containerStyle">
    <canvas ref="canvas" @click="handleCanvasClick"></canvas>
    <div v-if="imageLoading" class="overlay-message">加载图像中...</div>
    <div v-if="imageError" class="overlay-message error">图像加载失败，请检查URL</div>
  </div>
</template>

<script>
export default {
  name: "ImageAnnotationCanvas",
  props: {
    src: { type: String, required: true },
    annotations: { type: Array, default: () => [] },
    // 坐标格式：xyxy 或 xywh（基于图像真实尺寸）
    boxFormat: {
      type: String,
      default: "xyxy",
      validator: v => ["xyxy", "xywh"].includes(v),
    },
    // 显隐控制
    showBoxes: { type: Boolean, default: true },
    showLabels: { type: Boolean, default: true },
    // 样式参数
    boxColor: { type: String, default: "red" },
    borderWidth: { type: Number, default: 2 },
    labelBgColor: { type: String, default: "#e3493a" },
    labelFontColor: { type: String, default: "#FFFFFF" },
    labelFontSize: { type: Number, default: 14 },
    labelPadding: { type: Number, default: 4 },
    boxFill: { type: Boolean, default: false },
    // 外部容器尺寸（若不传则自动获取父容器实际尺寸）
    containerWidth: { type: Number, default: null },
    containerHeight: { type: Number, default: null },
    // 背景颜色（空白区域）
    backgroundColor: { type: String, default: "rgb(36 43 53)" }, //#1e1e2f
  },
  data() {
    return {
      imgElement: null,
      imageLoaded: false,
      imageLoading: false,
      imageError: false,
      imgNaturalWidth: 0,
      imgNaturalHeight: 0,
      // 图片在画布中的绘制区域（用于 contain 适配）
      imgDrawX: 0,
      imgDrawY: 0,
      imgDrawW: 0,
      imgDrawH: 0,
      // 画布实际像素尺寸（等于容器尺寸）
      canvasWidth: 0,
      canvasHeight: 0,
      resizeObserver: null,
      selectedIndex: null,
    };
  },
  computed: {
    containerStyle() {
      if (this.containerWidth && this.containerHeight) {
        return {
          width: `${this.containerWidth}px`,
          height: `${this.containerHeight}px`,
        };
      }
      return {};
    },
  },
  watch: {
    src: {
      handler: "loadImage",
      immediate: true,
    },
    annotations: {
      deep: true,
      handler() {
        // 标注数据变化时，清除选中状态
        this.selectedIndex = null;
        this.drawCanvas();
      },
    },
    boxFormat: "drawCanvas",
    showBoxes: "drawCanvas",
    showLabels: "drawCanvas",
    boxColor: "drawCanvas",
    borderWidth: "drawCanvas",
    labelBgColor: "drawCanvas",
    labelFontColor: "drawCanvas",
    labelFontSize: "drawCanvas",
    labelPadding: "drawCanvas",
    boxFill: "drawCanvas",
    containerWidth: "updateCanvasSize",
    containerHeight: "updateCanvasSize",
  },
  mounted() {
    this.initResizeObserver();
    window.addEventListener("resize", this.handleResize);
  },
  beforeDestroy() {
    if (this.resizeObserver) this.resizeObserver.disconnect();
    window.removeEventListener("resize", this.handleResize);
  },
  methods: {
    // 初始化 ResizeObserver 监听容器尺寸变化
    initResizeObserver() {
      const container = this.$refs.container;
      if (!container) return;
      if (window.ResizeObserver) {
        this.resizeObserver = new ResizeObserver(() => {
          this.updateCanvasSize();
        });
        this.resizeObserver.observe(container);
      } else {
        // 降级方案：监听 window resize 已存在，此处无需额外处理
      }
    },
    // 更新画布尺寸（基于外部容器实际大小）
    updateCanvasSize() {
      if (!this.imageLoaded) return;
      const container = this.$refs.container;
      let width = this.containerWidth;
      let height = this.containerHeight;
      if (!width || !height) {
        // 如果未传入，则从父容器获取实际尺寸
        width = container.clientWidth;
        height = container.clientHeight;
      }
      if (width <= 0 || height <= 0) return;
      this.canvasWidth = width;
      this.canvasHeight = height;
      // 设置 canvas 的实际像素尺寸与 CSS 一致，避免缩放模糊
      const canvas = this.$refs.canvas;
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      // 计算图片的 contain 绘制区域
      this.calculateDrawRegion();
      this.drawCanvas();
    },
    // 计算图片在画布中的绘制区域（保持完整比例，居中显示）
    calculateDrawRegion() {
      const imgW = this.imgNaturalWidth;
      const imgH = this.imgNaturalHeight;
      const canvasW = this.canvasWidth;
      const canvasH = this.canvasHeight;
      if (imgW === 0 || imgH === 0 || canvasW === 0 || canvasH === 0) return;
      const scaleW = canvasW / imgW;
      const scaleH = canvasH / imgH;
      const scale = Math.min(scaleW, scaleH); // contain 模式
      this.imgDrawW = imgW * scale;
      this.imgDrawH = imgH * scale;
      this.imgDrawX = (canvasW - this.imgDrawW) / 2;
      this.imgDrawY = (canvasH - this.imgDrawH) / 2;
    },
    // 加载图片
    loadImage() {
      if (!this.src) return;
      this.imageLoading = true;
      this.imageError = false;
      this.imageLoaded = false;
      // 重置选中状态
      this.selectedIndex = null;
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.onload = () => {
        this.imgElement = img;
        this.imgNaturalWidth = img.naturalWidth;
        this.imgNaturalHeight = img.naturalHeight;
        this.imageLoaded = true;
        this.imageLoading = false;
        this.updateCanvasSize(); // 触发尺寸计算和绘制
      };
      img.onerror = () => {
        this.imageLoading = false;
        this.imageError = true;
        console.error("图片加载失败:", this.src);
      };
      img.src = this.src;
    },
    handleResize() {
      if (this.imageLoaded) this.updateCanvasSize();
    },
    // 将标注 bbox 统一转为原始图像上的 xyxy 绝对坐标
    getNormalizedBbox(annotation) {
      const { bbox, bboxType = this.boxFormat } = annotation;
      if (!bbox || bbox.length !== 4) return null;
      let x1, y1, x2, y2;
      if (bboxType === "xyxy") {
        [x1, y1, x2, y2] = bbox;
      } else if (bboxType === "xywh") {
        const [x, y, w, h] = bbox;
        x1 = x;
        y1 = y;
        x2 = x + w;
        y2 = y + h;
      } else {
        return null;
      }
      if (x1 > x2) [x1, x2] = [x2, x1];
      if (y1 > y2) [y1, y2] = [y2, y1];
      return { x1, y1, x2, y2 };
    },
    // 绘制图像、矩形框和标签
    drawCanvas() {
      if (!this.imageLoaded || !this.canvasWidth || !this.canvasHeight) return;
      const canvas = this.$refs.canvas;
      const ctx = canvas.getContext("2d");
      // 清空并绘制背景色
      ctx.fillStyle = this.backgroundColor;
      ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);
      // 绘制图片（居中，contain）
      ctx.drawImage(this.imgElement, this.imgDrawX, this.imgDrawY, this.imgDrawW, this.imgDrawH);
      // 坐标映射：原始图片坐标 -> 画布坐标
      const scaleX = this.imgDrawW / this.imgNaturalWidth;
      const scaleY = this.imgDrawH / this.imgNaturalHeight;
      const offsetX = this.imgDrawX;
      const offsetY = this.imgDrawY;

      for (let i = 0; i < this.annotations.length; i++) {
        const ann = this.annotations[i];
        const bboxRaw = this.getNormalizedBbox(ann);
        if (!bboxRaw) continue;
        const { x1, y1, x2, y2 } = bboxRaw;
        // 映射到画布坐标
        const canvasX1 = x1 * scaleX + offsetX;
        const canvasY1 = y1 * scaleY + offsetY;
        const canvasX2 = x2 * scaleX + offsetX;
        const canvasY2 = y2 * scaleY + offsetY;
        const rectW = canvasX2 - canvasX1;
        const rectH = canvasY2 - canvasY1;
        if (rectW <= 0 || rectH <= 0) continue;

        // 判断当前标注是否为选中状态
        const isSelected = this.selectedIndex === i;

        // 如果需要填充且当前框被选中 → 先填充（半透明，可看到图像）
        if (this.boxFill && isSelected) {
          ctx.save();
          ctx.fillStyle = this.labelBgColor;
          ctx.fillRect(canvasX1, canvasY1, rectW, rectH);
          ctx.restore();
        }

        // 绘制矩形框
        if (this.showBoxes) {
          ctx.save();
          ctx.strokeStyle = this.boxColor;
          ctx.lineWidth = this.borderWidth;
          ctx.strokeRect(canvasX1, canvasY1, rectW, rectH);
          ctx.restore();
        }

        // 绘制标签
        if (this.showLabels && ann.label) {
          const { confidence, label } = ann;
          const text = confidence ? `${label} (${(confidence * 100).toFixed(1)}%)` : label;
          this.drawLabel(ctx, text, canvasX1, canvasY1, rectW, rectH);
        }
      }
    },
    // 绘制单个标签（自动避开画布边缘）
    drawLabel(ctx, text, rectX, rectY, rectW, rectH) {
      ctx.save();
      ctx.font = `${this.labelFontSize}px sans-serif`;
      const textWidth = ctx.measureText(text).width;
      const textHeight = this.labelFontSize;
      const bgWidth = textWidth + this.labelPadding * 2;
      const bgHeight = textHeight + this.labelPadding * 2;
      let bgX = rectX;
      let bgY = rectY - bgHeight;
      if (bgY < 0) bgY = rectY + rectH;
      // 边界修正，确保标签不超出画布
      if (bgX + bgWidth > this.canvasWidth) bgX = this.canvasWidth - bgWidth;
      if (bgX < 0) bgX = 0;
      if (bgY + bgHeight > this.canvasHeight) bgY = this.canvasHeight - bgHeight;
      if (bgY < 0) bgY = 0;
      ctx.fillStyle = this.labelBgColor;
      ctx.fillRect(bgX, bgY, bgWidth, bgHeight);
      ctx.fillStyle = this.labelFontColor;
      ctx.fillText(text, bgX + this.labelPadding, bgY + this.labelPadding + textHeight * 0.8);
      ctx.restore();
    },
    // 点击检测：更新选中状态并触发事件
    handleCanvasClick(e) {
      if (!this.imageLoaded) return;
      const canvas = this.$refs.canvas;
      const rect = canvas.getBoundingClientRect();
      // 计算鼠标在 canvas 实际像素坐标中的位置
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      let mouseX = (e.clientX - rect.left) * scaleX;
      let mouseY = (e.clientY - rect.top) * scaleY;
      mouseX = Math.min(Math.max(0, mouseX), canvas.width);
      mouseY = Math.min(Math.max(0, mouseY), canvas.height);
      // 转换为原始图像坐标（相对于图片区域）
      const imgX = (mouseX - this.imgDrawX) / (this.imgDrawW / this.imgNaturalWidth);
      const imgY = (mouseY - this.imgDrawY) / (this.imgDrawH / this.imgNaturalHeight);
      // 如果点击位置不在图片显示区域内，清空选中并重绘
      if (imgX < 0 || imgX > this.imgNaturalWidth || imgY < 0 || imgY > this.imgNaturalHeight) {
        if (this.selectedIndex !== null) {
          this.selectedIndex = null;
          this.drawCanvas();
        }
        return;
      }

      let hitIndex = null;
      // 倒序遍历，优先选中上层标注（视觉上后绘制的在上层，但我们的绘制顺序是按数组顺序，所以倒序检测符合直觉）
      for (let i = this.annotations.length - 1; i >= 0; i--) {
        const ann = this.annotations[i];
        const bboxRaw = this.getNormalizedBbox(ann);
        if (!bboxRaw) continue;
        const { x1, y1, x2, y2 } = bboxRaw;
        if (imgX >= x1 && imgX <= x2 && imgY >= y1 && imgY <= y2) {
          hitIndex = i;
          break;
        }
      }

      // 更新选中状态（如果点击的标注与当前选中相同，则保持不变；否则更新）
      if (hitIndex !== null) {
        if (this.selectedIndex !== hitIndex) {
          this.selectedIndex = hitIndex;
          this.drawCanvas();
        }
      } else {
        // 点击到空白区域，清除选中状态
        if (this.selectedIndex !== null) {
          this.selectedIndex = null;
          this.drawCanvas();
        }
      }

      // 触发外部事件，传递点击的标注信息（即使相同标注再次点击也触发）
      if (hitIndex !== null) {
        this.$emit("annotation-click", { annotation: this.annotations[hitIndex], index: hitIndex });
      } else {
        // 可选：点击空白区域也触发事件，传入 null
        this.$emit("annotation-click", null);
      }
    },
  },
};
</script>

<style lang="less" scoped>
.image-annotation-canvas {
  width: 100%;
  height: 100%;
  position: relative;
  display: inline-block;
  background: #1e1e2f;
  overflow: hidden; // 防止画布超出容器
  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
  .overlay-message {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: rgba(0, 0, 0, 0.7);
    color: #fff;
    padding: 8px 16px;
    border-radius: 4px;
    font-size: 14px;
    pointer-events: none;
    white-space: nowrap;
    &.error {
      background: rgba(220, 53, 69, 0.9);
    }
  }
}
</style>
