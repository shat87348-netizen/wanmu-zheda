<template>
  <div class="split-image-pair">
    <canvas ref="canvas" :width="canvasWidth" :height="canvasHeight"></canvas>
    <div v-if="debug" class="debug-info">画布尺寸: {{ canvasWidth }} x {{ canvasHeight }}</div>
  </div>
</template>

<script>
export default {
  name: "SplitImagePairWithTransform",
  props: {
    beforeImageSrc: { type: String, required: true },
    afterImageSrc: { type: String, required: true },
    beforeBox: {
      type: Array,
      required: true,
      validator: v => v.length === 4,
    },
    afterBox: { type: Array, required: true, validator: v => v.length === 4 },
    boxFormat: {
      type: String,
      default: "xyxy",
      validator: v => ["xyxy", "xywh"].includes(v),
    },
    transformMatrix: { type: Array, default: () => [1, 0, 0, 0, 1, 0] },
    lineColor: { type: String, default: "red" },
    dashPattern: { type: Array, default: () => [5, 3] },
    leftFixedHeight: { type: Number, default: 300 },
    gap: { type: Number, default: 40 },
    debug: { type: Boolean, default: false },
    showProjection: { type: Boolean, default: false },
    // 新增：左右图片标签文字
    leftLabel: { type: String, default: "HS前" },
    rightLabel: { type: String, default: "HS后" },
  },
  data() {
    return {
      canvasWidth: 0,
      canvasHeight: 0,
    };
  },
  computed: {
    normalizedBeforeBox() {
      return this.normalizeBox(this.beforeBox);
    },
    normalizedAfterBox() {
      return this.normalizeBox(this.afterBox);
    },
  },
  methods: {
    normalizeBox(box) {
      if (this.boxFormat === "xyxy") return box;
      const [x, y, w, h] = box;
      return [x, y, x + w, y + h];
    },
    loadImage(src) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });
    },
    transformPoint(x, y, matrix) {
      const [a, b, c, d, e, f] = matrix;
      return [a * x + c * y + e, b * x + d * y + f];
    },
    async draw() {
      try {
        const [beforeImg, afterImg] = await Promise.all([
          this.loadImage(this.beforeImageSrc),
          this.loadImage(this.afterImageSrc),
        ]);

        const beforeW = beforeImg.naturalWidth;
        const beforeH = beforeImg.naturalHeight;
        const afterW = afterImg.naturalWidth;
        const afterH = afterImg.naturalHeight;

        // 左侧图片显示尺寸
        const leftW = (beforeW / beforeH) * this.leftFixedHeight;
        const leftH = this.leftFixedHeight;

        // 右侧图片四个角点（原始像素坐标）
        const afterCorners = [
          [0, 0],
          [afterW, 0],
          [afterW, afterH],
          [0, afterH],
        ];
        const transformedCorners = afterCorners.map(([x, y]) => this.transformPoint(x, y, this.transformMatrix));

        // 计算变换后点的包围盒
        const xs = transformedCorners.map(p => p[0]);
        const ys = transformedCorners.map(p => p[1]);
        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);
        const minY = Math.min(...ys);
        const maxY = Math.max(...ys);

        const rightW = maxX - minX;
        const rightH = maxY - minY;

        // 整体画布尺寸
        const canvasW = leftW + this.gap + rightW;
        const canvasH = Math.max(leftH, rightH);
        this.canvasWidth = canvasW;
        this.canvasHeight = canvasH;

        this.$nextTick(() => {
          this.renderCanvas(beforeImg, afterImg, leftW, leftH, afterW, afterH, minX, minY, rightW, rightH);
        });
      } catch (error) {
        console.error("图片加载失败:", error);
      }
    },
    renderCanvas(beforeImg, afterImg, leftW, leftH, afterW, afterH, offsetX, offsetY, rightW, rightH) {
      const canvas = this.$refs.canvas;
      const ctx = canvas.getContext("2d");
      const { canvasWidth, canvasHeight, showProjection, lineColor, dashPattern, leftLabel, rightLabel, gap, debug } =
        this;

      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      // 绘制左侧图片
      ctx.drawImage(beforeImg, 0, 0, leftW, leftH);

      // 绘制右侧图片（应用变换）
      ctx.save();
      const [a, b, c, d, e, f] = this.transformMatrix;
      const finalE = e - offsetX + leftW + gap;
      const finalF = f - offsetY;
      ctx.setTransform(a, b, c, d, finalE, finalF);
      ctx.drawImage(afterImg, 0, 0, afterW, afterH);
      ctx.restore();

      // 调试：绘制右侧区域边界
      if (debug) {
        ctx.save();
        ctx.strokeStyle = "green";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(leftW + gap, 0, rightW, rightH);
        ctx.restore();
      }

      // 如果 showProjection 为 true，则绘制矩形框和虚线连接
      if (showProjection) {
        // 绘制左侧矩形框
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 2;
        ctx.setLineDash([]);
        const beforeBoxPixels = this.normalizedBeforeBox.map((v, i) => {
          if (i % 2 === 0) return v * beforeImg.naturalWidth * (leftW / beforeImg.naturalWidth);
          else return v * beforeImg.naturalHeight * (leftH / beforeImg.naturalHeight);
        });
        ctx.strokeRect(
          beforeBoxPixels[0],
          beforeBoxPixels[1],
          beforeBoxPixels[2] - beforeBoxPixels[0],
          beforeBoxPixels[3] - beforeBoxPixels[1]
        );

        // 计算右侧矩形框顶点（画布坐标）
        const afterBoxNorm = this.normalizedAfterBox;
        const afterBoxRaw = [
          afterBoxNorm[0] * afterW,
          afterBoxNorm[1] * afterH,
          afterBoxNorm[2] * afterW,
          afterBoxNorm[3] * afterH,
        ];
        const corners = [
          [afterBoxRaw[0], afterBoxRaw[1]],
          [afterBoxRaw[2], afterBoxRaw[1]],
          [afterBoxRaw[2], afterBoxRaw[3]],
          [afterBoxRaw[0], afterBoxRaw[3]],
        ];
        const afterCanvasPoints = corners.map(([x, y]) => {
          const [tx, ty] = this.transformPoint(x, y, this.transformMatrix);
          return [tx - offsetX + leftW + gap, ty - offsetY];
        });

        // 绘制右侧矩形框（多边形）
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 2;
        ctx.setLineDash([]);
        this.drawPolygon(ctx, afterCanvasPoints);

        // 绘制虚线连接
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 1.5;
        ctx.setLineDash(dashPattern);
        const beforeCanvasPoints = [
          [beforeBoxPixels[0], beforeBoxPixels[1]],
          [beforeBoxPixels[2], beforeBoxPixels[1]],
          [beforeBoxPixels[2], beforeBoxPixels[3]],
          [beforeBoxPixels[0], beforeBoxPixels[3]],
        ];
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(beforeCanvasPoints[i][0], beforeCanvasPoints[i][1]);
          ctx.lineTo(afterCanvasPoints[i][0], afterCanvasPoints[i][1]);
          ctx.stroke();
        }
      }

      // 绘制图片标签（始终显示，在最上层）
      ctx.save();
      ctx.font = "bold 16px Arial";
      ctx.textBaseline = "top";

      // 左侧标签背景
      ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
      const leftLabelWidth = ctx.measureText(leftLabel).width;
      ctx.fillRect(5, 5, leftLabelWidth + 10, 26);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(leftLabel, 10, 10);

      // 右侧标签背景
      const rightX = leftW + gap + 5;
      ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
      const rightLabelWidth = ctx.measureText(rightLabel).width;
      ctx.fillRect(rightX, 5, rightLabelWidth + 10, 26);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(rightLabel, rightX + 5, 10);

      ctx.restore();
    },
    drawPolygon(ctx, points) {
      if (points.length < 3) return;
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i][0], points[i][1]);
      }
      ctx.closePath();
      ctx.stroke();
    },
  },
  mounted() {
    this.draw();
  },
  watch: {
    beforeImageSrc: "draw",
    afterImageSrc: "draw",
    beforeBox: "draw",
    afterBox: "draw",
    transformMatrix: "draw",
    leftFixedHeight: "draw",
    gap: "draw",
    boxFormat: "draw",
    lineColor: "draw",
    dashPattern: "draw",
    debug: "draw",
    showProjection: "draw",
    leftLabel: "draw",
    rightLabel: "draw",
  },
};
</script>

<style scoped>
.split-image-pair {
  display: inline-block;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgb(36 43 53);
  /* box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2); */
  position: relative;
  width: 100%;
}
canvas {
  display: block;
  width: 100%;
  height: auto;
}
.debug-info {
  position: absolute;
  top: 5px;
  left: 5px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  z-index: 10;
}
</style>