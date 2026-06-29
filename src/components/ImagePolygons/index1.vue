<template>
  <div class="image-polygons" ref="container">
    <canvas
      ref="canvas"
      @click="handleCanvasClick"
      :style="{ width: '100%', height: '100%', display: 'block' }"
    ></canvas>
  </div>
</template>

<script>
export default {
  name: "ImagePolygons",
  props: {
    imageSrc: { type: String, required: true },
    polygons: { type: Array, default: () => [] },
    showPolygons: { type: Boolean, default: true },
    polygonVisibility: { type: Object, default: () => ({}) },

    // 颜色参数
    borderColor: { type: String, default: "#ffffff" },
    fillColor: { type: String, default: "rgba(255,0,0,0.3)" },
    highlightFillColor: { type: String, default: null },
    highlightBorderColor: { type: String, default: null },

    // 标签参数
    showLabels: { type: Boolean, default: false },
    labelFont: { type: String, default: "14px sans-serif" },
    labelColor: { type: String, default: "#FFFFFF" },
    labelBackground: { type: String, default: "rgba(255, 255, 255, 0.7)" },
    labelGap: { type: Number, default: 2 },
  },
  data() {
    return {
      image: null,
      highlightedId: null,
      // 原始图片尺寸（真实尺寸）
      naturalWidth: 0,
      naturalHeight: 0,
      // 显示区域映射参数（图片在 canvas 上的绘制区域，用于坐标转换）
      displayRect: {
        x: 0, // 图片在 canvas 上的 x 偏移
        y: 0, // 图片在 canvas 上的 y 偏移
        width: 0, // 图片在 canvas 上的绘制宽度
        height: 0, // 图片在 canvas 上的绘制高度
        scale: 1, // 缩放比例（显示尺寸 / 原始尺寸）
      },
      resizeObserver: null,
    };
  },
  watch: {
    imageSrc: { handler: "loadImage", immediate: true },
    polygons: { handler: "draw", deep: true },
    showPolygons: "draw",
    polygonVisibility: { handler: "draw", deep: true },
    highlightedId: "draw",
    borderColor: "draw",
    fillColor: "draw",
    highlightFillColor: "draw",
    highlightBorderColor: "draw",
    showLabels: "draw",
    labelFont: "draw",
    labelColor: "draw",
    labelBackground: "draw",
    labelGap: "draw",
  },
  mounted() {
    // 监听容器尺寸变化，实现自适应
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => {
        this.updateDisplayAndDraw();
      });
      if (this.$refs.container) {
        this.resizeObserver.observe(this.$refs.container);
      }
    } else {
      // 降级方案：监听窗口 resize
      window.addEventListener("resize", this.handleResize);
    }
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    window.removeEventListener("resize", this.handleResize);
  },
  methods: {
    handleResize() {
      this.updateDisplayAndDraw();
    },

    // 更新显示区域映射并重绘
    updateDisplayAndDraw() {
      if (!this.image || !this.$refs.canvas) return;
      const container = this.$refs.container;
      if (!container) return;

      const containerWidth = container.clientWidth;
      const containerHeight = container.clientHeight;
      if (containerWidth === 0 || containerHeight === 0) return;

      // 设置 canvas 绘图表面尺寸 = 容器尺寸（避免 CSS 缩放导致的模糊，同时简化坐标映射）
      const canvas = this.$refs.canvas;
      canvas.width = containerWidth;
      canvas.height = containerHeight;

      // 计算图片适应容器（contain 模式，保持宽高比居中）
      const imgW = this.naturalWidth;
      const imgH = this.naturalHeight;
      if (imgW === 0 || imgH === 0) return;

      const containerRatio = containerWidth / containerHeight;
      const imgRatio = imgW / imgH;
      let drawWidth, drawHeight, offsetX, offsetY;

      if (imgRatio > containerRatio) {
        // 图片更宽，以容器宽度为准
        drawWidth = containerWidth;
        drawHeight = containerWidth / imgRatio;
        offsetX = 0;
        offsetY = (containerHeight - drawHeight) / 2;
      } else {
        // 图片更高，以容器高度为准
        drawHeight = containerHeight;
        drawWidth = containerHeight * imgRatio;
        offsetX = (containerWidth - drawWidth) / 2;
        offsetY = 0;
      }

      this.displayRect = {
        x: offsetX,
        y: offsetY,
        width: drawWidth,
        height: drawHeight,
        scale: drawWidth / imgW, // 缩放比例（统一用宽度比例，因为宽高等比）
      };

      console.log("this.displayRect", this.displayRect);
      this.draw();
    },

    // 将原始图片坐标转换为 canvas 显示坐标
    transformPoint(point) {
      const { x, y } = point;
      const { x: offsetX, y: offsetY, scale } = this.displayRect;
      return {
        x: offsetX + x * scale,
        y: offsetY + y * scale,
      };
    },

    // 批量转换多边形点集
    transformPoints(points) {
      if (!points || !points.length) return [];
      return points.map(p => this.transformPoint(p));
    },

    loadImage() {
      if (!this.imageSrc) return;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        this.image = img;
        this.naturalWidth = img.naturalWidth;
        this.naturalHeight = img.naturalHeight;
        // 图片加载完成后，根据当前容器尺寸更新显示区域并绘制
        this.$nextTick(() => {
          this.updateDisplayAndDraw();
        });
      };
      img.onerror = err => {
        console.error("图片加载失败", err);
      };
      img.src = this.imageSrc;
    },

    draw() {
      if (!this.image || !this.$refs.canvas) return;
      const canvas = this.$refs.canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const { displayRect } = this;

      // 清空并绘制图片（使用计算好的显示区域）
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(
        this.image,
        0,
        0,
        this.naturalWidth,
        this.naturalHeight,
        displayRect.x,
        displayRect.y,
        displayRect.width,
        displayRect.height
      );

      if (!this.showPolygons) return;

      // 绘制所有可见多边形（坐标转换后）
      this.getVisiblePolygons().forEach(polygon => {
        this.drawPolygon(ctx, polygon);
        if (this.shouldDrawLabel(polygon)) {
          this.drawLabel(ctx, polygon);
        }
      });
    },

    shouldDrawLabel(polygon) {
      return this.showLabels && polygon.showLabel !== false;
    },

    drawPolygon(ctx, polygon) {
      const { points, id } = polygon;
      if (!points || points.length < 3) return;

      // 转换坐标到当前 canvas 显示坐标系
      const transformedPoints = this.transformPoints(points);

      ctx.beginPath();
      ctx.moveTo(transformedPoints[0].x, transformedPoints[0].y);
      for (let i = 1; i < transformedPoints.length; i++) {
        ctx.lineTo(transformedPoints[i].x, transformedPoints[i].y);
      }
      ctx.closePath();

      const isHighlighted = id === this.highlightedId;
      let fillStyle;
      if (isHighlighted) {
        fillStyle =
          polygon.highlightFillColor ||
          this.highlightFillColor ||
          this.enhanceColor(this.getPolygonFillColor(polygon), 0.8);
      } else {
        fillStyle = this.getPolygonFillColor(polygon);
      }
      ctx.fillStyle = fillStyle;
      ctx.fill();

      let strokeStyle;
      if (isHighlighted) {
        strokeStyle = polygon.highlightBorderColor || this.highlightBorderColor || this.getPolygonBorderColor(polygon);
      } else {
        strokeStyle = this.getPolygonBorderColor(polygon);
      }
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 2;
      ctx.stroke();
    },

    getPolygonFillColor(polygon) {
      return polygon.fillColor || this.fillColor;
    },

    getPolygonBorderColor(polygon) {
      return polygon.borderColor || this.borderColor;
    },

    enhanceColor(color, targetAlpha) {
      const rgbaRegex = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*[\d.]+\s*)?\)$/;
      const match = color.match(rgbaRegex);
      if (match) {
        return `rgba(${match[1]}, ${match[2]}, ${match[3]}, ${targetAlpha})`;
      }
      const hex = color.replace("#", "");
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${targetAlpha})`;
    },

    // 绘制标签（基于转换后的多边形外接矩形）
    drawLabel(ctx, polygon) {
      const { points, label } = polygon;
      if (!label || !points || points.length === 0) return;

      // 获取转换后的点集
      const transformedPoints = this.transformPoints(points);
      // 计算转换后多边形的最小外接矩形
      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;
      transformedPoints.forEach(p => {
        minX = Math.min(minX, p.x);
        minY = Math.min(minY, p.y);
        maxX = Math.max(maxX, p.x);
        maxY = Math.max(maxY, p.y);
      });

      const centerX = (minX + maxX) / 2;
      const topY = minY; // 多边形顶部 Y 坐标（显示坐标系）

      // 获取间距（支持多边形独立覆盖）
      const gap = polygon.labelGap !== undefined ? polygon.labelGap : this.labelGap;

      ctx.font = polygon.labelFont || this.labelFont;
      const text = String(label);
      const metrics = ctx.measureText(text);
      const textWidth = metrics.width;
      const textHeight = parseInt(ctx.font, 10) || 12;

      const padding = 2;
      const bgWidth = textWidth + padding * 2;
      const bgHeight = textHeight + padding * 2;

      // 背景框位置：底部位于 topY - gap
      const bgBottomY = topY - gap;
      const bgTopY = bgBottomY - bgHeight;
      const bgLeftX = centerX - bgWidth / 2;

      // 绘制背景
      ctx.fillStyle = polygon.labelBackground || this.labelBackground;
      ctx.fillRect(bgLeftX, bgTopY, bgWidth, bgHeight);

      // 绘制文字（垂直居中）
      ctx.fillStyle = polygon.labelColor || this.labelColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, centerX, bgTopY + bgHeight / 2);
    },

    getVisiblePolygons() {
      return this.polygons.filter(p => {
        const visible = this.polygonVisibility[p.id];
        return visible !== false;
      });
    },

    handleCanvasClick(event) {
      if (!this.image || !this.showPolygons) return;

      const canvas = this.$refs.canvas;
      const rect = canvas.getBoundingClientRect();
      // 计算鼠标在 canvas 绘图表面上的坐标（canvas.width 与 CSS 宽一致，因为我们在 updateDisplayAndDraw 中设置了 canvas.width = containerWidth）
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const mouseX = (event.clientX - rect.left) * scaleX;
      const mouseY = (event.clientY - rect.top) * scaleY;

      const ctx = canvas.getContext("2d");
      const visiblePolygons = this.getVisiblePolygons();

      // 从后往前遍历，实现上层优先选中（保持原有逻辑）
      for (let i = visiblePolygons.length - 1; i >= 0; i--) {
        const polygon = visiblePolygons[i];
        const { points } = polygon;
        if (!points || points.length < 3) continue;

        // 使用转换后的点构建路径进行命中测试
        const transformedPoints = this.transformPoints(points);
        ctx.beginPath();
        ctx.moveTo(transformedPoints[0].x, transformedPoints[0].y);
        for (let j = 1; j < transformedPoints.length; j++) {
          ctx.lineTo(transformedPoints[j].x, transformedPoints[j].y);
        }
        ctx.closePath();

        if (ctx.isPointInPath(mouseX, mouseY)) {
          this.highlightedId = polygon.id;
          this.$emit("polygon-click", polygon);
          return;
        }
      }

      // 未命中任何多边形时，清除高亮并触发空事件
      if (this.highlightedId !== null) {
        this.highlightedId = null;
        this.$emit("polygon-click", null);
      }
    },
  },
};
</script>

<style scoped>
.image-polygons {
  display: inline-block;
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;
}
</style>
