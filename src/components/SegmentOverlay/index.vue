<template>
  <div class="segment-overlay-container" ref="container">
    <div class="canvas-wrapper">
      <canvas
        ref="canvas"
        :width="canvasWidth"
        :height="canvasHeight"
        @mousemove="handleCanvasMouseMove"
        @click="handleCanvasClick"
      ></canvas>

      <!-- 可选控制栏 -->
      <div class="control-bar" v-if="showControls">
        <div class="opacity-control">
          <span>切割透明度</span>
          <input type="range" min="0" max="100" v-model.number="internalOpacity" @input="draw" />
          <span>{{ internalOpacity }}%</span>
        </div>

        <div class="legend" v-if="showLegend && segments.length > 0">
          <span
            v-for="segment in segments"
            :key="segment.id"
            class="legend-item"
            :style="{ backgroundColor: segment.color }"
            @mouseenter="highlightSegment(segment.id)"
            @mouseleave="clearHighlight"
          >
            {{ segment.name }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "SegmentOverlay",
  props: {
    // 原图 URL
    originalImage: {
      type: String,
      required: true,
    },
    // 切割图 URL（部件分割图）
    cutImage: {
      type: String,
      required: true,
    },
    // 部件分割数据（用于交互和高亮）
    segments: {
      type: Array,
      default: () => [],
    },
    fused: {
      type: Number,
      default: 2, // 默认融合，兼容旧版 true 行为
      validator: val => [0, 1, 2].includes(val),
    },

    opacity: {
      type: Number,
      default: 50,
      validator: val => val >= 0 && val <= 100,
    },
    // 是否显示控制栏
    showControls: {
      type: Boolean,
      default: true,
    },
    // 是否显示图例
    showLegend: {
      type: Boolean,
      default: true,
    },
    // 是否启用悬停高亮（仅在非原图模式下有效）
    enableHover: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      canvasWidth: 0,
      canvasHeight: 0,
      originalImgObj: null,
      cutImgObj: null,
      imagesLoaded: false,
      hoveredSegmentId: null,
      currentSegments: [],
      internalOpacity: this.opacity,
      resizeObserver: null,
    };
  },
  computed: {
    actualOpacity() {
      return this.internalOpacity / 100;
    },
  },
  watch: {
    fused: {
      handler() {
        this.draw();
        this.$emit("fused-change", this.fused);
      },
    },
    opacity: {
      handler(val) {
        this.internalOpacity = val;
        // 只有融合模式才需要重绘（其他模式透明度无效）
        if (this.fused === 2) {
          this.draw();
        }
      },
      immediate: true,
    },
    segments: {
      handler() {
        this.initSegments();
        this.draw();
      },
      deep: true,
      immediate: true,
    },
    originalImage: {
      handler() {
        this.loadImages();
      },
    },
    cutImage: {
      handler() {
        this.loadImages();
      },
    },
  },
  mounted() {
    this.loadImages();
    this.initResizeObserver();
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    window.removeEventListener("resize", this.handleWindowResize);
  },
  methods: {
    initResizeObserver() {
      const container = this.$refs.container;
      if (!container) return;

      if (window.ResizeObserver) {
        this.resizeObserver = new ResizeObserver(() => {
          this.updateCanvasSize();
        });
        this.resizeObserver.observe(container);
      } else {
        window.addEventListener("resize", this.handleWindowResize);
      }
    },

    handleWindowResize() {
      this.updateCanvasSize();
    },

    updateCanvasSize() {
      const container = this.$refs.container;
      if (!container) return;

      const containerWidth = container.clientWidth;
      if (containerWidth === 0) return;

      const img = this.originalImgObj || this.cutImgObj;
      if (img) {
        const ratio = img.height / img.width;
        this.canvasWidth = containerWidth;
        this.canvasHeight = containerWidth * ratio;
        this.draw();
      } else {
        this.canvasWidth = containerWidth;
      }
    },

    loadImages() {
      const loadImage = src => {
        return new Promise((resolve, reject) => {
          if (!src) {
            resolve(null);
            return;
          }
          const img = new Image();
          img.crossOrigin = "Anonymous";
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        });
      };

      Promise.all([loadImage(this.originalImage), loadImage(this.cutImage)])
        .then(([original, cut]) => {
          this.originalImgObj = original;
          this.cutImgObj = cut;
          this.imagesLoaded = true;
          this.initSegments();
          this.updateCanvasSize();
          this.$emit("loaded", { original, cut });
        })
        .catch(err => {
          console.error("图片加载失败:", err);
          this.$emit("error", err);
        });
    },

    initSegments() {
      this.currentSegments = this.segments.map(seg => ({
        ...seg,
        isHighlighted: false,
      }));
    },

    draw() {
      if (!this.imagesLoaded || !this.$refs.canvas || this.canvasWidth === 0) return;

      const canvas = this.$refs.canvas;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

      const { fused, originalImgObj, cutImgObj, actualOpacity } = this;

      if (fused === 0) {
        // ---- 仅原图 ----
        if (originalImgObj) {
          ctx.drawImage(originalImgObj, 0, 0, this.canvasWidth, this.canvasHeight);
        }
      } else if (fused === 1) {
        // ---- 仅切割图 ----
        if (cutImgObj) {
          ctx.drawImage(cutImgObj, 0, 0, this.canvasWidth, this.canvasHeight);
        }
      } else if (fused === 2) {
        // ---- 融合 ----
        if (originalImgObj) {
          ctx.drawImage(originalImgObj, 0, 0, this.canvasWidth, this.canvasHeight);
        }
        if (cutImgObj) {
          ctx.globalAlpha = actualOpacity;
          ctx.drawImage(cutImgObj, 0, 0, this.canvasWidth, this.canvasHeight);
          ctx.globalAlpha = 1;
        }
      }

      // 交互层仅在非原图模式（切割或融合）且存在切割图时绘制
      if (fused !== 0 && this.segments.length > 0 && cutImgObj) {
        const img = cutImgObj;
        const scaleX = this.canvasWidth / img.width;
        const scaleY = this.canvasHeight / img.height;
        this.drawInteractiveLayer(ctx, scaleX, scaleY);
      }

      this.$emit("draw-complete");
    },

    drawInteractiveLayer(ctx, scaleX, scaleY) {
      this.currentSegments.forEach(segment => {
        if (!segment.points || segment.points.length < 3) return;

        let strokeWidth = 2;
        let strokeColor = segment.color;
        let fillColor = "transparent";

        if (segment.isHighlighted && this.enableHover) {
          strokeWidth = 4;
          strokeColor = "#fff";
          fillColor = this.parseColorWithOpacity(segment.color, 0.3);
        }

        ctx.beginPath();
        const firstPoint = segment.points[0];
        ctx.moveTo(firstPoint[0] * scaleX, firstPoint[1] * scaleY);

        for (let i = 1; i < segment.points.length; i++) {
          const point = segment.points[i];
          ctx.lineTo(point[0] * scaleX, point[1] * scaleY);
        }
        ctx.closePath();

        if (fillColor !== "transparent") {
          ctx.fillStyle = fillColor;
          ctx.fill();
        }

        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.stroke();

        if (segment.name && (segment.isHighlighted || this.fused === 2)) {
          ctx.font = "14px Arial";
          ctx.fillStyle = segment.isHighlighted ? "#fff" : "#333";
          ctx.shadowBlur = segment.isHighlighted ? 2 : 0;
          ctx.shadowColor = "black";

          const center = this.getPolygonCenter(segment.points);
          ctx.fillText(segment.name, center[0] * scaleX - 20, center[1] * scaleY - 10);
          ctx.shadowBlur = 0;
        }
      });
    },

    parseColorWithOpacity(color, opacity) {
      if (color.startsWith("rgba")) {
        return color.replace(/[\d.]+\)$/g, `${opacity})`);
      } else if (color.startsWith("#")) {
        const r = parseInt(color.slice(1, 3), 16);
        const g = parseInt(color.slice(3, 5), 16);
        const b = parseInt(color.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
      } else if (color.startsWith("rgb")) {
        return color.replace("rgb", "rgba").replace(")", `, ${opacity})`);
      }
      return color;
    },

    getPolygonCenter(points) {
      let x = 0,
        y = 0;
      for (let i = 0; i < points.length; i++) {
        x += points[i][0];
        y += points[i][1];
      }
      return [x / points.length, y / points.length];
    },

    highlightSegment(segmentId) {
      if (!this.enableHover || this.fused === 0) return; // 原图模式下禁用高亮
      this.currentSegments = this.currentSegments.map(seg => ({
        ...seg,
        isHighlighted: seg.id === segmentId,
      }));
      this.draw();
      this.$emit("segment-hover", segmentId);
    },

    clearHighlight() {
      if (!this.enableHover || this.fused === 0) return;
      this.currentSegments = this.currentSegments.map(seg => ({
        ...seg,
        isHighlighted: false,
      }));
      this.draw();
      this.$emit("segment-hover", null);
    },

    handleCanvasMouseMove(event) {
      // 原图模式下不进行交互检测
      if (!this.enableHover || this.fused === 0 || !this.cutImgObj) return;

      const canvas = this.$refs.canvas;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      const mouseX = (event.clientX - rect.left) * scaleX;
      const mouseY = (event.clientY - rect.top) * scaleY;

      let hitId = null;
      const img = this.cutImgObj;
      const coordScaleX = canvas.width / img.width;
      const coordScaleY = canvas.height / img.height;

      for (const segment of this.currentSegments) {
        if (this.isPointInPolygon(mouseX, mouseY, segment.points, coordScaleX, coordScaleY)) {
          hitId = segment.id;
          break;
        }
      }

      if (hitId !== this.hoveredSegmentId) {
        this.hoveredSegmentId = hitId;
        this.highlightSegment(hitId);
      }
    },

    handleCanvasClick() {
      // 原图模式或没有悬停部件时忽略点击
      if (this.fused === 0 || !this.hoveredSegmentId) return;
      const segment = this.segments.find(s => s.id === this.hoveredSegmentId);
      if (segment) {
        this.$emit("segment-click", segment);
      }
    },

    isPointInPolygon(px, py, points, scaleX, scaleY) {
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const xi = points[i][0] * scaleX;
        const yi = points[i][1] * scaleY;
        const xj = points[j][0] * scaleX;
        const yj = points[j][1] * scaleY;

        const intersect = yi > py != yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
        if (intersect) inside = !inside;
      }
      return inside;
    },

    setOpacity(opacity) {
      this.internalOpacity = Math.min(100, Math.max(0, opacity));
      if (this.fused === 2) {
        this.draw();
      }
    },

    getOpacity() {
      return this.internalOpacity;
    },

    exportImage(type = "image/png", quality = 1) {
      const canvas = this.$refs.canvas;
      return canvas.toDataURL(type, quality);
    },

    redraw() {
      this.draw();
    },
  },
};
</script>

<style lang="less" scoped>
.segment-overlay-container {
  width: 100%;
  height: auto;

  .canvas-wrapper {
    width: 100%;
    background: #f5f5f5;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);

    canvas {
      display: block;
      width: 100%;
      height: auto;
      border-radius: 8px 8px 0 0;
      cursor: pointer;
    }

    .control-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      background: white;
      border-radius: 0 0 8px 8px;
      border-top: 1px solid #e8e8e8;
      flex-wrap: wrap;
      gap: 12px;

      .opacity-control {
        display: flex;
        align-items: center;
        gap: 12px;

        span {
          font-size: 13px;
          color: #666;
        }

        input {
          width: 120px;
          cursor: pointer;
        }
      }

      .legend {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;

        .legend-item {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 4px;
          font-size: 12px;
          color: white;
          text-shadow: 0 0 2px rgba(0, 0, 0, 0.5);
          cursor: pointer;
          transition: transform 0.2s;

          &:hover {
            transform: scale(1.05);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
          }
        }
      }
    }
  }
}
</style>
