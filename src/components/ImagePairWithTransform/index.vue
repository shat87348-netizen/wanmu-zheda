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
    boxFormat: {
      type: String,
      default: "xyxy",
      validator: v => ["xyxy", "xywh"].includes(v),
    },
    transformMatrix: { type: Array, default: () => [1, 0, 0, 0, 1, 0] },
    lineColor: { type: String, default: "red" },
    leftFixedHeight: { type: Number, default: 300 },
    gap: { type: Number, default: 40 },
    debug: { type: Boolean, default: false },
    showProjection: { type: Boolean, default: false },
    leftLabel: { type: String, default: "HS前" },
    rightLabel: { type: String, default: "HS后" },
  },
  data() {
    return {
      canvasWidth: 0,
      canvasHeight: 0,
      beforeBox: [],
      afterBox: [],
    };
  },
  methods: {
    getCenterRect(W, H, w = 200, h = 240) {
      let x1 = (W - w) / 2;
      let y1 = (H - h) / 2;
      x1 = Math.max(0, Math.min(x1, W - w));
      y1 = Math.max(0, Math.min(y1, H - h));
      let x2 = x1 + w;
      let y2 = y1 + h;
      x2 = Math.min(W, x2);
      y2 = Math.min(H, y2);
      return [x1, y1, x2, y2];
    },
    coord2normalize(annoBox, imgW, imgH) {
      return [annoBox[0] / imgW, annoBox[1] / imgH, annoBox[2] / imgW, annoBox[3] / imgH];
    },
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
    // 应用变换矩阵到点 (x, y) (原始像素坐标)
    transformPoint(x, y, matrix) {
      const [a, b, c, d, e, f] = matrix;
      return [a * x + b * y + c, d * x + e * y + f];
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

        this.beforeBox = this.getCenterRect(beforeW, beforeH);
        this.afterBox = this.getCenterRect(afterW, afterH);

        // 左右图片等高的显示尺寸
        const leftW = (beforeW / beforeH) * this.leftFixedHeight;
        const leftH = this.leftFixedHeight;
        const rightW = (afterW / afterH) * this.leftFixedHeight;
        const rightH = this.leftFixedHeight;

        // 画布总尺寸
        const canvasW = leftW + this.gap + rightW;
        const canvasH = leftH; // 等高，取左侧高度
        this.canvasWidth = canvasW;
        this.canvasHeight = canvasH;

        // ----- 左侧标记框处理（轴对齐矩形）-----
        // 原始像素坐标 -> 归一化 -> 缩放到左侧画布坐标
        const beforeBoxNorm = this.coord2normalize(this.normalizeBox(this.beforeBox), beforeW, beforeH);
        const leftRect = {
          x1: beforeBoxNorm[0] * leftW,
          y1: beforeBoxNorm[1] * leftH,
          x2: beforeBoxNorm[2] * leftW,
          y2: beforeBoxNorm[3] * leftH,
        };
        const leftCanvasPoints = [
          [leftRect.x1, leftRect.y1], // 左上
          [leftRect.x2, leftRect.y1], // 右上
          [leftRect.x2, leftRect.y2], // 右下
          [leftRect.x1, leftRect.y2], // 左下
        ];

        // ----- 右侧标记框处理（先变换，再缩放）-----
        // 1. 右侧原始像素坐标（四个顶点，顺序：左上、右上、右下、左下）
        const afterBoxRaw = this.normalizeBox(this.afterBox);
        const afterCorners = [
          [afterBoxRaw[0], afterBoxRaw[1]], // 左上
          [afterBoxRaw[2], afterBoxRaw[1]], // 右上
          [afterBoxRaw[2], afterBoxRaw[3]], // 右下
          [afterBoxRaw[0], afterBoxRaw[3]], // 左下
        ];

        // 2. 应用变换矩阵，得到变换后的原始像素坐标
        const transformedCorners = afterCorners.map(([x, y]) => this.transformPoint(x, y, this.transformMatrix));

        // 3. 缩放到右侧图片显示尺寸（缩放因子基于原始图片尺寸）
        const scaleX = rightW / afterW;
        const scaleY = rightH / afterH;
        const rightCanvasPoints = transformedCorners.map(([x, y]) => [x * scaleX + leftW + this.gap, y * scaleY]);

        // 渲染
        this.$nextTick(() => {
          this.renderCanvas(beforeImg, afterImg, leftW, leftH, rightW, rightH, leftCanvasPoints, rightCanvasPoints);
        });
      } catch (error) {
        console.error("图片加载失败:", error);
      }
    },
    renderCanvas(beforeImg, afterImg, leftW, leftH, rightW, rightH, leftCanvasPoints, rightCanvasPoints) {
      const canvas = this.$refs.canvas;
      const ctx = canvas.getContext("2d");
      const { canvasWidth, canvasHeight, showProjection, lineColor, leftLabel, rightLabel, gap, debug } = this;

      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      // 绘制左侧图片 (0,0)
      ctx.drawImage(beforeImg, 0, 0, leftW, leftH);

      // 绘制右侧图片 (leftW+gap, 0)
      ctx.drawImage(afterImg, leftW + gap, 0, rightW, rightH);

      if (debug) {
        ctx.save();
        ctx.strokeStyle = "green";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(leftW + gap, 0, rightW, rightH);
        ctx.restore();
      }

      if (showProjection) {
        // 绘制左侧矩形框
        ctx.save();
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 2;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(leftCanvasPoints[0][0], leftCanvasPoints[0][1]);
        for (let i = 1; i < leftCanvasPoints.length; i++) {
          ctx.lineTo(leftCanvasPoints[i][0], leftCanvasPoints[i][1]);
        }
        ctx.closePath();
        ctx.stroke();

        // 绘制右侧多边形（变换后的形状）
        ctx.beginPath();
        ctx.moveTo(rightCanvasPoints[0][0], rightCanvasPoints[0][1]);
        for (let i = 1; i < rightCanvasPoints.length; i++) {
          ctx.lineTo(rightCanvasPoints[i][0], rightCanvasPoints[i][1]);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();

        // 四角数字标注（1/2/3/4），左右两侧框各画一套
        this.drawCornerLabels(ctx, leftCanvasPoints);
        this.drawCornerLabels(ctx, rightCanvasPoints);
      }

      // 绘制图片标签（始终显示）
      ctx.save();
      ctx.font = "normal 12px Arial";
      ctx.textBaseline = "top";

      // 左侧标签
      ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
      const leftLabelWidth = ctx.measureText(leftLabel).width;
      ctx.fillRect(5, 5, leftLabelWidth + 10, 20);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(leftLabel, 10, 10);

      // 右侧标签
      const rightLabelX = leftW + gap + 5;
      ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
      const rightLabelWidth = ctx.measureText(rightLabel).width;
      ctx.fillRect(rightLabelX, 5, rightLabelWidth + 10, 20);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(rightLabel, rightLabelX + 5, 10);

      ctx.restore();
    },
    // 在矩形/多边形四角绘制数字标注。points 顺序为 [左上, 右上, 右下, 左下]，
    // 编号采用从左到右、从上到下的阅读顺序：左上1、右上2、左下3、右下4
    drawCornerLabels(ctx, points) {
      const labels = ["1", "2", "4", "3"];
      const aligns = ["right", "left", "left", "right"];
      const baselines = ["bottom", "bottom", "top", "top"];
      const offsetX = [-4, 4, 4, -4];
      const offsetY = [-4, -4, 4, 4];

      ctx.save();
      ctx.font = "bold 13px Arial";
      ctx.fillStyle = this.lineColor;
      points.forEach(([x, y], i) => {
        ctx.textAlign = aligns[i];
        ctx.textBaseline = baselines[i];
        ctx.fillText(labels[i], x + offsetX[i], y + offsetY[i]);
      });
      ctx.restore();
    },
  },
  mounted() {
    this.draw();
  },
  watch: {
    beforeImageSrc: "draw",
    afterImageSrc: "draw",
    transformMatrix: "draw",
    leftFixedHeight: "draw",
    gap: "draw",
    boxFormat: "draw",
    lineColor: "draw",
    debug: "draw",
    showProjection: "draw",
    leftLabel: "draw",
    rightLabel: "draw",
  },
};
</script>

<style lang="less" scoped>
.split-image-pair {
  display: inline-block;
  // border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgb(36 43 53);
  position: relative;
  width: 100%;
  min-height: 1000px;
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
