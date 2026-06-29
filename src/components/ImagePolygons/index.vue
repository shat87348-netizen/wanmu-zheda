<template>
  <div class="image-polygons">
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
    fillColor: { type: String, default: "rgba(255,0,0,0.15)" },
    highlightFillColor: { type: String, default: null },
    highlightBorderColor: { type: String, default: null },

    // 标签参数
    showLabels: { type: Boolean, default: false },
    labelFont: { type: String, default: "14px sans-serif" },
    labelColor: { type: String, default: "#FFFFFF" },
    labelBackground: { type: String, default: "rgba(255, 255, 255, 0.7)" },
    // 标签与多边形顶部边缘的间距（像素），默认贴合无缝隙
    labelGap: { type: Number, default: 0 },
    // 标签水平对齐方式："center" 居中于多边形上方，"left" 与多边形左上角对齐
    labelAlign: { type: String, default: "center" },
  },
  data() {
    return {
      image: null,
      highlightedId: null,
      canvasWidth: 0,
      canvasHeight: 0,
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
    labelAlign: "draw",
  },
  mounted() {
    window.addEventListener("resize", this.handleResize);
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.handleResize);
  },
  methods: {
    handleResize() {},

    loadImage() {
      if (!this.imageSrc) return;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        this.image = img;
        const canvas = this.$refs.canvas;
        if (canvas) {
          canvas.width = img.width;
          canvas.height = img.height;
          this.canvasWidth = img.width;
          this.canvasHeight = img.height;
        }
        this.draw();
      };
      img.onerror = err => {
        console.error("图片加载失败", err);
      };
      img.src = this.imageSrc;
    },

    draw() {
      if (!this.image) return;
      const canvas = this.$refs.canvas;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(this.image, 0, 0, canvas.width, canvas.height);

      if (!this.showPolygons) return;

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
      // console.log("......", polygon);
      const { points, id } = polygon;
      if (!points || points.length < 3) return;

      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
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
      console.log("123112");
      return `rgba(${r}, ${g}, ${b}, ${targetAlpha})`;
    },

    // drawLabel(ctx, polygon) {
    //   const { points, label } = polygon;
    //   if (!label || !points || points.length === 0) return;

    //   // 计算多边形的最小外接矩形
    //   let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    //   points.forEach(p => {
    //     minX = Math.min(minX, p.x);
    //     minY = Math.min(minY, p.y);
    //     maxX = Math.max(maxX, p.x);
    //     maxY = Math.max(maxY, p.y);
    //   });

    //   // 标签位置：水平居中于矩形，垂直位于矩形上方（减去偏移量）
    //   const centerX = (minX + maxX) / 2;
    //   const labelY = minY - (polygon.labelOffsetY || this.labelOffsetY);

    //   // 设置字体样式
    //   ctx.font = polygon.labelFont || this.labelFont;
    //   ctx.textAlign = 'center';
    //   ctx.textBaseline = 'bottom'; // 使文字底部对齐标签位置，避免文字覆盖在多边形上
    //   const text = String(label);

    //   const metrics = ctx.measureText(text);
    //   const textWidth = metrics.width;
    //   const textHeight = parseInt(ctx.font, 10) || 12;

    //   // 绘制背景（以文字中心为基准）
    //   ctx.fillStyle = polygon.labelBackground || this.labelBackground;
    //   ctx.fillRect(
    //     centerX - textWidth / 2 - 2,
    //     labelY - textHeight - 2, // 背景从文字底部向上扩展
    //     textWidth + 4,
    //     textHeight + 4
    //   );

    //   // 绘制文字
    //   ctx.fillStyle = polygon.labelColor || this.labelColor;
    //   ctx.fillText(text, centerX, labelY - 2); // 微调让文字位于背景内
    // },
    drawLabel(ctx, polygon) {
      const { points, label } = polygon;
      if (!label || !points || points.length === 0) return;

      // 计算多边形的最小外接矩形
      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;
      points.forEach(p => {
        minX = Math.min(minX, p.x);
        minY = Math.min(minY, p.y);
        maxX = Math.max(maxX, p.x);
        maxY = Math.max(maxY, p.y);
      });

      const centerX = (minX + maxX) / 2;
      const topY = minY; // 多边形顶部Y坐标

      // 获取间距（支持多边形独立覆盖）
      const gap = polygon.labelGap !== undefined ? polygon.labelGap : this.labelGap;

      // 设置字体
      ctx.font = polygon.labelFont || this.labelFont;
      const text = String(label);
      const metrics = ctx.measureText(text);
      const textWidth = metrics.width;
      const textHeight = parseInt(ctx.font, 10) || 12; // 近似高度

      const padding = 2; // 背景内边距
      const bgWidth = textWidth + padding * 2;
      const bgHeight = textHeight + padding * 2;

      const align = polygon.labelAlign || this.labelAlign;
      // center：水平居中于多边形上方；left：与多边形左上角对齐
      const bgLeftX = align === "left" ? minX : centerX - bgWidth / 2;

      // 背景框的位置：底部位于 topY - gap，顶部位于 topY - gap - bgHeight
      const bgBottomY = topY - gap;
      const bgTopY = bgBottomY - bgHeight;

      // 绘制背景
      ctx.fillStyle = polygon.labelBackground || this.labelBackground;
      ctx.fillRect(bgLeftX, bgTopY, bgWidth, bgHeight);

      // 绘制文字（垂直居中于背景）
      ctx.fillStyle = polygon.labelColor || this.labelColor;
      ctx.textAlign = align === "left" ? "left" : "center";
      ctx.textBaseline = "middle";
      const textX = align === "left" ? bgLeftX + padding : centerX;
      ctx.fillText(text, textX, bgTopY + bgHeight / 2);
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
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const mouseX = (event.clientX - rect.left) * scaleX;
      const mouseY = (event.clientY - rect.top) * scaleY;

      const ctx = canvas.getContext("2d");
      const visiblePolygons = this.getVisiblePolygons();

      for (let i = visiblePolygons.length - 1; i >= 0; i--) {
        const polygon = visiblePolygons[i];
        const { points } = polygon;
        if (!points || points.length < 3) continue;

        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let j = 1; j < points.length; j++) {
          ctx.lineTo(points[j].x, points[j].y);
        }
        ctx.closePath();

        if (ctx.isPointInPath(mouseX, mouseY)) {
          this.highlightedId = polygon.id;
          this.$emit("polygon-click", polygon);
          return;
        }
      }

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
  /* height: 100%; */
  overflow: hidden;
}
</style>
