<template>
  <div class="cantainer-wrap">
    <div class="boday-wrap">
      <a-row :gutter="16">
        <a-col :span="12">
          <div class="before-wrapper">
            <CanvasOverview
              :title="'战场总览'"
              :imgWidth="800"
              :imgHeight="450"
              :overviewImage="hsAfterImageAnnotaion"
            />
          </div>
        </a-col>
        <a-col :span="12">
          <div class="before-wrapper">
            <CanvasOverview :title="'炸前'" :imgWidth="800" :imgHeight="450" :overviewImage="hsBeforeImageAnnotaion" />
          </div>
        </a-col>
      </a-row>

      <div class="gallery-wrapper">
        <ImageGallery :images="imageList" :imgWidth="500" :imgHeight="400" :gap="15" @onClick="toDetail" />
      </div>
    </div>
    <drawer-table
      :title="'目标清单'"
      :visible="visible"
      :selectedRowKeys="selectedRowKeys"
      :columns="tableColumns"
      :data="tableData"
      closable
      showTableIndex
      hideCheckbox
      @drawerClose="drawerClose"
      @action="actionDispatch"
    />
    <a-affix :offset-bottom="460" :style="{ position: 'absolute', left: 0 }">
      <a-tooltip placement="topRight">
        <template slot="title">
          <span> {{ visible ? "隐藏目标清单" : "显示目标清单" }}</span>
        </template>
        <a-button class="btn-op" type="primary" @click="() => (visible = !visible)"> <a-icon type="table" /></a-button>
      </a-tooltip>
    </a-affix>
  </div>
</template>

<script>
import { default as u302png, default as u303png } from "@/assets/car/skeleton-placeholder.svg";
// import u459png from "@/assets/u459.png";
// import u472png from "@/assets/u472.png";
import { default as u459png, default as u472png } from "@/assets/car/skeleton-placeholder.svg";
import ImageGallery from "@/components/ImageGallery";
import CanvasOverview from "../components/CanvasOverview";
// import ImageOverview from "../components/ImageOverview";
import DrawerTable from "../components/DrawerTable";

import { sceneOverview } from "@/api/analysis";
export default {
  name: "CompreDamage",
  components: {
    ImageGallery,
    // ImageOverview,
    CanvasOverview,
    DrawerTable,
  },
  data() {
    return {
      tableData: [],
      tableColumns: [],
      selectedRowKeys: [], // Check here to configure the default column
      visible: false,
      hsBeforeImageAnnotaion: {
        src: u472png,
        annotations: [
          {
            id: 1,
            class: "car",
            label: "装甲车1",
            confidence: 0.95,
            // bbox: [20, 50, 40, 80],
          },
          {
            id: 2,
            class: "car",
            label: "装甲车2",
            confidence: 0.88,
            // bbox: [60, 60, 80, 80],
          },
        ],
      },
      hsAfterImageAnnotaion: {
        src: u459png,
        annotations: [
          {
            id: 3,
            class: "car",
            label: "装甲车1",
            confidence: 0.82,
            // bbox: [20, 50, 40, 80],
          },
          {
            id: 4,
            class: "car",
            label: "装甲车2",
            confidence: 0.81,
            // bbox: [60, 60, 80, 80],
          },
        ],
      },
      imageList: [
        { src: u302png, alt: "u302png", deviceName: "装甲车1" },
        { src: u303png, alt: "u302png", deviceName: "装甲车2" },
        { src: u302png, alt: "u302png", deviceName: "装甲车3" },
        // { src: u303png, alt: "u302png", deviceName: "装甲车4" },
        // { src: u302png, alt: "u302png", deviceName: "装甲车5" },
        // { src: u303png, alt: "u302png", deviceName: "装甲车6" },
        // { src: u302png, alt: "u302png", deviceName: "装甲车7" },
        // { src: u303png, alt: "u302png", deviceName: "装甲车8" },
      ],
    };
  },
  computed: {
    taskNo() {
      return this.$route.query.taskNo;
    },
  },
  created() {
    this.tableColumns = [
      {
        title: "序号",
        key: "index",
        scopedSlots: { customRender: "index" },
      },
      {
        title: "名称",
        dataIndex: "label",
        key: "label",
        // width: "12%",
      },
      {
        title: "类型",
        dataIndex: "category",
        key: "category",
      },
      {
        title: "评估结果",
        dataIndex: "hsLevel",
        key: "hsLevel",
      },
      {
        title: "操作",
        key: "action",
        scopedSlots: { customRender: "action" },
      },
    ];
    let names = ["装甲车1", "装甲车2", "装甲车3"];
    let results = ["轻度", "中度", "重度"];
    for (let i = 0; i < 3; i++) {
      this.tableData.push({
        id: i,
        label: names[i],
        category: "装甲车",
        hsLevel: results[i],
      });
    }
  },
  methods: {
    fetchSceneOverview(taskNo) {
      sceneOverview(taskNo).then(res => {
        if (res.code === 0) {
          const {
            hsAfter: { src: postSrc, annotations: postAnnos },
            hsBefore: { src: preSrc, annotations: preAnnos },
            targets,
          } = res.data;
          this.hsBeforeImageAnnotaion = {
            src: preSrc,
            annotations: preAnnos,
          };
          this.hsAfterImageAnnotaion = {
            src: postSrc,
            annotations: postAnnos,
          };
          this.tableData = targets;
          this.imageList = targets.map(t => {
            const { src, label, id, hsLevel } = t;
            return {
              id,
              src,
              hsLevel,
              alt: label,
              deviceName: label,
            };
          });
        }
      });
    },
    toDetail(image, index) {
      const { id, deviceName } = this.imageList[index];
      this.$router.push({
        path: "/image/analysis/demangeDetails",
        query: { id: id, name: deviceName, taskNo: this.taskNo },
      });
    },
    actionDispatch(opType, record) {
      if (opType === "view") {
        this.$router.push({
          path: "/image/analysis/demangeDetails",
          query: { id: record.id, name: encodeURIComponent(record.label), taskNo: this.taskNo },
        });
      }
    },
    drawerClose() {
      this.visible = false;
    },
  },

  mounted() {
    this.fetchSceneOverview(this.taskNo);
  },
};
</script>

<style lang="less" scoped>
.cantainer-wrap {
  width: 100%;
  // max-width: 1600px;
  .boday-wrap {
    box-sizing: border-box;
    padding: 16px;
    background: var(--bg-panel);
    border: 1px solid var(--border-color);
    border-radius: 4px;
    .gallery-wrapper {
      width: 100%;
      // max-width: 1600px;
      margin: 16px 0 0;
    }
    .before-wrapper {
      margin-top: 0;
    }
  }

  .btn-op {
    width: 50px;
    height: 50px;
    border-radius: 4px;
  }
}
</style>
