<template>
  <div class="explosion-detection">
    <div class="top-section">
      <div class="card-list-vertical">
        <div class="image-card" v-for="(item, index) in topImages" :key="index" @click="selectedItem(item)">
          <div class="image-title">
            <strong>{{ item.label }}</strong>
          </div>
          <div v-if="index === 1" class="image-wrap">
            <annotation-canvas
              :src="item.src"
              :annotations="item.annotations"
              :boxFill="false"
              labelBgColor="rgba(255, 0, 0, 0.3)"
              @annotation-click="onBoxClick"
            />
          </div>
          <div v-else class="image-wrap">
            <img :src="item.src" :alt="item.label" class="top-image" />
          </div>
          <div class="image-info">
            <span class="info-item">
              <a-icon type="safety-certificate" theme="twoTone" two-tone-color="rgb(114 155 182)" />
              <strong>帧号：</strong><span>{{ item.frame }}</span>
            </span>
            <span class="info-item">
              <a-icon type="clock-circle" theme="twoTone" two-tone-color="rgb(114 155 182)" />
              <strong>时刻：</strong><span>{{ item.time }}</span>
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="orginna-can">
      <div class="orginna-title">{{ originalTitle || "原始图片" }}</div>
      <div class="original-image-container">
        <!-- <img :src="originalSrc" alt="原始图片" class="original-image" /> -->
        <image-viewer :image-url="originalSrc" />
      </div>
    </div>
  </div>
</template>

<script>
// 如果未全局注册 Ant Design 组件，需局部引入 Row 和 Col
// import { Row, Col } from 'ant-design-vue'
import { firePoint } from "@/api/analysis.js";
import { default as u302png, default as u303png, default as u307png } from "@/assets/car/skeleton-placeholder.svg";
import ImageViewer from "@/components/ImageViewer";
// import AnnotationCanvas from "@/components/Yolo/index2.vue";
import AnnotationCanvas from "@/components/AnnotationCanvas";
export default {
  name: "ExplosionDetection",
  components: { AnnotationCanvas, ImageViewer },
  data() {
    return {
      // 上部分三张图片的数据（图片地址、帧号、时刻）
      topImages: [
        {
          label: "HS前",
          src: u302png,
          frame: 1001,
          time: "2026/03/30 10:00:01",
          annotations: [],
        },
        {
          label: "HS时刻",
          src: u307png,
          frame: 1002,
          time: "2026/03/30 10:00:02",
          annotations: [
            {
              id: 1,
              label: "轮胎",
              confidence: 0.8,
              // bbox: [20, 60, 90, 100],
            },
            {
              id: 2,
              label: "轮胎",
              confidence: 0.75,
              // bbox: [120, 90, 200, 120],
            },
          ],
        },
        {
          label: "爆炸后3秒",
          src: u303png, // 占位图，文字“HS后三秒”
          frame: 1005,
          time: "2026/03/30 10:00:05",
          annotations: [],
        },
      ],
      // 下部分原始图片（占位图，文字“原始图片”）
      originalSrc: u302png,
      originalTitle: "",
    };
  },
  methods: {
    onBoxClick({ annotation, index }) {
      console.log("点击了标注:", annotation, index);
    },
    firePointDetail() {
      const taskNo = this.$route.query.taskNo;
      if (!taskNo) {
        return;
      }

      firePoint(taskNo).then(res => {
        if (res.code === 0) {
          let labels = ["HS前", "HS时刻", "爆炸后3秒"];
          let index = 0;
          const tops = res.data.map(item => {
            const { src, annotations } = item.targetVo;
            item.src = src;
            item.annotations = annotations;
            item.label = labels[index++];
            return item;
          });
          this.topImages = tops;
          this.originalTitle = this.topImages[1]["label"];
          this.originalSrc = this.topImages[1]["src"];
        }
      });
    },
    selectedItem(item) {
      this.originalSrc = item.src;
      this.originalTitle = item.label;
    },
  },
  created() {
    // let data = JSON.parse(JSON.stringify(mockData));
    // let hs = data.hs;
    // this.topImages[1]["annotations"] = hs[0]["annotations"];
    // console.log("------", this.topImages[1]["annotations"]);
  },

  mounted() {
    this.firePointDetail();
  },
};
</script>

<style scoped>
/* 页面容器：左右两栏 flex，统一外边距与栏间距 */
.explosion-detection {
  display: flex;
  flex-direction: row;
  box-sizing: border-box;
  gap: 16px;
  padding: 16px;
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 4px;
}

/* 左侧：三张图片卡片纵向排列 */
.top-section {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  width: 25%;
}

.card-list-vertical {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
}

/* 每张图片的卡片样式 */
.image-card {
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 12px;
  text-align: center;
  transition: border-color 0.3s, box-shadow 0.3s;
  cursor: crosshair;
}
.image-card:hover {
  border-color: var(--accent);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
}
.image-title {
  text-align: left;
  font-size: 14px;
  height: 30px;
  line-height: 30px;
  margin-bottom: 8px;
  color: var(--text-heading);
}

.image-wrap {
  height: 300px;
}

.top-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
  background-color: #e8e8e8;
}

.image-info {
  display: flex;
  justify-content: space-around;
  margin-top: 10px;
  font-size: 12px;
  height: 30px;
  line-height: 30px;
  color: var(--text-secondary);
}

/* 单个信息项（帧号或时刻） */
.info-item {
  margin: 0 12px;
  white-space: nowrap;
}
.info-item strong {
  font-weight: 600;
  margin-right: 4px;
  margin-left: 2px;
  color: var(--text-secondary);
}

/* 右侧：原始图片面板 */
.orginna-can {
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
}
.orginna-title {
  font-size: 14px;
  font-weight: bold;
  text-align: left;
  height: 30px;
  line-height: 30px;
  margin-bottom: 8px;
  color: var(--text-heading);
}
/* 原始图片容器：占满剩余高度，居中 */
.original-image-container {
  flex: 1;
  min-height: 0;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 原始图片：最大尺寸不超过容器，保持比例 */
.original-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 4px;
}
</style>
