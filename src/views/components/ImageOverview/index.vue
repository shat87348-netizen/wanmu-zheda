<template>
  <div class="battle-overview">
    <h1 class="battle-title">{{ title }}</h1>
    <div class="battle-image" :style="{height: imgHeight + 'px' }">
      <img
        :src="imageSrc"
        :alt="imageAlt"
      />
    </div>
  </div>
</template>

<script>
export default {
  name: "ImageOverview",
  props: {
    title: {
      type: String,
      required: true,
    },
    imageSrc: {
      type: String,
      required: true,
    },
    imageAlt: {
      type: String,
      default: "战场总览",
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
};
</script>

<style lang="less" scoped>
.battle-overview {
  //   margin: 0 auto;
  // padding-bottom: 10px;
  // background: rgba(255, 255, 255, 0.1);
  .battle-title {
    font-weight: bold;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.8);
    text-align: left;
    height: 25px;
    line-height: 25px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.15);
    padding-left: 1em;
  }

  .battle-image {
    height: auto;
    padding-left: 6px;
    padding-right: 6px;
    img {
      height: 100%;
      width: 100%;
      object-fit: cover;
    }
  }
}
</style>