<template>
  <div class="image-comparison-container">
    <div class="comparison-wrapper" ref="container" :style="containerStyle">
      <!-- 背景图片（对比图） -->
      <div class="image-container background-image" :style="backgroundStyle">
        <img :src="afterImage" :alt="afterAlt" ref="afterImg" @load="handleImageLoad" class="comparison-image" />
      </div>

      <!-- 前景图片（原图） -->
      <div class="image-container foreground-image" :style="foregroundStyle" ref="foreground">
        <img :src="beforeImage" :alt="beforeAlt" ref="beforeImg" @load="handleImageLoad" class="comparison-image" />
      </div>

      <!-- 分割线控制器 -->
      <div class="divider" :style="dividerStyle" @mousedown="startDrag" @touchstart="startDrag">
        <div class="divider-line"></div>
        <div class="divider-handle">
          <div class="handle-icon">
            <svg class="left-arrow" viewBox="0 0 24 24">
              <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
            </svg>
            <svg class="right-arrow" viewBox="0 0 24 24">
              <path d="M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z" />
            </svg>
          </div>
        </div>
      </div>

      <!-- 标签 -->
      <div class="label before-label" :style="beforeLabelStyle">
        {{ beforeLabel }}
      </div>
      <div class="label after-label" :style="afterLabelStyle">
        {{ afterLabel }}
      </div>

      <!-- 显示分割比例 -->
      <div v-if="showPercentage" class="percentage-display">{{ percentage }}%</div>
    </div>

    <!-- 控制面板 -->
    <div class="controls" v-if="showControls">
      <div class="slider-container">
        <input
          type="range"
          v-model="sliderPosition"
          min="0"
          max="100"
          step="1"
          class="slider"
          @input="handleSliderChange"
        />
      </div>

      <div class="button-group">
        <button @click="setPosition(50)" class="control-btn" :class="{ active: sliderPosition == 50 }">中间</button>
        <button @click="setPosition(0)" class="control-btn" :class="{ active: sliderPosition == 0 }">左边界</button>
        <button @click="setPosition(100)" class="control-btn" :class="{ active: sliderPosition == 100 }">右边界</button>
        <button @click="toggleDirection" class="control-btn">
          {{ isVertical ? "水平模式" : "垂直模式" }}
        </button>
      </div>

      <div class="mode-selector">
        <label class="mode-option">
          <input type="radio" v-model="dragMode" value="drag" @change="updateDragMode" />
          拖动模式
        </label>
        <label class="mode-option">
          <input type="radio" v-model="dragMode" value="hover" @change="updateDragMode" />
          悬停模式
        </label>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "ImageSwipeComparison",
  props: {
    // 前/后图片URL
    beforeImage: {
      type: String,
      required: true,
    },
    afterImage: {
      type: String,
      required: true,
    },
    // 图片描述
    beforeAlt: {
      type: String,
      default: "HS前",
    },
    afterAlt: {
      type: String,
      default: "HS后",
    },
    // 标签文字
    beforeLabel: {
      type: String,
      default: "HS前",
    },
    afterLabel: {
      type: String,
      default: "HS后",
    },
    // 初始分割位置 (0-100)
    initialPosition: {
      type: Number,
      default: 50,
      validator: value => value >= 0 && value <= 100,
    },
    // 容器尺寸
    width: {
      type: [String, Number],
      default: "100%",
    },
    height: {
      type: [String, Number],
      default: "500px",
    },
    // 是否垂直方向
    vertical: {
      type: Boolean,
      default: false,
    },
    // 显示百分比
    showPercentage: {
      type: Boolean,
      default: true,
    },
    // 分割线颜色
    dividerColor: {
      type: String,
      default: "#fff",
    },
    // 标签背景色
    labelBackground: {
      type: String,
      default: "rgba(0, 0, 0, 0.5)",
    },
    // 是否显示控制面板
    showControls: {
      type: Boolean,
      default: false,
    },
  },

  data() {
    return {
      sliderPosition: this.initialPosition,
      isDragging: false,
      isVertical: this.vertical,
      dragMode: "drag", // 'drag' or 'hover'
      containerWidth: 0,
      containerHeight: 0,
      imagesLoaded: 0,
      totalImages: 2,
    };
  },

  computed: {
    containerStyle() {
      return {
        width: typeof this.width === "number" ? `${this.width}px` : this.width,
        height: typeof this.height === "number" ? `${this.height}px` : this.height,
        cursor: this.dragMode === "hover" ? (this.isVertical ? "ns-resize" : "ew-resize") : "default",
      };
    },

    foregroundStyle() {
      if (this.isVertical) {
        return {
          clipPath: `inset(0 0 ${100 - this.sliderPosition}% 0)`,
          WebkitClipPath: `inset(0 0 ${100 - this.sliderPosition}% 0)`,
        };
      }
      return {
        clipPath: `inset(0 ${100 - this.sliderPosition}% 0 0)`,
        WebkitClipPath: `inset(0 ${100 - this.sliderPosition}% 0 0)`,
      };
    },

    backgroundStyle() {
      return {
        width: "100%",
        height: "100%",
      };
    },

    dividerStyle() {
      if (this.isVertical) {
        return {
          top: `${this.sliderPosition}%`,
          left: "0",
          width: "100%",
          height: "4px",
          cursor: "ns-resize",
          backgroundColor: this.dividerColor,
        };
      }
      return {
        left: `${this.sliderPosition}%`,
        top: "0",
        height: "100%",
        width: "4px",
        cursor: "ew-resize",
        backgroundColor: this.dividerColor,
      };
    },

    beforeLabelStyle() {
      const baseStyle = {
        backgroundColor: this.labelBackground,
      };
      if (this.isVertical) {
        return {
          ...baseStyle,
          top: "10px",
          left: "10px",
        };
      }
      return {
        ...baseStyle,
        top: "10px",
        left: "10px",
      };
    },

    afterLabelStyle() {
      const baseStyle = {
        backgroundColor: this.labelBackground,
      };
      if (this.isVertical) {
        return {
          ...baseStyle,
          bottom: "10px",
          right: "10px",
        };
      }
      return {
        ...baseStyle,
        top: "10px",
        right: "10px",
      };
    },

    percentage() {
      return Math.round(this.sliderPosition);
    },
  },

  mounted() {
    this.$nextTick(() => {
      this.measureContainer();
      window.addEventListener("resize", this.measureContainer);

      if (this.dragMode === "hover") {
        this.$refs.container.addEventListener("mousemove", this.handleMouseMove);
        this.$refs.container.addEventListener("mouseleave", this.handleMouseLeave);
      }
    });
  },

  beforeDestroy() {
    window.removeEventListener("resize", this.measureContainer);
    if (this.$refs.container) {
      this.$refs.container.removeEventListener("mousemove", this.handleMouseMove);
      this.$refs.container.removeEventListener("mouseleave", this.handleMouseLeave);
    }
    this.stopDrag();
  },

  methods: {
    handleImageLoad() {
      this.imagesLoaded++;
      if (this.imagesLoaded === this.totalImages) {
        this.$nextTick(() => {
          this.measureContainer();
        });
      }
    },

    measureContainer() {
      if (this.$refs.container) {
        this.containerWidth = this.$refs.container.clientWidth;
        this.containerHeight = this.$refs.container.clientHeight;
      }
    },

    startDrag(event) {
      if (this.dragMode !== "drag") return;

      event.preventDefault();
      this.isDragging = true;

      const moveEvent = this.isVertical ? "mousemove" : "mousemove";
      const upEvent = "mouseup";

      document.addEventListener(moveEvent, this.handleDrag);
      document.addEventListener(upEvent, this.stopDrag);

      // 触摸屏支持
      if (event.type === "touchstart") {
        document.addEventListener("touchmove", this.handleDrag);
        document.addEventListener("touchend", this.stopDrag);
      }
    },

    handleDrag(event) {
      if (!this.isDragging) return;

      event.preventDefault();
      const rect = this.$refs.container.getBoundingClientRect();

      let clientPos;
      if (this.isVertical) {
        clientPos = event.type.includes("touch") ? event.touches[0].clientY : event.clientY;
        const relativePos = clientPos - rect.top;
        const percentage = (relativePos / rect.height) * 100;
        this.sliderPosition = Math.max(0, Math.min(100, percentage));
      } else {
        clientPos = event.type.includes("touch") ? event.touches[0].clientX : event.clientX;
        const relativePos = clientPos - rect.left;
        const percentage = (relativePos / rect.width) * 100;
        this.sliderPosition = Math.max(0, Math.min(100, percentage));
      }
    },

    handleMouseMove(event) {
      if (this.dragMode !== "hover" || this.isDragging) return;

      const rect = this.$refs.container.getBoundingClientRect();

      if (this.isVertical) {
        const relativePos = event.clientY - rect.top;
        const percentage = (relativePos / rect.height) * 100;
        this.sliderPosition = Math.max(0, Math.min(100, percentage));
      } else {
        const relativePos = event.clientX - rect.left;
        const percentage = (relativePos / rect.width) * 100;
        this.sliderPosition = Math.max(0, Math.min(100, percentage));
      }
    },

    handleMouseLeave() {
      if (this.dragMode === "hover") {
        this.sliderPosition = this.initialPosition;
      }
    },

    stopDrag() {
      this.isDragging = false;
      document.removeEventListener("mousemove", this.handleDrag);
      document.removeEventListener("mouseup", this.stopDrag);
      document.removeEventListener("touchmove", this.handleDrag);
      document.removeEventListener("touchend", this.stopDrag);
    },

    handleSliderChange(event) {
      this.sliderPosition = parseInt(event.target.value);
    },

    setPosition(position) {
      this.sliderPosition = position;
    },

    toggleDirection() {
      this.isVertical = !this.isVertical;
      this.sliderPosition = 50; // 重置到中间
    },

    updateDragMode() {
      // 移除旧的监听器
      if (this.$refs.container) {
        this.$refs.container.removeEventListener("mousemove", this.handleMouseMove);
        this.$refs.container.removeEventListener("mouseleave", this.handleMouseLeave);
      }

      // 添加新的监听器
      if (this.dragMode === "hover") {
        this.$nextTick(() => {
          this.$refs.container.addEventListener("mousemove", this.handleMouseMove);
          this.$refs.container.addEventListener("mouseleave", this.handleMouseLeave);
        });
      }
    },
  },
};
</script>

<style scoped>
.image-comparison-container {
  font-family: "Arial", sans-serif;
  /* max-width: 1800px;
  min-width: 1200px; */
  margin: 0 auto;
}

.comparison-wrapper {
  position: relative;
  overflow: hidden;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  background-color: #f5f5f5;
}

.image-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.comparison-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.foreground-image {
  z-index: 2;
  clip-path: inset(0 50% 0 0);
  -webkit-clip-path: inset(0 50% 0 0);
}

.divider {
  position: absolute;
  z-index: 3;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.divider-line {
  height: 100%;
  width: 2px;
  background-color: rgba(255, 255, 255, 0.8);
}

.divider-handle {
  position: absolute;
  width: 40px;
  height: 40px;
  background-color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.divider-handle:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
}

.handle-icon {
  display: flex;
  align-items: center;
  gap: 2px;
}

.handle-icon svg {
  width: 20px;
  height: 20px;
  fill: #333;
}

.label {
  position: absolute;
  z-index: 3;
  color: white;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: bold;
  pointer-events: none;
}

.percentage-display {
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: bold;
  z-index: 3;
}

.controls {
  margin-top: 20px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.slider-container {
  margin-bottom: 20px;
}

.slider {
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: #ddd;
  outline: none;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.slider:hover {
  opacity: 1;
}

.slider::-webkit-slider-thumb {
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #4caf50;
  cursor: pointer;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.slider::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #4caf50;
  cursor: pointer;
  border: none;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.button-group {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.control-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  background: #e9ecef;
  color: #333;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  flex: 1;
  min-width: 120px;
}

.control-btn:hover {
  background: #dee2e6;
  transform: translateY(-2px);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.control-btn.active {
  background: #4caf50;
  color: white;
  box-shadow: 0 2px 5px rgba(76, 175, 80, 0.3);
}

.mode-selector {
  display: flex;
  gap: 20px;
  justify-content: center;
  padding: 15px;
  background: white;
  border-radius: 4px;
  border: 1px solid #dee2e6;
}

.mode-option {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  color: #555;
}

.mode-option input[type="radio"] {
  cursor: pointer;
}

@media (max-width: 768px) {
  .controls {
    padding: 15px;
  }

  .button-group {
    flex-direction: column;
  }

  .control-btn {
    min-width: 100%;
  }

  .mode-selector {
    flex-direction: column;
    gap: 10px;
  }
}
</style>