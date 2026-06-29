<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" :style="{ color: color }">
    <!-- 外层短 V 形（> 的轮廓） -->
    <path
      d="M6 6 L14 12 L6 18"
      stroke="currentColor"
      :stroke-width="strokeWidth"
      fill="none"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <!-- 内部实心三角形（位于尾部，与外层有间隙） -->
    <polygon points="8,9 8,15 12,12" fill="currentColor" />
  </svg>
</template>

<script>
export default {
  name: "TailArrow",
  props: {
    size: {
      type: [Number, String],
      default: 24,
    },
    color: {
      type: String,
      default: "currentColor",
    },
    strokeWidth: {
      type: [Number, String],
      default: 2,
    },
  },
};
</script>
