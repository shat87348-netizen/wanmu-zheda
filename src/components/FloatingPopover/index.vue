<!-- FloatingPopover.vue -->
<template>
  <div class="floating-popover" ref="triggerContainer">
    <!-- 触发元素插槽 -->
    <div
      ref="trigger"
      class="trigger-element"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
      @click="handleClick"
      @focus="handleFocus"
      @blur="handleBlur"
    >
      <slot name="trigger">
        <a-button type="link">悬浮/点击</a-button>
      </slot>
    </div>

    <!-- 浮层 -->
    <transition name="fade">
      <div
        v-if="visible"
        ref="popup"
        class="popup-container"
        :style="popupStyle"
        @mouseenter="handlePopupEnter"
        @mouseleave="handlePopupLeave"
      >
        <!-- 标题插槽 -->
        <div v-if="$slots.title || title" class="popup-title">
          <slot name="title">
            {{ title }}
          </slot>
        </div>
        <!-- 内容插槽 -->
        <div class="popup-content">
          <slot></slot>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
export default {
  name: "FloatingPopover",
  props: {
    // 触发方式：hover | click | focus
    trigger: {
      type: String,
      default: "hover",
      validator: val => ["hover", "click", "focus"].includes(val),
    },
    // 标题（简单文本，推荐使用 title 插槽）
    title: {
      type: String,
      default: "",
    },
    // 鼠标与浮层的偏移量（px）
    offsetX: {
      type: Number,
      default: 12,
    },
    offsetY: {
      type: Number,
      default: 12,
    },
    // 延迟显示/隐藏（ms）
    showDelay: {
      type: Number,
      default: 100,
    },
    hideDelay: {
      type: Number,
      default: 150,
    },
  },
  data() {
    return {
      visible: false,
      popupStyle: {
        top: "0px",
        left: "0px",
      },
      showTimer: null,
      hideTimer: null,
      isMouseOverPopup: false, // 鼠标是否在浮层上
      currentMouseX: 0,
      currentMouseY: 0,
    };
  },
  mounted() {
    // 监听全局滚动，隐藏浮层（可选）
    window.addEventListener("scroll", this.handleScroll, true);
  },
  beforeDestroy() {
    window.removeEventListener("scroll", this.handleScroll, true);
    this.clearTimers();
  },
  methods: {
    clearTimers() {
      if (this.showTimer) clearTimeout(this.showTimer);
      if (this.hideTimer) clearTimeout(this.hideTimer);
    },
    updatePosition(mouseX, mouseY) {
      this.$nextTick(() => {
        if (!this.$refs.popup) return;
        const popupRect = this.$refs.popup.getBoundingClientRect();
        let top = mouseY + this.offsetY;
        let left = mouseX + this.offsetX;

        // 边界检测（防止超出视口）
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        if (left + popupRect.width > viewportWidth) {
          left = mouseX - popupRect.width - this.offsetX;
        }
        if (top + popupRect.height > viewportHeight) {
          top = mouseY - popupRect.height - this.offsetY;
        }
        // 避免超出左/上边界
        left = Math.max(5, left);
        top = Math.max(5, top);

        this.popupStyle = {
          top: `${top}px`,
          left: `${left}px`,
        };
      });
    },
    show(mouseX, mouseY) {
      this.clearTimers();
      this.showTimer = setTimeout(() => {
        this.visible = true;
        this.currentMouseX = mouseX;
        this.currentMouseY = mouseY;
        this.updatePosition(mouseX, mouseY);
        // 监听鼠标移动以实时更新位置（仅当触发方式为 hover 时）
        if (this.trigger === "hover") {
          window.addEventListener("mousemove", this.onMouseMove);
        }
      }, this.showDelay);
    },
    hide() {
      this.clearTimers();
      // 如果鼠标在浮层上且触发方式为 hover，不隐藏
      if (this.trigger === "hover" && this.isMouseOverPopup) {
        return;
      }
      this.hideTimer = setTimeout(() => {
        this.visible = false;
        if (this.trigger === "hover") {
          window.removeEventListener("mousemove", this.onMouseMove);
        }
      }, this.hideDelay);
    },
    onMouseMove(e) {
      if (this.visible) {
        this.currentMouseX = e.clientX;
        this.currentMouseY = e.clientY;
        this.updatePosition(e.clientX, e.clientY);
      }
    },
    // 触发事件处理
    handleMouseEnter(e) {
      if (this.trigger !== "hover") return;
      this.show(e.clientX, e.clientY);
    },
    handleMouseLeave() {
      if (this.trigger !== "hover") return;
      if (!this.isMouseOverPopup) {
        this.hide();
      }
    },
    handleClick(e) {
      if (this.trigger !== "click") return;
      if (this.visible) {
        this.hide();
      } else {
        this.show(e.clientX, e.clientY);
      }
    },
    handleFocus(e) {
      if (this.trigger !== "focus") return;
      this.show(e.clientX, e.clientY);
    },
    handleBlur() {
      if (this.trigger !== "focus") return;
      this.hide();
    },
    handlePopupEnter() {
      if (this.trigger === "hover") {
        this.isMouseOverPopup = true;
        this.clearTimers(); // 取消隐藏定时器
      }
    },
    handlePopupLeave() {
      if (this.trigger === "hover") {
        this.isMouseOverPopup = false;
        this.hide();
      }
    },
    handleScroll() {
      // 滚动时隐藏浮层
      if (this.visible) this.hide();
    },
  },
};
</script>

<style lang="less" scoped>
.floating-popover {
  display: inline-block;
}

.trigger-element {
  display: inline-block;
  cursor: pointer;
}

// 浮层样式（黑色主题）
.popup-container {
  position: fixed;
  z-index: 1000;
  min-width: 120px;
  // max-width: 300px;
  background-color: #1f1f1f;
  border: 1px solid #3a3a3a;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  color: #d9d9d9;
  font-size: 13px;
  line-height: 1.5;
  pointer-events: auto; // 允许鼠标交互，以便移入浮层不消失
}

.popup-title {
  padding: 10px 16px;
  border-bottom: 1px solid #3a3a3a;
  font-weight: 500;
  color: #e5e5e5;
  display: flex;
  align-items: center;
  gap: 6px;
}

.popup-content {
  // padding: 12px 16px;
}

// 淡入淡出动画
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter,
.fade-leave-to {
  opacity: 0;
}
</style>
