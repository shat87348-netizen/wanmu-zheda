// core/AnnotationManager.js
export default class AnnotationManager {
  constructor(options = {}) {
    this.annotations = [];
    this.nextId = 1;
    this.history = [];
    this.historyIndex = -1;
    this.options = options;
  }

  /**
   * 添加标注
   */
  addAnnotation(normalizedBox, label = '', confidence = null) {
    const annotation = {
      id: this.nextId++,
      ...normalizedBox,
      label,
      confidence,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.saveToHistory();
    this.annotations.push(annotation);

    return annotation;
  }

  /**
   * 更新标注
   */
  updateAnnotation(id, updates) {
    const index = this.annotations.findIndex((ann) => ann.id === id);
    if (index === -1) return null;

    this.saveToHistory();

    this.annotations[index] = {
      ...this.annotations[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    return this.annotations[index];
  }

  /**
   * 删除标注
   */
  deleteAnnotation(id) {
    const index = this.annotations.findIndex((ann) => ann.id === id);
    if (index === -1) return false;

    this.saveToHistory();
    this.annotations.splice(index, 1);

    return true;
  }

  /**
   * 获取所有标注
   */
  getAnnotations() {
    return [...this.annotations];
  }

  /**
   * 获取指定ID的标注
   */
  getAnnotation(id) {
    return this.annotations.find((ann) => ann.id === id);
  }

  /**
   * 清空所有标注
   */
  clearAnnotations() {
    this.saveToHistory();
    this.annotations = [];
  }

  /**
   * 导入标注数据
   */
  importAnnotations(data, options = {}) {
    const { merge = false, validate = true } = options;

    if (validate && !this.validateAnnotations(data)) {
      throw new Error('Invalid annotation data');
    }

    this.saveToHistory();

    if (merge) {
      // 合并模式，保留现有标注
      data.forEach((annotation) => {
        const existing = this.annotations.find((ann) => ann.id === annotation.id);
        if (!existing) {
          this.annotations.push({
            ...annotation,
            id: this.nextId++
          });
        }
      });
    } else {
      // 替换模式
      this.annotations = data.map((annotation) => ({
        ...annotation,
        id: this.nextId++
      }));
    }

    return this.annotations;
  }

  /**
   * 导出标注数据
   */
  exportAnnotations(format = 'json') {
    switch (format.toLowerCase()) {
      case 'json':
        {
        const { imageWidth, imageHeight, viewFilterClass } = this.options;
        const exportData = {
          image: {
            width: imageWidth,
            height: imageHeight
          },
          annotations: this.annotations,
          yoloFormat: this.convertToYoloFormat(),
          exportDate: new Date().toISOString(),
          filter: viewFilterClass ? viewFilterClass : 'none'
        };
        return JSON.stringify(exportData, null, 2);
      }
      case 'yolo':
        return this.convertToYoloFormat();

      case 'csv':
        return this.convertToCSVFormat();

      default:
        return JSON.stringify(this.annotations);
    }
  }

  /**
   * 验证标注数据
   */
  validateAnnotations(annotations) {
    if (!Array.isArray(annotations)) return false;

    return annotations.every((ann) => {
      return (
        ann.x_center_norm >= 0 &&
        ann.x_center_norm <= 1 &&
        ann.y_center_norm >= 0 &&
        ann.y_center_norm <= 1 &&
        ann.width_norm > 0 &&
        ann.width_norm <= 1 &&
        ann.height_norm > 0 &&
        ann.height_norm <= 1
      );
    });
  }

  /**
   * 保存到历史记录（用于撤销/重做）
   */
  saveToHistory() {
    // 如果当前不是最新的历史记录，截断
    if (this.historyIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.historyIndex + 1);
    }

    // 保存当前状态
    this.history.push(JSON.parse(JSON.stringify(this.annotations)));
    this.historyIndex++;

    // 限制历史记录长度
    if (this.history.length > 50) {
      this.history.shift();
      this.historyIndex--;
    }
  }

  /**
   * 撤销
   */
  undo() {
    if (this.historyIndex > 0) {
      this.historyIndex--;
      this.annotations = JSON.parse(JSON.stringify(this.history[this.historyIndex]));
      return true;
    }
    return false;
  }

  /**
   * 重做
   */
  redo() {
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex++;
      this.annotations = JSON.parse(JSON.stringify(this.history[this.historyIndex]));
      return true;
    }
    return false;
  }

  /**
   * 转换为YOLO格式
   */
  convertToYoloFormat() {
    return this.annotations
      .map((ann) => {
        return `${ann.label || 0} ${ann.x_center_norm} ${ann.y_center_norm} ${ann.width_norm} ${
          ann.height_norm
        }`;
      })
      .join('\n');
  }

  /**
   * 转换为CSV格式
   */
  convertToCSVFormat() {
    const headers = ['id', 'label', 'x_center', 'y_center', 'width', 'height', 'confidence'];
    const rows = this.annotations.map((ann) => [
      ann.id,
      ann.label || '',
      ann.x_center_norm,
      ann.y_center_norm,
      ann.width_norm,
      ann.height_norm,
      ann.confidence || ''
    ]);

    return [headers, ...rows].map((row) => row.join(',')).join('\n');
  }
}
