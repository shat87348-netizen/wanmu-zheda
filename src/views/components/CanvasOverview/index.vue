<template>
  <div class="battle-overview" :style="{ maxWidth: imgWidth + 'px' }">
    <h1 class="battle-title">{{ title }}</h1>
    <div class="battle-image" :style="{ width: imgWidth + 'px', height: imgHeight + 'px' }">
      <annotation-canvas :src="overviewImage.src" :annotations="overviewImage.annotations" />
    </div>
  </div>
</template>

<script>
// import AnnotationCanvas from "@/components/Yolo";
import AnnotationCanvas from "@/components/AnnotationCanvas";
export default {
  name: "CanvasOverview",
  props: {
    overviewImage: {
      type: Object,
      default: () => {},
    },
    title: {
      type: String,
      required: true,
    },
    // 图片宽度（px），默认 800px
    imgWidth: {
      type: Number,
      default: 800,
    },
    imgHeight: {
      type: Number,
      default: null,
    },
  },
  components: {
    AnnotationCanvas,
  },
};
</script>

<style lang="less" scoped>
.battle-overview {
  //   margin: 0 auto;
  padding: 0;

  .battle-title {
    font-weight: bold;
    font-size: 16px;
    margin: 0 0 16px 0;
    padding: 0;
    line-height: 1.2;
    color: rgba(255, 255, 255, 0.8);
    text-align: left;
  }

  .battle-image {
    display: block;
    max-width: 100%;
    height: auto;
    // background: rgba(255, 255, 255, 0.1);
    background: rgb(36 43 53);
  }
}
</style>
