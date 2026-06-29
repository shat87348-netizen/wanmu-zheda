<template>
  <div class="image-viewer">
    <div class="image-container" ref="containerRef">
      <div class="zoom-controls">
        <a-icon
          type="zoom-in"
          class="zoom-btn"
          @mousedown="startLongPress($event, 'in')"
          @mouseup="stopLongPress"
          @mouseleave="stopLongPress"
          @touchstart.prevent="startLongPress($event, 'in')"
          @touchend="stopLongPress"
          @touchcancel="stopLongPress"
          :class="{ disabled: isAnimating }"
        />
        <a-icon
          type="zoom-out"
          class="zoom-btn"
          @mousedown="startLongPress($event, 'out')"
          @mouseup="stopLongPress"
          @mouseleave="stopLongPress"
          @touchstart.prevent="startLongPress($event, 'out')"
          @touchend="stopLongPress"
          @touchcancel="stopLongPress"
          :class="{ disabled: isAnimating }"
        />
      </div>

      <img
        ref="imageRef"
        class="viewer-image"
        :src="currentDisplayUrl"
        alt="当前图片"
        @load="onImageLoaded"
        @error="onImageError"
      />
    </div>
  </div>
</template>

<script>
export default {
  name: "ImageViewer",
  props: {
    imageUrl: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      currentDisplayUrl: "",
      scale: 1,
      minScale: 0.5,
      maxScale: 3,
      isAnimating: false,
      animationEndHandler: null,
      longPressTimer: null,
      zoomInterval: null,
    };
  },
  watch: {
    imageUrl: {
      handler(newUrl, oldUrl) {
        if (newUrl === oldUrl) return;
        this.switchToNewImage(newUrl);
      },
      immediate: true,
    },
  },
  beforeDestroy() {
    this.cleanupAnimation();
    this.stopLongPress();
  },
  methods: {
    switchToNewImage(newUrl) {
      if (this.isAnimating) {
        this.cleanupAnimation();
      }
      this.scale = 1;
      this.currentDisplayUrl = newUrl;
      this.isAnimating = true;
    },

    onImageLoaded() {
      if (!this.isAnimating) return;
      this.playZoomInAnimation();
    },

    onImageError() {
      if (this.isAnimating) {
        this.isAnimating = false;
        this.applyTransformScale();
      }
      console.error("图片加载失败:", this.currentDisplayUrl);
    },

    playZoomInAnimation() {
      const img = this.$refs.imageRef;
      if (!img) {
        this.isAnimating = false;
        return;
      }
      img.style.transform = "";
      img.classList.add("zoom-in-animation");

      const onAnimationEnd = () => {
        img.classList.remove("zoom-in-animation");
        img.removeEventListener("animationend", onAnimationEnd);
        this.applyTransformScale();
        this.isAnimating = false;
        this.animationEndHandler = null;
      };

      this.animationEndHandler = onAnimationEnd;
      img.addEventListener("animationend", onAnimationEnd);
    },

    applyTransformScale() {
      const img = this.$refs.imageRef;
      if (img) {
        img.style.transform = `scale(${this.scale})`;
      }
    },

    cleanupAnimation() {
      const img = this.$refs.imageRef;
      if (img && this.animationEndHandler) {
        img.removeEventListener("animationend", this.animationEndHandler);
        img.classList.remove("zoom-in-animation");
      }
      this.animationEndHandler = null;
      this.isAnimating = false;
    },

    zoomStep(delta) {
      if (this.isAnimating) return;
      let newScale = this.scale + delta;
      if (newScale > this.maxScale) newScale = this.maxScale;
      if (newScale < this.minScale) newScale = this.minScale;
      if (newScale !== this.scale) {
        this.scale = newScale;
        this.applyTransformScale();
      }
    },

    startContinuousZoom(delta) {
      if (this.isAnimating) return;
      if (this.zoomInterval) clearInterval(this.zoomInterval);
      this.zoomInterval = setInterval(() => {
        if (this.isAnimating) {
          this.stopLongPress();
          return;
        }
        let newScale = this.scale + delta;
        if (newScale > this.maxScale) {
          newScale = this.maxScale;
          this.stopLongPress();
        }
        if (newScale < this.minScale) {
          newScale = this.minScale;
          this.stopLongPress();
        }
        if (newScale !== this.scale) {
          this.scale = newScale;
          this.applyTransformScale();
        } else {
          this.stopLongPress();
        }
      }, 30);
    },

    startLongPress(event, type) {
      if (this.isAnimating) return;
      // 阻止默认行为，避免长按时选中文字或触发浏览器菜单
      event.preventDefault();
      this.longPressTimer = setTimeout(() => {
        const delta = type === "in" ? 0.02 : -0.02;
        this.startContinuousZoom(delta);
      }, 300);
    },

    stopLongPress() {
      if (this.longPressTimer) {
        clearTimeout(this.longPressTimer);
        this.longPressTimer = null;
      }
      if (this.zoomInterval) {
        clearInterval(this.zoomInterval);
        this.zoomInterval = null;
      }
    },

    handleZoomIn() {
      this.zoomStep(0.2);
    },
    handleZoomOut() {
      this.zoomStep(-0.2);
    },
  },
};
</script>

<style lang="less" scoped>
.image-viewer {
  width: 100%;
  height: 100%;
}

.image-container {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 8px;
  overflow: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.viewer-image {
  display: block;
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  transition: transform 0.2s ease-out;
  will-change: transform;
  transform: scale(1);
}

@keyframes zoomInFromCenter {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.zoom-in-animation {
  animation: zoomInFromCenter 0.3s ease-out forwards !important;
  transition: none !important;
}

.zoom-controls {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 10;
  display: flex;
  gap: 8px;
  background: rgba(0, 0, 0, 0.6);
  padding: 6px 10px;
  border-radius: 4px;
  backdrop-filter: blur(4px);

  .zoom-btn {
    font-size: 18px;
    color: #ffffff;
    cursor: pointer;
    transition: all 0.2s;
    user-select: none;

    &:hover {
      color: #1aa5c4;
      transform: scale(1.1);
    }

    &.disabled {
      cursor: not-allowed;
      opacity: 0.5;
      pointer-events: none;
    }
  }
}
</style>