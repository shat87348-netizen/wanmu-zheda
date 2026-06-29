<template>
  <div class="battle-overview">
    <h1 class="battle-title">{{ title }}</h1>
    <div
      class="battle-image"
      :style="{height: imgHeight + 'px' }"
    >
      <image-polygons
        :image-src="overviewImage.src"
        :polygons="overviewImage.polygons"
        show-polygons
        border-color="#00ff00"
        fill-color="rgba(0,255,0,0.2)"
        :show-labels="false"
        label-font="14px bold Microsoft YaHei"
        label-color="#333"
        label-background="rgba(255,255,200,0.9)"
        @polygon-click="handlePolygonClick"
      />
    </div>
  </div>
</template>

<script>
import ImagePolygons from "@/components/ImagePolygons";
export default {
  name: "PolygonsOverview",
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
    ImagePolygons,
  },
  methods: {
    handlePolygonClick() {},
  },
};
</script>

<style lang="less" scoped>
.battle-overview {
  //   margin: 0 auto;
  padding: 0;

  .battle-title {
    font-weight: bold;
    font-size: 12px;
    // color: #333;
    color: rgba(255, 255, 255, 0.8);
    text-align: left;
    border-bottom: 1px solid rgba(255, 255, 255, 0.15);
    height: 25px;
    line-height: 25px;
    padding-left: 1em;
  }

  .battle-image {
    margin: 0 auto;
  }
}
</style>