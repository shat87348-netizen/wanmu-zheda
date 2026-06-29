// core/ImageRenderer.js
import CoordinateManager from "./CoordinateManager";
export default class ImageRenderer {
  constructor(options = {}) {
    this.coordinateManager = options.coordinateManager || new CoordinateManager();
    this.renderOptions = {
      getColor: options.getColor || null,
      lineWidth: options.lineWidth || 2,
      strokeStyle: options.strokeStyle || "#FF0000",
      fillStyle: options.fillStyle || "rgba(255, 0, 0, 0.1)",
      fontSize: options.fontSize || "14px",
      fontFamily: options.fontFamily || "Arial",
      labelBackground: options.labelBackground || "rgba(255, 0, 0, 0.7)",
      showConfidence: options.showConfidence !== false,
      showLabel: options.showLabel !== false,
    };
  }

  /**
   * 渲染图像到Canvas
   */
  renderImageToCanvas(image, canvas, displayParams) {
    const ctx = canvas.getContext("2d");

    // 设置Canvas尺寸
    canvas.width = displayParams.containerWidth;
    canvas.height = displayParams.containerHeight;

    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 绘制图像
    ctx.drawImage(
      image,
      0,
      0,
      displayParams.naturalWidth,
      displayParams.naturalHeight,
      displayParams.offsetX,
      displayParams.offsetY,
      displayParams.displayWidth,
      displayParams.displayHeight
    );

    return { ctx, canvas };
  }

  /**
   * 绘制标注框
   */
  drawAnnotationBox(ctx, box, label = "", confidence = null) {
    const { x, y, width, height } = box;

    // 绘制矩形框
    ctx.strokeStyle =
      typeof this.renderOptions.getColor === "function"
        ? this.renderOptions.getColor(label)
        : this.renderOptions.strokeStyle;
    ctx.lineWidth = this.renderOptions.lineWidth;
    ctx.strokeRect(x, y, width, height);

    // 填充透明度
    // ctx.fillStyle = this.renderOptions.fillStyle;
    // ctx.fillRect(x, y, width, height);

    // 绘制标签
    if (this.renderOptions.showLabel && label) {
      this.drawLabel(ctx, x, y, label, confidence);
    }
  }

  /**
   * 绘制标签
   */
  drawLabel(ctx, x, y, label, confidence = null) {
    const text = confidence !== null ? `${label} (${(confidence * 100).toFixed(1)}%)` : label;

    // 测量文本宽度
    ctx.font = `${this.renderOptions.fontSize} ${this.renderOptions.fontFamily}`;
    const textWidth = ctx.measureText(text).width;
    const textHeight = parseInt(this.renderOptions.fontSize, 10);

    // 计算标签位置
    const labelX = x;
    const labelY = Math.max(textHeight, y - 5);

    // 绘制标签背景
    ctx.fillStyle =
      typeof this.renderOptions.getColor === "function"
        ? this.renderOptions.getColor(label)
        : this.renderOptions.labelBackground;
    ctx.fillRect(labelX - 2, labelY - textHeight - 2, textWidth + 4, textHeight + 4);

    // 绘制文本
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(text, labelX, labelY);
  }

  /**
   * 批量绘制标注框
   */
  drawAnnotations(ctx, annotations, displayParams) {
    annotations.forEach(annotation => {
      // 后端给的坐标为非归一化坐标，这里归一化处理
      const { naturalWidth, naturalHeight } = displayParams;
      const { x_center_norm, y_center_norm, width_norm, height_norm } = annotation;
      const normAnnotation = this.coordinateManager.originalToYOLONormalized(
        x_center_norm,
        y_center_norm,
        width_norm,
        height_norm,
        naturalWidth,
        naturalHeight
      );

      // 归一化到显示坐标转换
      const displayBox = this.coordinateManager.normalizeToDisplay(normAnnotation, displayParams);

      this.drawAnnotationBox(ctx, displayBox, annotation.label, annotation.confidence);
    });
  }

  /**
   * 创建原始分辨率Canvas（用于下载）
   */
  createOriginalResolutionCanvas(image, annotations, options = {}) {
    const { naturalWidth, naturalHeight } = image;

    // 创建Canvas
    const canvas = document.createElement("canvas");
    canvas.width = naturalWidth;
    canvas.height = naturalHeight;
    const ctx = canvas.getContext("2d");

    // 绘制原始图像
    ctx.drawImage(image, 0, 0, naturalWidth, naturalHeight);

    // 设置绘制选项（可以调整线宽以适应高分辨率）
    const lineWidth = options.lineWidth || Math.max(2, (naturalWidth / 800) * 2);
    const fontSize = options.fontSize || `${Math.max(12, (naturalWidth / 800) * 14)}px`;

    // 临时保存当前设置
    const originalOptions = { ...this.renderOptions };

    // 更新设置
    this.renderOptions.lineWidth = lineWidth;
    this.renderOptions.fontSize = fontSize;

    // 绘制标注
    annotations.forEach(annotation => {
      const originalBox = this.coordinateManager.normalizeToOriginal(annotation, {
        naturalWidth,
        naturalHeight,
      });

      this.drawAnnotationBox(ctx, originalBox, annotation.label, annotation.confidence);
    });

    // 恢复设置
    this.renderOptions = originalOptions;

    return canvas;
  }
}
