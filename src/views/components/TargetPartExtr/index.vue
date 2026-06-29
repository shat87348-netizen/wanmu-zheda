<template>
  <div class="warp">
    <!-- <h2 class="section-title">{{ targetName }}</h2> -->
    <a-row :gutter="16">
      <a-col :span="8" v-for="(item, index) in hsPreImages" :key="index">
        <div class="image-card" v-if="index === 0">
          <div class="image-title-group">
            <div class="img-title">
              <strong>{{ item.label }}</strong>
            </div>
            <div class="op-btn-group">
              <a-button-group>
                <a-button v-show="specialEdit" @click="editAnnotate(item, 'pre')" size="small">
                  <a-icon type="form" />
                </a-button>
                <!-- 1. 使用相对定位容器包裹按钮和select -->
                <span ref="filterBtnContainer" class="filter-wrapper">
                  <a-button @click="event => toggleSelect(event, 'pre')" size="small">
                    <a-icon type="filter" />
                  </a-button>
                  <!-- 2. select组件绝对定位在按钮正下方 -->
                  <div v-show="showSelect[0]" class="select-dropdown" ref="selectDropdown">
                    <a-select
                      :value="selectedValue"
                      mode="multiple"
                      placeholder="请选择部件"
                      style="width: 160px"
                      allowClear
                      @change="handleSelectChange"
                      :getPopupContainer="triggerNode => triggerNode.parentNode"
                      open
                    >
                      <a-select-option v-for="d in filterSeletion" :key="d.key">{{ d.label }}</a-select-option>
                    </a-select>
                  </div>
                </span>
                <a-button type="primary" @click="item.show = !item.show" size="small">
                  <a-icon :type="item.show ? 'eye-invisible' : 'eye'" />
                </a-button>
              </a-button-group>
            </div>
          </div>
          <!-- <img :src="item.src" :alt="item.label" class="top-image" /> -->
          <div class="image-wrap">
            <image-polygons
              :image-src="item.src"
              :polygons="coloredAnnotations(item.polygons)"
              :show-polygons.sync="item.show"
              :polygon-visibility="visibility"
              border-color="#00ff00"
              fill-color="transparent"
              :show-labels="index === 0"
              label-font="11px sans-serif"
              label-color="#000000"
              label-align="left"
              label-background="#e3493a"
              @polygon-click="polygonClick"
            />
          </div>
        </div>
        <div class="image-card" v-else>
          <div class="image-title-group">
            <div class="img-title">
              <strong>{{ item.label }}</strong>
            </div>
            <div>
              <a-tag
                v-for="tag in tagList"
                :key="tag.value"
                style="cursor: pointer"
                :color="fusedStatesOfHsPre[index] === tag.value ? tag.activeColor : ''"
                @click="toggleFused('pre', index, tag.value)"
              >
                {{ tag.label }}
              </a-tag>
            </div>
          </div>
          <div class="image-wrap">
            <!-- <img :src="item.src" :alt="item.label" class="top-image" /> -->
            <segment-overlay
              ref="segmentOverlay"
              :original-image="hsPreImagesOriginalUrl"
              :cut-image="item.src"
              :fused="fusedStatesOfHsPre[index]"
              :opacity="opacityValue"
              :show-controls="false"
              :show-legend="true"
              :enable-hover="true"
              @segment-click="info => handleSegmentClick('pre', index, info)"
            />
          </div>
        </div>
      </a-col>
    </a-row>
    <a-row :gutter="16" style="margin-top: 20px">
      <a-col :span="8" v-for="(item, index) in hsPostImages" :key="index">
        <div class="image-card" v-if="index === 0">
          <div class="image-title-group">
            <div class="img-title">
              <strong>{{ item.label }}</strong>
            </div>
            <div class="op-btn-group">
              <a-button-group>
                <a-button v-show="specialEdit" @click="editAnnotate(item, 'post')" size="small">
                  <a-icon type="form" />
                </a-button>
                <!-- 1. 使用相对定位容器包裹按钮和select -->
                <span ref="filterBtnContainer" class="filter-wrapper">
                  <a-button @click="event => toggleSelect(event, 'post')" size="small">
                    <a-icon type="filter" />
                  </a-button>
                  <!-- 2. select组件绝对定位在按钮正下方 -->
                  <div v-show="showSelect[1]" class="select-dropdown" ref="selectDropdown">
                    <a-select
                      :value="selectedValue"
                      mode="multiple"
                      placeholder="请选择部件"
                      style="width: 160px"
                      allowClear
                      @change="handleSelectChange"
                      :getPopupContainer="triggerNode => triggerNode.parentNode"
                      open
                    >
                      <a-select-option v-for="d in filterSeletion" :key="d.key">{{ d.label }}</a-select-option>
                    </a-select>
                  </div>
                </span>
                <a-button type="primary" @click="item.show = !item.show" size="small">
                  <a-icon :type="item.show ? 'eye-invisible' : 'eye'" />
                </a-button>
              </a-button-group>
            </div>
          </div>
          <!-- <img :src="item.src" :alt="item.label" class="top-image" /> -->
          <div class="image-wrap">
            <image-polygons
              :image-src="item.src"
              :polygons="coloredAnnotations(item.polygons)"
              :show-polygons.sync="item.show"
              :polygon-visibility="visibility"
              border-color="#00ff00"
              fill-color="transparent"
              :show-labels="index === 0"
              label-font="11px sans-serif"
              label-color="#000000"
              label-align="left"
              label-background="#e3493a"
              @polygon-click="polygonClick"
            />
          </div>
        </div>
        <div class="image-card" v-else>
          <div class="image-title-group">
            <div class="img-title">
              <strong>{{ item.label }}</strong>
            </div>
            <div>
              <a-tag
                v-for="tag in tagList"
                :key="tag.value"
                style="cursor: pointer"
                :color="fusedStatesOfHsOfAfter[index] === tag.value ? tag.activeColor : ''"
                @click="toggleFused('post', index, tag.value)"
              >
                {{ tag.label }}
              </a-tag>
            </div>
          </div>
          <div class="image-wrap">
            <!-- <img :src="item.src" :alt="item.label" class="top-image" /> -->
            <segment-overlay
              ref="segmentOverlay"
              :original-image="hsPostImagesOriginalUrl"
              :cut-image="item.src"
              :fused="fusedStatesOfHsOfAfter[index]"
              :opacity="opacityValue"
              :show-controls="false"
              :show-legend="true"
              :enable-hover="true"
              @segment-click="info => handleSegmentClick('post', index, info)"
            />
          </div>
        </div>
      </a-col>
    </a-row>
  </div>
</template>

<script>
import ImagePolygons from "@/components/ImagePolygons";
import SegmentOverlay from "@/components/SegmentOverlay";
import { withSeverityColors } from "@/utils/task/severityColor";
export default {
  name: "TargetPartExtr",
  components: {
    ImagePolygons,
    SegmentOverlay,
  },
  props: {
    visibility: {
      type: Object,
      default: () => {},
    },
    specialEdit: {
      type: Boolean,
      default: false,
    },
    target: {
      type: Object,
      require: true,
      validator: value => {
        // 可选的验证：每个元素是否包含name, icon, key字段
        return (
          Object.prototype.hasOwnProperty.call(value, "name") &&
          Object.prototype.hasOwnProperty.call(value, "hsPreImages") &&
          Object.prototype.hasOwnProperty.call(value, "hsPostImages") &&
          Array.isArray(value.hsPreImages) &&
          Array.isArray(value.hsPostImages)
        );
      },
    },
    filterParts: {
      type: Array,
      default: () => [],
    },
    filterSeletion: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      selectedAnnotaion: null,
      selectedValue: [], // 选中的过滤值（多选）
      showSelect: [false, false], //控制select显示/隐藏

      opacityValue: 50,
      fusedStatesOfHsPre: [], // 存储每个项的 fused 状态
      fusedStatesOfHsOfAfter: [], // 存储每个项的 fused 状态
      tagList: [
        { label: "原图", value: 0, activeColor: "#2db7f5" },
        { label: "切割", value: 1, activeColor: "#87d068" },
        { label: "融合", value: 2, activeColor: "#108ee9" },
      ],
    };
  },
  computed: {
    targetName() {
      return this.target.name;
    },
    hsPreImages() {
      return this.target.hsPreImages.map(img => Object.assign(img, { fused: false }));
    },

    hsPostImages() {
      return this.target.hsPostImages.map(img => Object.assign(img, { fused: true }));
    },

    hsPreImagesOriginalUrl() {
      return this.hsPreImages && this.hsPreImages.length > 0 && this.hsPreImages[0].src
        ? this.hsPreImages[0].src
        : null;
    },

    hsPostImagesOriginalUrl() {
      return this.hsPostImages && this.hsPostImages.length > 0 && this.hsPostImages[0].src
        ? this.hsPostImages[0].src
        : null;
    },
  },
  watch: {
    hsPreImages: {
      immediate: true,
      handler() {
        // 初始化 fusedStates，长度与 hsPreImages 一致
        this.fusedStatesOfHsPre = [0, 2, 2];
      },
    },
    hsPostImages: {
      immediate: true,
      handler() {
        // 初始化 fusedStates，长度与 hsPostImages 一致
        this.fusedStatesOfHsOfAfter = [0, 2, 2];
      },
    },
  },
  methods: {
    handleSegmentClick(category, index, segment) {
      console.log(category, index, segment);
    },
    toggleFused(category, index, fused) {
      if (category === "post") {
        return this.$set(this.fusedStatesOfHsOfAfter, index, fused);
      }
      return this.$set(this.fusedStatesOfHsPre, index, fused);
    },
    handleSelectChange(value) {
      this.selectedValue = value;
      this.$emit("selected-filter", value);
    },
    toggleSelect(event, category) {
      event.stopPropagation();
      if (category === "post") {
        return this.$set(this.showSelect, 1, !this.showSelect[1]);
      }
      this.$set(this.showSelect, 0, !this.showSelect[0]);
    },
    filterAnnotations(polygons) {
      return polygons.filter(a => {
        return this.filterParts.includes(a.id);
      });
    },
    coloredAnnotations(polygons) {
      return withSeverityColors(this.filterAnnotations(polygons));
    },
    polygonClick(polygon) {
      this.selectedAnnotaion = polygon;
      this.$emit("handlePolygonClick", polygon);
    },
    editAnnotate(payload, type) {
      this.$emit("editAnnotate", type, this.selectedAnnotaion);
    },
  },
};
</script>

<style scoped>
.warp {
  padding-left: 16px;
  padding-right: 16px;
  flex-shrink: 0;
}

/* 每张图片的卡片样式 */
.image-card {
  background: rgb(36 43 53);
  /* box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08); */
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  text-align: center;
  transition: box-shadow 0.3s;
  padding-bottom: 20px;
}
.image-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}
.image-title {
  text-align: left;
  font-size: 12px;
  height: 30px;
  line-height: 30px;
  padding-left: 1em;
}

.image-wrap {
  height: 380px;
  display: flex;
  align-items: center;
}

.top-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding-left: 16px;
  padding-right: 16px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  /* margin-bottom: 16px; */
  padding-left: 8px;
  border-left: 4px solid #3db389;
  text-align: left;
  color: rgba(255, 255, 255, 0.8);
  height: 30px;
  line-height: 30px;
}

.image-title-group {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  height: 30px;
  line-height: 30px;
}

.img-title {
  font-size: 12px;
  width: 200px;
  text-align: left;
  padding-left: 1em;
}

.filter-wrapper {
  position: relative;
  display: inline-block;
  vertical-align: middle;
  line-height: 1;
}

.select-dropdown {
  position: absolute;
  top: 100%; /* 紧贴按钮下方 */
  left: 0;
  margin-top: 4px; /* 与按钮间距 */
  /* background-color: #fff; */
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  padding: 4px;
  min-width: 168px; /* 与select宽度匹配 */
}

/* 确保select容器没有额外边距影响定位 */
.select-dropdown .ant-select {
  display: block;
}

/* 深色主题 select 样式修正 - 解决白边框问题 */
.select-dropdown /deep/ .ant-select-selection {
  background-color: #2a2a3a !important;
  border-color: #4a4a5a !important; /* 深灰边框，替代白色 */
  color: #e5e5e5 !important;
}

/* 移除聚焦时的蓝色外发光 */
.select-dropdown /deep/ .ant-select-focused .ant-select-selection,
.select-dropdown /deep/ .ant-select-selection:focus,
.select-dropdown /deep/ .ant-select-selection:active {
  border-color: #6a6a80 !important;
  box-shadow: 0 0 0 2px rgba(106, 106, 128, 0.2) !important;
}

/* 悬停时的边框 */
.select-dropdown /deep/ .ant-select-selection:hover {
  border-color: #6a6a80 !important;
}

/* 下拉箭头颜色 */
.select-dropdown /deep/ .ant-select-arrow {
  color: #aaaabc !important;
}

/* 下拉面板容器（如果挂载在父容器内） */
.select-dropdown /deep/ .ant-select-dropdown {
  background-color: #2a2a3a !important;
  border: 1px solid #4a4a5a !important; /* 边框也改为深色 */
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4) !important;
}

/* 下拉选项样式 */
.select-dropdown /deep/ .ant-select-dropdown-menu-item {
  color: #e5e5e5 !important;
}
.select-dropdown /deep/ .ant-select-dropdown-menu-item:hover {
  background-color: #3a3a4a !important;
}
.select-dropdown /deep/ .ant-select-dropdown-menu-item-selected {
  background-color: #3a3a5a !important;
  color: white !important;
}
</style>
