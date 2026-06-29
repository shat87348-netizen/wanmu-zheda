// core/CoordinateManager.js
export default class CoordinateManager {
  constructor(options = {}) {
    this.strategy = options.strategy || 'contain'; // contain, cover, fill
    this.coordinateSystem = options.coordinateSystem || 'yolo'; // yolo, coco, pascal
  }

  /**
   * 设置渲染策略
   */
  setStrategy(strategy) {
    this.strategy = strategy;
    return this;
  }

  /**
   * 计算显示参数
   */
  calculateDisplayParams(container, image) {
    const containerWidth = container.width;
    const containerHeight = container.height;
    const naturalWidth = image.naturalWidth;
    const naturalHeight = image.naturalHeight;

    // const containerRatio = containerWidth / containerHeight;
    // const imageRatio = naturalWidth / naturalHeight;

    let displayWidth, displayHeight, offsetX, offsetY, scale;

    switch (this.strategy) {
      case 'contain':
        scale = Math.min(containerWidth / naturalWidth, containerHeight / naturalHeight);
        displayWidth = naturalWidth * scale;
        displayHeight = naturalHeight * scale;
        offsetX = (containerWidth - displayWidth) / 2;
        offsetY = (containerHeight - displayHeight) / 2;
        break;

      case 'cover':
        scale = Math.max(containerWidth / naturalWidth, containerHeight / naturalHeight);
        displayWidth = naturalWidth * scale;
        displayHeight = naturalHeight * scale;
        offsetX = (containerWidth - displayWidth) / 2;
        offsetY = (containerHeight - displayHeight) / 2;
        break;

      case 'fill':
        displayWidth = containerWidth;
        displayHeight = containerHeight;
        offsetX = 0;
        offsetY = 0;
        scale = Math.min(containerWidth / naturalWidth, containerHeight / naturalHeight);
        break;

      default:
        throw new Error(`Unsupported strategy: ${this.strategy}`);
    }

    return {
      displayWidth,
      displayHeight,
      offsetX,
      offsetY,
      scale,
      containerWidth,
      containerHeight,
      naturalWidth,
      naturalHeight
    };
  }

  /**
   * 归一化坐标转显示坐标
   */
  normalizeToDisplay(normalizedBox, displayParams) {
    const { x_center_norm, y_center_norm, width_norm, height_norm } = normalizedBox;

    const { displayWidth, displayHeight, offsetX, offsetY, naturalWidth, naturalHeight } =
      displayParams;

    // 先计算原始图片上的绝对坐标
    const x_center_abs = x_center_norm * naturalWidth;
    const y_center_abs = y_center_norm * naturalHeight;
    const width_abs = width_norm * naturalWidth;
    const height_abs = height_norm * naturalHeight;

    // 转换到显示坐标
    const displayScaleX = displayWidth / naturalWidth;
    const displayScaleY = displayHeight / naturalHeight;

    const x = (x_center_abs - width_abs / 2) * displayScaleX + offsetX;
    const y = (y_center_abs - height_abs / 2) * displayScaleY + offsetY;
    const width = width_abs * displayScaleX;
    const height = height_abs * displayScaleY;

    return { x, y, width, height };
  }

  /**
   * 显示坐标转归一化坐标
   */
  displayToNormalize(displayBox, displayParams) {
    const { x, y, width, height } = displayBox;
    const { displayWidth, displayHeight, offsetX, offsetY, naturalWidth, naturalHeight } =
      displayParams;

    // 先减去偏移量
    const adjustedX = x - offsetX;
    const adjustedY = y - offsetY;

    // 转换到原始图片坐标
    const displayScaleX = displayWidth / naturalWidth;
    const displayScaleY = displayHeight / naturalHeight;

    const x_center_abs = (adjustedX + width / 2) / displayScaleX;
    const y_center_abs = (adjustedY + height / 2) / displayScaleY;
    const width_abs = width / displayScaleX;
    const height_abs = height / displayScaleY;

    // 归一化
    return {
      x_center_norm: x_center_abs / naturalWidth,
      y_center_norm: y_center_abs / naturalHeight,
      width_norm: width_abs / naturalWidth,
      height_norm: height_abs / naturalHeight
    };
  }

  /**
   * 归一化坐标转原始坐标
   */
  normalizeToOriginal(normalizedBox, naturalSize) {
    const { naturalWidth, naturalHeight } = naturalSize;
    const { x_center_norm, y_center_norm, width_norm, height_norm } = normalizedBox;

    const x_center = x_center_norm * naturalWidth;
    const y_center = y_center_norm * naturalHeight;
    const width = width_norm * naturalWidth;
    const height = height_norm * naturalHeight;

    const x = x_center - width / 2;
    const y = y_center - height / 2;

    return { x, y, width, height };
  }

  /**
   * 将原始坐标转换为YOLO归一化坐标
   * @param {number} x - 左上角x坐标（像素）
   * @param {number} y - 左上角y坐标（像素）
   * @param {number} width - 框宽度（像素）
   * @param {number} height - 框高度（像素）
   * @param {number} naturalWidth - 图像宽度（像素）
   * @param {number} naturalHeight - 图像高度（像素）
   * @returns {Object} YOLO归一化坐标
   */
  originalToYOLONormalized(x, y, width, height, naturalWidth, naturalHeight) {
    const x_center = x + width / 2;
    const y_center = y + height / 2;

    return {
      x_center_norm: x_center / naturalWidth,
      y_center_norm: y_center / naturalHeight,
      width_norm: width / naturalWidth,
      height_norm: height / naturalHeight
    };
  }
}
