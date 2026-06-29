<template>
  <div class="image-comparison-container">
    <div class="btn-op">
      <a-button
        type="primary"
        @mousedown="sliderPosition = 100"
        @mouseup="sliderPosition = 100"
        @mouseleave="sliderPosition = 0"
      >
        按住隐藏HS后图像
      </a-button>
    </div>
    <div class="comparison-wrapper" ref="container" :style="containerStyle">
      <!-- 背景图片（对比图） -->
      <div class="image-container background-image" :style="backgroundStyle">
        <img :src="afterImage" :alt="afterAlt" ref="afterImg" @load="handleImageLoad" class="comparison-image" />
      </div>

      <!-- 前景图片（原图） -->
      <div class="image-container foreground-image" :style="foregroundStyle" ref="foreground">
        <img :src="beforeImage" :alt="beforeAlt" ref="beforeImg" @load="handleImageLoad" class="comparison-image" />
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
    // 容器尺寸
    width: {
      type: [String, Number],
      default: "100%",
    },
    height: {
      type: [String, Number],
      default: "500px",
    },
    // 初始分割位置 (0-100)
    // initialPosition: {
    //   type: Number,
    //   default: 50,
    //   validator: (value) => value >= 0 && value <= 100,
    // },
  },

  data() {
    return {
      sliderPosition: 0,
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
  },

  mounted() {
    this.$nextTick(() => {
      this.measureContainer();
      window.addEventListener("resize", this.measureContainer);
    });
  },

  beforeDestroy() {
    window.removeEventListener("resize", this.measureContainer);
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
  },
};
</script>

<style scoped>
.image-comparison-container {
  font-family: "Arial", sans-serif;
  /* max-width: 1800px;
  min-width: 1200px; */
  margin: 0 auto;
  position: relative;
}
.btn-op {
  text-align: right;
  position: absolute;
  right: 0;
  top: 0;
  z-index: 100;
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
</style>