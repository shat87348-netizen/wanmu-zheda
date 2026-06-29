// 完整配置示例
const config = {
  // 坐标管理器配置
  coordinate: {
    strategy: 'contain', // 'contain', 'cover', 'fill'
    coordinateSystem: 'yolo', // 'yolo', 'coco', 'pascal'
    keepAspectRatio: true,
    allowOverflow: false
  },
  
  // 渲染器配置
  render: {
    lineWidth: 2,
    strokeStyle: '#FF0000',
    fillStyle: 'rgba(255, 0, 0, 0.1)',
    selectedStrokeStyle: '#00FF00',
    selectedFillStyle: 'rgba(0, 255, 0, 0.2)',
    fontSize: '14px',
    fontFamily: 'Arial, sans-serif',
    showLabels: true,
    showConfidence: true,
    labelBackground: 'rgba(0, 0, 0, 0.7)',
    labelColor: '#FFFFFF'
  },
  
  // 标注管理器配置
  annotation: {
    autoSave: true,
    saveInterval: 30000, // 30秒
    maxHistory: 50,
    validation: {
      minWidth: 0.01, // 最小宽度（归一化）
      minHeight: 0.01, // 最小高度（归一化）
      maxAnnotations: 100
    }
  },
  
  // 下载管理器配置
  download: {
    imageFormat: 'png', // 'png', 'jpeg', 'webp'
    imageQuality: 0.92,
    annotationFormat: 'json', // 'json', 'yolo', 'csv'
    includeImage: true,
    includeAnnotations: true,
    fileNamePattern: 'annotation_{date}_{time}_{index}',
    batchDelay: 1000 // 批量下载延迟
  },
  
  // UI配置
  ui: {
    showInstructions: true,
    showTooltips: true,
    darkMode: false,
    language: 'zh-CN',
    shortcuts: {
      delete: ['Delete', 'Backspace'],
      undo: ['Ctrl+Z', 'Cmd+Z'],
      redo: ['Ctrl+Y', 'Cmd+Shift+Z'],
      save: ['Ctrl+S', 'Cmd+S']
    }
  }
};