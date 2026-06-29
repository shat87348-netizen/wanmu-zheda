<template>
  <div class="o-cantainer">
    <div class="btn-group">
      <a-radio-group v-model="mode" button-style="solid">
        <a-radio-button value="global"> 全局显示 </a-radio-button>
        <a-radio-button value="juanlian"> 卷帘显示 </a-radio-button>
        <a-radio-button value="chongdie"> 重叠显示 </a-radio-button>
      </a-radio-group>
    </div>
    <div class="inner-content">
      <template v-if="mode === 'chongdie'">
        <ImageOverlapping :before-image="topImages[0]['src']" :after-image="topImages[1]['src']" :height="1000" />
      </template>
      <template v-if="mode === 'juanlian'">
        <ImageSwipeComparison
          :before-image="topImages[0]['src']"
          :after-image="topImages[1]['src']"
          :before-label="'hs前'"
          :after-label="'hs后'"
          :initial-position="50"
          :height="1000"
          :show-percentage="false"
          :divider-color="'#4CAF50'"
        />
      </template>
      <template v-if="mode === 'global'">
        <div class="global-btn">
          <a-switch
            v-model="showPercentage"
            :disabled="loading"
            checked-children="匹配显示"
            un-checked-children="隐藏匹配显示"
          />
          <a-switch
            v-model="showMatrix"
            :disabled="loading"
            checked-children="显示H矩阵"
            un-checked-children="隐藏H矩阵"
          />
        </div>
        <!-- :transform-matrix="[0.866, 0.5, -0.5, 0.866, 0, 0]" [0.433, 0.25, -0.25, 0.433, 0, 0] [1, 0, 0, 0, 1, 0]-->
        <!-- :after-box="[0.3, 0.4, 0.6, 0.8]" -->
        <ImagePairWithTransform
          :before-image-src="topImages[0]['src']"
          :after-image-src="topImages[1]['src']"
          :before-box="topImages[0]['annoBox']"
          :after-box="topImages[1]['annoBox']"
          :transform-matrix="transformMatrix"
          :gap="60"
          :left-fixed-height="300"
          :show-projection="showPercentage"
          :left-label="'HS前'"
          :right-label="'HS后'"
          boxFormat="xyxy"
        />
      </template>
    </div>
    <a-modal title="图像H矩阵" v-model="showMatrix" centered :footer="null" @cancel="closeModal">
      <div class="matrix-display-can">
        <matrix-display
          :data="matrix1"
          :container-style="{ marginTop: '20px' }"
          :cell-width="'120px'"
          :cell-height="'80px'"
          :align="'center'"
          :bracket-font-size="'3em'"
        />
      </div>
    </a-modal>
  </div>
</template>

<script>
import { registration } from "@/api/analysis";
import { default as u302png, default as u303png } from "@/assets/car/skeleton-placeholder.svg";
import ImageOverlapping from "@/components/ImageOverlapping";
import ImagePairWithTransform from "@/components/ImagePairWithTransform";
import ImageSwipeComparison from "@/components/ImageSwiperComparision";
import MatrixDisplay from "@/components/MatrixDisplay";
export default {
  name: "ImageMatching",
  components: {
    ImageSwipeComparison,
    ImageOverlapping,
    MatrixDisplay,
    ImagePairWithTransform,
  },
  data() {
    return {
      topImages: [
        {
          label: "HS前",
          src: u302png,
          annoBox: [0.2, 0.3, 0.2, 0.3],
        },
        {
          label: "HS后",
          src: u303png,
          annoBox: [0.2, 0.3, 0.2, 0.3],
        },
      ],
      mode: "global",
      option: "",
      matrix1: [
        [0.31, 0.51, 0],
        [0.22, 0.688, 0.577],
        [0, 0, 1],
      ],
      showPercentage: false,
      showMatrix: false,
      loading: true,
    };
  },
  computed: {
    transformMatrix() {
      //return [0.866, 0.5, -0.5, 0.866, 0, 0];
      const ret = [];
      for (let i = 0; i < 6; i++) {
        // 这里标准的图像变形矩阵和canvas api的参数的对应关系需要关注，后面可能有调整
        ret[i] = this.matrix1[Math.floor(i / 3)][i % 3];
      }
      return ret;
    },
    taskNo() {
      return this.$route.query.taskNo;
    },
  },
  methods: {
    registrationDetail(taskNo) {
      if (!taskNo) {
        return;
      }
      registration(taskNo).then(res => {
        if (res.code === 0) {
          this.loading = false;
          const convert = anno => {
            const { x1, y1, x2, y2 } = anno;
            return [x1, y1, x2, y2];
          };
          const { pre, post, matrix } = res.data;
          const before = {
            src: pre.src,
            annoBox: pre.annotations.length > 0 ? convert(pre.annotations[0]) : [],
          };
          const after = {
            src: post.src,
            annoBox: post.annotations.length > 0 ? convert(post.annotations[0]) : [],
          };
          this.topImages = [before, after];
          this.matrix1 = [
            [matrix[0], matrix[1], matrix[2]],
            [matrix[3], matrix[4], matrix[5]],
            [matrix[6], matrix[7], matrix[8]],
          ];
        }
      });
    },

    closeModal() {
      this.showMatrix = false;
    },
  },
  mounted() {
    this.registrationDetail(this.taskNo);
  },
};
</script>

<style scoped>
.o-cantainer {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 16px;
}
.btn-group {
  text-align: left;
  height: 48px;
  line-height: 48px;
  margin-bottom: 12px;
}
.explosion-detection {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

/* 上部分区域：底部留出间距 */
.top-section {
  margin-bottom: 24px;
  flex-shrink: 0;
}

.inner-content {
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  position: relative;
  width: 100%;
  padding: 12px;
  box-sizing: border-box;
}

.global-btn {
  text-align: right;
  position: absolute;
  z-index: 999;
  right: 16px;
  top: 16px;
  display: flex;
  gap: 8px;
}

/* 每张图片的卡片样式 */
.image-card {
  /* background-color: #ffffff; */
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  text-align: center;
  transition: box-shadow 0.3s;
}
.image-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}
.image-title {
  text-align: left;
  font-size: 20px;
  height: 40px;
  line-height: 40px;
}

/* 图片本身：固定高度，宽度自适应，裁切填充 */
.top-image {
  width: 100%;
  height: 800px;
  object-fit: cover;
  border-radius: 6px;
  background-color: #e8e8e8;
}

.matrix-display-can {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
