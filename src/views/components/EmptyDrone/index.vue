<template>
  <div class="drone-empty-state">
    <!-- 提示图片区域：自定义无人机插画 -->
    <div class="empty-image">
      <svg
        width="140"
        height="140"
        viewBox="0 0 140 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        class="drone-svg"
      >
        <!-- 背景光晕（暗色主题下的微弱光效） -->
        <circle cx="70" cy="70" r="60" fill="rgba(24, 144, 255, 0.05)" />

        <!-- 无人机机身 -->
        <rect x="52" y="58" width="36" height="24" rx="6" fill="#2A2A2A" stroke="#5A5A5A" stroke-width="1.5" />

        <!-- 机臂（连接旋翼） -->
        <line x1="58" y1="58" x2="35" y2="35" stroke="#5A5A5A" stroke-width="2.5" stroke-linecap="round" />
        <line x1="82" y1="58" x2="105" y2="35" stroke="#5A5A5A" stroke-width="2.5" stroke-linecap="round" />
        <line x1="58" y1="82" x2="35" y2="105" stroke="#5A5A5A" stroke-width="2.5" stroke-linecap="round" />
        <line x1="82" y1="82" x2="105" y2="105" stroke="#5A5A5A" stroke-width="2.5" stroke-linecap="round" />

        <!-- 旋翼（圆形+十字桨叶） -->
        <g class="rotor" transform="translate(35, 35)">
          <circle cx="0" cy="0" r="9" fill="#1C1C1C" stroke="#1aa5c4" stroke-width="1.5" />
          <line x1="-12" y1="0" x2="12" y2="0" stroke="#1aa5c4" stroke-width="1.5" stroke-linecap="round" />
          <line x1="0" y1="-12" x2="0" y2="12" stroke="#1aa5c4" stroke-width="1.5" stroke-linecap="round" />
        </g>
        <g class="rotor" transform="translate(105, 35)">
          <circle cx="0" cy="0" r="9" fill="#1C1C1C" stroke="#1aa5c4" stroke-width="1.5" />
          <line x1="-12" y1="0" x2="12" y2="0" stroke="#1aa5c4" stroke-width="1.5" stroke-linecap="round" />
          <line x1="0" y1="-12" x2="0" y2="12" stroke="#1aa5c4" stroke-width="1.5" stroke-linecap="round" />
        </g>
        <g class="rotor" transform="translate(35, 105)">
          <circle cx="0" cy="0" r="9" fill="#1C1C1C" stroke="#1aa5c4" stroke-width="1.5" />
          <line x1="-12" y1="0" x2="12" y2="0" stroke="#1aa5c4" stroke-width="1.5" stroke-linecap="round" />
          <line x1="0" y1="-12" x2="0" y2="12" stroke="#1aa5c4" stroke-width="1.5" stroke-linecap="round" />
        </g>
        <g class="rotor" transform="translate(105, 105)">
          <circle cx="0" cy="0" r="9" fill="#1C1C1C" stroke="#1aa5c4" stroke-width="1.5" />
          <line x1="-12" y1="0" x2="12" y2="0" stroke="#1aa5c4" stroke-width="1.5" stroke-linecap="round" />
          <line x1="0" y1="-12" x2="0" y2="12" stroke="#1aa5c4" stroke-width="1.5" stroke-linecap="round" />
        </g>

        <!-- 摄像头（机身前部） -->
        <circle cx="70" cy="70" r="5" fill="#0D0D0D" stroke="#1aa5c4" stroke-width="1.2" />
        <circle cx="70" cy="70" r="2" fill="#1aa5c4" />

        <!-- 指示灯（机身顶部） -->
        <circle cx="70" cy="54" r="2" fill="#45ad8d" />
      </svg>
    </div>

    <!-- 提示文字 -->
    <div class="empty-description">
      <h3 class="title">{{ title }}</h3>
      <p class="subtitle">{{ subtitle }}</p>
    </div>

    <!-- 操作按钮 -->
    <a-button type="primary" size="large" class="add-btn" @click="handleAdd">
      <a-icon type="plus" />
      {{ buttonText }}
    </a-button>
  </div>
</template>

<script>
export default {
  name: "EmptyDrone",
  props: {
    // 主标题
    title: {
      type: String,
      default: "暂无无人机",
    },
    // 副标题描述
    subtitle: {
      type: String,
      default: "还没有添加任何无人机，点击下方按钮开始添加",
    },
    // 按钮文字
    buttonText: {
      type: String,
      default: "添加无人机",
    },
  },
  methods: {
    handleAdd() {
      // 向父组件传递添加事件
      this.$emit("add");
    },
  },
};
</script>

<style lang="less" scoped>
// 暗色主题变量定义
@dark-bg: transparent; // 背景透明，继承父级深色背景
@text-primary: rgba(255, 255, 255, 0.85);
@text-secondary: rgba(255, 255, 255, 0.65);
@border-color: #303030;
@primary-color: #1aa5c4;
@hover-color: #40a9ff;

.drone-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 24px;
  text-align: center;
  background: @dark-bg;
  border-radius: 4px;
  transition: all 0.3s ease;

  // 图片区域
  .empty-image {
    margin-bottom: 32px;

    .drone-svg {
      display: block;
      margin: 0 auto;
      filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.3));
      transition: transform 0.3s cubic-bezier(0.2, 0.9, 0.4, 1.1);

      &:hover {
        transform: translateY(-5px);
      }

      // 旋翼轻微旋转动画（增加生动感）
      .rotor {
        transform-origin: center;
        animation: subtleRotate 4s linear infinite;
      }

      // 每个旋翼错开动画节奏
      .rotor:nth-child(1) {
        animation-delay: 0s;
      }
      .rotor:nth-child(2) {
        animation-delay: 0.5s;
      }
      .rotor:nth-child(3) {
        animation-delay: 1s;
      }
      .rotor:nth-child(4) {
        animation-delay: 1.5s;
      }
    }
  }

  // 文字描述区域
  .empty-description {
    margin-bottom: 32px;

    .title {
      font-size: 20px;
      font-weight: 500;
      color: @text-primary;
      margin-bottom: 8px;
      letter-spacing: 0.5px;
    }

    .subtitle {
      font-size: 14px;
      color: @text-secondary;
      margin: 0;
      line-height: 1.6;
      max-width: 300px;
    }
  }

  // 添加按钮样式（暗色主题适配）
  .add-btn {
    min-width: 160px;
    height: 42px;
    font-size: 16px;
    border-radius: 8px;
    background-color: @primary-color;
    border-color: @primary-color;
    box-shadow: 0 2px 8px rgba(24, 144, 255, 0.2);
    transition: all 0.3s;

    &:hover {
      background-color: @hover-color;
      border-color: @hover-color;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
    }

    // Ant Design Vue 1.7.8 图标间距适配
    .anticon {
      margin-right: 8px;
      font-size: 16px;
    }
  }
}

// 旋翼动画：柔和旋转
@keyframes subtleRotate {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

// 响应式适配：小屏幕下缩小内边距和图片尺寸
@media (max-width: 576px) {
  .drone-empty-state {
    padding: 40px 16px;

    .empty-image svg {
      width: 100px;
      height: 100px;
    }

    .empty-description .title {
      font-size: 18px;
    }

    .add-btn {
      min-width: 140px;
      height: 38px;
      font-size: 14px;
    }
  }
}
</style>