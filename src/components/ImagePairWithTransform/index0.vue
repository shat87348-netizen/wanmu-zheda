<template>
  <div class="split-image-pair">
    <canvas ref="canvas" :width="canvasWidth" :height="canvasHeight"></canvas>
    <div v-if="debug" class="debug-info">画布尺寸: {{ canvasWidth }} x {{ canvasHeight }}</div>
  </div>
</template>

<script>
// import { CoordinateManager } from "@/utils/core";
export default {
  name: "SplitImagePairWithTransform",
  props: {
    beforeImageSrc: { type: String, required: true },
    afterImageSrc: { type: String, required: true },
    // beforeBox: {
    //   type: Array,
    //   required: true,
    //   validator: v => v.length === 4,
    // },
    // afterBox: { type: Array, required: true, validator: v => v.length === 4 },
    boxFormat: {
      type: String,
      default: "xyxy",
      validator: v => ["xyxy", "xywh"].includes(v),
    },
    // 变换矩阵仅作用于右侧标记（矩形框），不影响右侧图片本身
    transformMatrix: { type: Array, default: () => [1, 0, 0, 0, 1, 0] },
    lineColor: { type: String, default: "red" },
    dashPattern: { type: Array, default: () => [5, 3] },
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
  computed: {
    normalizedBeforeBox() {
      return this.normalizeBox(this.beforeBox);
    },
    normalizedAfterBox() {
      return this.normalizeBox(this.afterBox);
    },
  },
  methods: {
    /**
     * 在图像右下角附近选择标记框
     * @param img_w   image.naturalWidth
     * @param img_h   image.naturalHeight
     * @param rect_w  标记的宽w
     * @param rect_h  标记的高h
     */
    getRightBottomRect(img_w, img_h, rect_w = 200, rect_h = 240) {
      const x1 = Math.max(0, img_w - rect_w);
      const y1 = Math.max(0, img_h - rect_h);
      const x2 = Math.min(img_w, x1 + rect_w);
      const y2 = Math.min(img_h, y1 + rect_h);
      return [x1, y1, x2, y2];
    },
    /**
     * 在图像中心附近选择标记框
     * @param w   image.naturalWidth
     * @param H   image.naturalHeight
     * @param w  标记的宽w
     * @param h  标记的高h
     */
    getCenterRect(W, H, w = 200, h = 240) {
      // 中心对齐计算左上角坐标
      let x1 = (W - w) / 2;
      let y1 = (H - h) / 2;

      // 裁剪确保不超出图像边界（可选）
      x1 = Math.max(0, Math.min(x1, W - w));
      y1 = Math.max(0, Math.min(y1, H - h));

      // 计算右下角坐标
      let x2 = x1 + w;
      let y2 = y1 + h;

      // 再次确保 x2, y2 不超出图像边界（与上面配合）
      x2 = Math.min(W, x2);
      y2 = Math.min(H, y2);

      return [x1, y1, x2, y2];
    },

    /**
     *  坐标转换， 后端数据没有归一化处理，这里根据图片实际尺寸做归一化操作， 因为canvas的画布实现是基于归一化的
     *  对x1y1x2y2坐标做归一化处理
     * @param annoBox
     * @param imgNaturalWidth
     * @param imgNaturalHeight
     */
    coord2normalize(annoBox, imgNaturalWidth, imgNaturalHeight) {
      // x1_norm = x1 / W  y1_norm = y1 / H
      return [
        annoBox[0] / imgNaturalWidth,
        annoBox[1] / imgNaturalHeight,
        annoBox[2] / imgNaturalWidth,
        annoBox[3] / imgNaturalHeight,
      ];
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
    // 应用变换矩阵到点 (x, y)
    transformPoint(x, y, matrix) {
      const [a, b, c, d, e, f] = matrix;
      // return [a * x + c * y + e, b * x + d * y + f];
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

        // this.beforeBox = this.getRightBottomRect(beforeW, beforeH);
        // this.afterBox = this.getRightBottomRect(afterW, afterH);
        this.beforeBox = this.getCenterRect(beforeW, beforeH);
        this.afterBox = this.getCenterRect(afterW, afterH);

        // 左侧图片显示尺寸（高度固定）
        const leftW = (beforeW / beforeH) * this.leftFixedHeight;
        const leftH = this.leftFixedHeight;

        // 右侧图片显示尺寸（同样高度，保持比例）
        const rightImgW = (afterW / afterH) * this.leftFixedHeight;
        const rightImgH = this.leftFixedHeight;

        // 右侧标记（归一化框）的原始像素坐标（四个顶点）
        // const afterBoxNorm = this.normalizedAfterBox;
        const afterBoxNorm = this.coord2normalize(this.normalizedAfterBox, afterW, afterH);
        const afterBoxRaw = [
          [afterBoxNorm[0] * afterW, afterBoxNorm[1] * afterH], // 左上
          [afterBoxNorm[2] * afterW, afterBoxNorm[1] * afterH], // 右上
          [afterBoxNorm[2] * afterW, afterBoxNorm[3] * afterH], // 右下
          [afterBoxNorm[0] * afterW, afterBoxNorm[3] * afterH], // 左下
        ];

        // 对右侧标记的四个顶点应用变换矩阵
        const transformedMarkers = afterBoxRaw.map(([x, y]) => this.transformPoint(x, y, this.transformMatrix));

        // 计算变换后标记的包围盒
        const xs = transformedMarkers.map(p => p[0]);
        const ys = transformedMarkers.map(p => p[1]);
        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);
        const minY = Math.min(...ys);
        const maxY = Math.max(...ys);
        const markerRightW = maxX - minX;
        const markerRightH = maxY - minY;

        // 右侧区域宽度取图片宽度和标记包围盒宽度的最大值
        const rightRegionW = Math.max(rightImgW, markerRightW);
        const rightRegionH = Math.max(rightImgH, markerRightH);

        // 整体画布尺寸
        const canvasW = leftW + this.gap + rightRegionW;
        const canvasH = Math.max(leftH, rightRegionH);
        this.canvasWidth = canvasW;
        this.canvasHeight = canvasH;

        this.$nextTick(() => {
          this.renderCanvas(
            beforeImg,
            afterImg,
            leftW,
            leftH,
            rightImgW,
            rightImgH,
            transformedMarkers,
            minX,
            minY,
            rightRegionW,
            rightRegionH
          );
        });
      } catch (error) {
        console.error("图片加载失败:", error);
      }
    },
    renderCanvas(
      beforeImg,
      afterImg,
      leftW,
      leftH,
      rightImgW,
      rightImgH,
      transformedMarkers,
      markerOffsetX,
      markerOffsetY,
      rightRegionW,
      rightRegionH
    ) {
      const canvas = this.$refs.canvas;
      const ctx = canvas.getContext("2d");
      const { canvasWidth, canvasHeight, showProjection, lineColor, dashPattern, leftLabel, rightLabel, gap, debug } =
        this;

      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      // 绘制左侧图片
      ctx.drawImage(beforeImg, 0, 0, leftW, leftH);

      // 绘制右侧图片（无变换，直接绘制在右侧区域，垂直居中）
      const rightImgX = leftW + gap;
      const rightImgY = (rightRegionH - rightImgH) / 2; // 垂直居中
      ctx.drawImage(afterImg, rightImgX, rightImgY, rightImgW, rightImgH);

      // 调试：绘制右侧区域边界
      if (debug) {
        ctx.save();
        ctx.strokeStyle = "green";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(leftW + gap, 0, rightRegionW, rightRegionH);
        ctx.restore();
      }

      // 如果 showProjection 为 true，则绘制矩形框和虚线连接
      if (showProjection) {
        // 绘制左侧矩形框（轴对齐）
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 2;
        ctx.setLineDash([]);
        // const beforeBoxPixels = this.normalizedBeforeBox.map((v, i) => {
        //   if (i % 2 === 0) return v * beforeImg.naturalWidth * (leftW / beforeImg.naturalWidth);
        //   else return v * beforeImg.naturalHeight * (leftH / beforeImg.naturalHeight);
        // });
        const beforeBoxPixels = this.coord2normalize(
          this.normalizedBeforeBox,
          beforeImg.naturalWidth,
          beforeImg.naturalHeight
        ).map((v, i) => {
          if (i % 2 === 0) return v * beforeImg.naturalWidth * (leftW / beforeImg.naturalWidth);
          else return v * beforeImg.naturalHeight * (leftH / beforeImg.naturalHeight);
        });

        ctx.strokeRect(
          beforeBoxPixels[0],
          beforeBoxPixels[1],
          beforeBoxPixels[2] - beforeBoxPixels[0],
          beforeBoxPixels[3] - beforeBoxPixels[1]
        );

        // 右侧标记（变换后）的四个顶点（画布坐标）
        // 变换后的标记包围盒左上角应放置在 (leftW+gap, 0) 位置，因此每个点需要平移
        const afterCanvasPoints = transformedMarkers.map(([x, y]) => [
          x - markerOffsetX + leftW + gap,
          y - markerOffsetY,
        ]);

        // 绘制右侧矩形框（多边形，可能不再是矩形）
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 2;
        ctx.setLineDash([]);
        this.drawPolygon(ctx, afterCanvasPoints);

        // 绘制虚线连接（对应顶点：左侧矩形的四个角点 -> 右侧变换后的四个顶点）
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
      ctx.font = "normal 12px Arial";
      ctx.textBaseline = "top";

      // 左侧标签背景
      ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
      const leftLabelWidth = ctx.measureText(leftLabel).width;
      ctx.fillRect(5, 5, leftLabelWidth + 10, 20);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(leftLabel, 10, 10);

      // 右侧标签背景（放置在右侧图片区域左上角）
      const rightLabelX = leftW + gap + 5;
      ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
      const rightLabelWidth = ctx.measureText(rightLabel).width;
      ctx.fillRect(rightLabelX, 5, rightLabelWidth + 10, 20);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(rightLabel, rightLabelX + 5, 10);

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
    // beforeBox: "draw",
    // afterBox: "draw",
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
