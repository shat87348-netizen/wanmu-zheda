<template>
  <div class="image-gallery" ref="galleryContainer">
    <!-- 左箭头：仅在可滚动且悬停时显示 -->
    <div class="gallery-arrow left" @click="handlePrev" v-show="showLeftArrow && hover">
      <a-icon type="left" />
    </div>

    <!-- 图片长廊主体（监听鼠标悬停） -->
    <div
      class="gallery-track-wrapper"
      @mousedown="onDragStart"
      @mousemove="onDragMove"
      @mouseup="onDragEnd"
      @mouseleave="handleMouseLeave"
      @mouseenter="hover = true"
    >
      <ul class="gallery-track" :style="trackStyle" :class="{ dragging: isDragging }">
        <li
          v-for="(image, index) in images"
          :key="index"
          class="gallery-item"
          :style="itemStyle"
          @click="itemClick(image, index)"
        >
          <div class="device-name">
            {{ image.deviceName }}
          </div>
          <img :src="image.src" :alt="image.alt || 'image'" />
        </li>
      </ul>
    </div>

    <!-- 右箭头：仅在可滚动且悬停时显示 -->
    <div class="gallery-arrow right" @click="handleNext" v-show="showRightArrow && hover">
      <a-icon type="right" />
    </div>
  </div>
</template>

<script>
export default {
  name: "ImageGallery",
  props: {
    images: {
      type: Array,
      required: true,
      default: () => [],
    },
    imgWidth: {
      type: Number,
      default: 200,
    },
    imgHeight: {
      type: Number,
      default: 150,
    },
    gap: {
      type: Number,
      default: 10,
    },
  },
  data() {
    return {
      containerWidth: 0,
      currentTranslateX: 0,
      isDragging: false,
      dragStartX: 0,
      dragStartTranslateX: 0,
      transitionEnabled: false,
      hover: false, // 是否悬停在图片区域
    };
  },
  computed: {
    itemWidth() {
      return this.imgWidth + this.gap;
    },
    totalWidth() {
      return this.images.length * this.itemWidth - this.gap;
    },
    maxTranslateX() {
      return Math.min(0, this.containerWidth - this.totalWidth);
    },
    showLeftArrow() {
      return this.currentTranslateX < 0;
    },
    showRightArrow() {
      return this.currentTranslateX > this.maxTranslateX;
    },
    itemStyle() {
      return {
        width: this.imgWidth + "px",
        height: this.imgHeight + "px",
        marginRight: this.gap + "px",
        marginLeft: this.gap + "px",
      };
    },
    trackStyle() {
      return {
        transform: `translateX(${this.currentTranslateX}px)`,
        transition: this.transitionEnabled ? "transform 0.3s ease" : "none",
      };
    },
  },
  mounted() {
    this.updateContainerWidth();
    window.addEventListener("resize", this.updateContainerWidth);
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.updateContainerWidth);
  },
  methods: {
    itemClick(imgage, index) {
      this.$emit("onClick", imgage, index);
    },
    updateContainerWidth() {
      this.$nextTick(() => {
        if (this.$refs.galleryContainer) {
          this.containerWidth = this.$refs.galleryContainer.clientWidth;
          this.adjustTranslateX();
        }
      });
    },
    adjustTranslateX() {
      if (this.currentTranslateX > 0) this.currentTranslateX = 0;
      else if (this.currentTranslateX < this.maxTranslateX) this.currentTranslateX = this.maxTranslateX;
    },
    setTranslateX(value, useTransition = false) {
      this.transitionEnabled = useTransition;
      let newValue = value;
      if (newValue > 0) newValue = 0;
      else if (newValue < this.maxTranslateX) newValue = this.maxTranslateX;
      this.currentTranslateX = newValue;
    },
    handlePrev() {
      const newTranslateX = this.currentTranslateX + this.itemWidth;
      this.setTranslateX(newTranslateX, true);
    },
    handleNext() {
      const newTranslateX = this.currentTranslateX - this.itemWidth;
      this.setTranslateX(newTranslateX, true);
    },
    onDragStart(e) {
      e.preventDefault();
      this.isDragging = true;
      this.transitionEnabled = false;
      this.dragStartX = e.clientX;
      this.dragStartTranslateX = this.currentTranslateX;
      document.addEventListener("mousemove", this.onDragMove);
      document.addEventListener("mouseup", this.onDragEnd);
    },
    onDragMove(e) {
      if (!this.isDragging) return;
      e.preventDefault();
      const deltaX = e.clientX - this.dragStartX;
      const newTranslateX = this.dragStartTranslateX + deltaX;
      this.setTranslateX(newTranslateX, false);
    },
    onDragEnd(e) {
      console.log(e);
      if (!this.isDragging) return;
      this.isDragging = false;
      document.removeEventListener("mousemove", this.onDragMove);
      document.removeEventListener("mouseup", this.onDragEnd);
      if (this.currentTranslateX > 0) {
        this.setTranslateX(0, true);
      } else if (this.currentTranslateX < this.maxTranslateX) {
        this.setTranslateX(this.maxTranslateX, true);
      }
    },
    handleMouseLeave(e) {
      this.onDragEnd(e);
      this.hover = false;
    },
  },
};
</script>

<style lang="less" scoped>
.image-gallery {
  position: relative;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  user-select: none;
  .gallery-track-wrapper {
    overflow: hidden;
    cursor: grab;

    &:active {
      cursor: grabbing;
    }
  }

  .gallery-track {
    display: flex;
    list-style: none;
    margin: 0;
    padding: 0;
    will-change: transform;

    &.dragging {
      transition: none !important;
    }
  }

  .gallery-item {
    flex-shrink: 0;
    box-sizing: border-box;
    // background: rgba(255, 255, 255, 0.1);
    background: rgb(36 43 53);
    padding-left: 10px;
    padding-right: 10px;
    .device-name {
      text-align: left;
      font-size: 14px;
      height: 30px;
      line-height: 30px;
      font-weight: bold;
      cursor: pointer;
      padding-left: 0.5em;
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      pointer-events: none;
    }
  }

  .gallery-arrow {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 40px;
    height: 40px;
    background-color: rgba(0, 0, 0, 0.5);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 20px;
    cursor: pointer;
    z-index: 1;
    transition: background-color 0.3s, opacity 0.2s;
    opacity: 0.9;

    &:hover {
      background-color: rgba(0, 0, 0, 0.8);
    }

    &.left {
      left: 10px;
    }

    &.right {
      right: 10px;
    }
  }
}
</style>
