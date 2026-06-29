// core/DownloadManager.js
import ImageRenderer from './ImageRenderer';
import AnnotationManager from './AnnotationManager';
export default class DownloadManager {
  constructor(options = {}) {
    this.defaultOptions = {
      imageFormat: 'png',
      imageQuality: 0.92,
      annotationFormat: 'json',
      includeImage: true,
      includeAnnotations: true,
      fileNamePattern: 'yolo_annotation_{timestamp}_{index}',
      ...options
    };
  }

  /**
   * 下载标注图像
   */
  async downloadAnnotationImage(image, annotations, options = {}) {
    const mergedOptions = { ...this.defaultOptions, ...options };
    const renderer = options.renderer || new ImageRenderer();

    // 创建原始分辨率Canvas
    const canvas = renderer.createOriginalResolutionCanvas(image, annotations, {
      lineWidth: mergedOptions.lineWidth,
      fontSize: mergedOptions.fontSize
    });

    // 转换为数据URL
    const dataUrl = canvas.toDataURL(
      `image/${mergedOptions.imageFormat}`,
      mergedOptions.imageQuality
    );

    // 生成文件名
    const fileName = this.generateFileName(
      mergedOptions.fileNamePattern,
      mergedOptions.imageFormat
    );

    // 下载
    this.downloadDataURL(dataUrl, fileName);

    return {
      fileName,
      dataUrl,
      canvas,
      imageSize: {
        width: canvas.width,
        height: canvas.height
      }
    };
  }

  /**
   * 下载标注数据
   */
  downloadAnnotationData(annotations, options = {}) {
    const mergedOptions = { ...this.defaultOptions, ...options };
    const annotationManager = options.annotationManager || new AnnotationManager();

    // 导入数据（用于转换格式）
    annotationManager.importAnnotations(annotations, { merge: false });

    // 导出为指定格式
    const data = annotationManager.exportAnnotations(mergedOptions.annotationFormat);

    // 确定文件扩展名
    const extensions = {
      json: 'json',
      yolo: 'txt',
      csv: 'csv'
    };

    const extension = extensions[mergedOptions.annotationFormat] || 'txt';

    // 生成文件名
    const fileName = this.generateFileName(mergedOptions.fileNamePattern, extension);

    // 创建Blob并下载
    const blob = new Blob([data], {
      type: this.getMimeType(mergedOptions.annotationFormat)
    });

    this.downloadBlob(blob, fileName);

    return {
      fileName,
      data,
      format: mergedOptions.annotationFormat
    };
  }

  /**
   * 批量下载
   */
  async batchDownload(images, annotationsList, options = {}) {
    const results = [];

    for (let i = 0; i < images.length; i++) {
      const image = images[i];
      const annotations = annotationsList[i] || [];

      try {
        const result = await this.downloadAnnotationImage(image, annotations, {
          ...options,
          index: i
        });

        results.push(result);

        // 可选：添加延迟以避免浏览器限制
        if (options.delayBetweenDownloads && i < images.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, options.delayBetweenDownloads));
        }
      } catch (error) {
        console.error(`Failed to download image ${i}:`, error);
        results.push({ error: error.message, index: i });
      }
    }

    return results;
  }

  /**
   * 生成文件名
   */
  generateFileName(pattern, extension) {
    const timestamp = new Date().getTime();
    const random = Math.random().toString(36).substring(2, 8);

    let fileName = pattern
      .replace('{timestamp}', timestamp)
      .replace('{index}', random)
      .replace('{date}', new Date().toISOString().split('T')[0])
      .replace('{time}', new Date().toISOString().split('T')[1].split('.')[0]);

    // 确保有扩展名
    if (!fileName.endsWith(`.${extension}`)) {
      fileName += `.${extension}`;
    }

    return fileName;
  }

  /**
   * 下载数据URL
   */
  downloadDataURL(dataUrl, fileName) {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = fileName;
    link.style.display = 'none';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * 下载Blob
   */
  downloadBlob(blob, fileName) {
    const url = URL.createObjectURL(blob);
    this.downloadDataURL(url, fileName);
    URL.revokeObjectURL(url);
  }

  /**
   * 获取MIME类型
   */
  getMimeType(format) {
    const mimeTypes = {
      json: 'application/json',
      yolo: 'text/plain',
      csv: 'text/csv',
      txt: 'text/plain'
    };

    return mimeTypes[format] || 'application/octet-stream';
  }
}
