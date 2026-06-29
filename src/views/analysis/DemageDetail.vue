<template>
  <div class="cantainer-wrap">
    <a-row :gutter="16" style="display: flex; align-items: stretch">
      <a-col :span="8" style="display: flex; flex-direction: column">
        <a-tabs
          v-model="activeTab"
          @change="callback"
          :tabBarStyle="{ borderBottom: 'unset' }"
          style="text-align: left"
          v-show="!quickMode"
        >
          <a-tab-pane key="0">
            <span slot="tab">
              <a-icon type="info-circle" />
              部件识别
            </span>
          </a-tab-pane>
          <a-tab-pane key="1">
            <span slot="tab">
              <a-icon type="issues-close" />
              部件分割
            </span>
          </a-tab-pane>
          <a-tab-pane key="2">
            <span slot="tab">
              <a-icon type="minus-circle" />
              HS分割
            </span>
          </a-tab-pane>
        </a-tabs>
        <div class="hs-image-can">
          <div class="image-wrap first">
            <div class="hd-text">
              HS前
              <a-button type="primary" @click="pre.show = !pre.show" size="small" style="float: right">
                <a-icon :type="pre.show ? 'eye-invisible' : 'eye'" />
              </a-button>
            </div>
            <image-polygons
              :image-src="pre.src"
              :polygons="preColoredPolygons"
              :show-polygons.sync="pre.show"
              :polygon-visibility="visibility"
              border-color="#00ff00"
              fill-color="transparent"
              show-labels
              label-font="11px sans-serif"
              label-color="#000000"
              label-align="left"
              label-background="#e3493a"
              @polygon-click="handlePolygonClick"
            />
          </div>
          <div class="image-wrap">
            <div class="hd-text">
              HS后
              <a-button type="primary" @click="post.show = !post.show" size="small" style="float: right">
                <a-icon :type="post.show ? 'eye-invisible' : 'eye'" />
              </a-button>
            </div>
            <image-polygons
              :image-src="post.src"
              :polygons="postColoredPolygons"
              :show-polygons.sync="post.show"
              :polygon-visibility="visibility"
              border-color="#00ff00"
              fill-color="transparent"
              show-labels
              label-font="11px sans-serif"
              label-color="#000000"
              label-align="left"
              label-background="#e3493a"
              @polygon-click="handlePolygonClick1"
            />
          </div>
        </div>
      </a-col>
      <a-col v-if="quickMode" :span="8" style="display: flex; flex-direction: column">
        <div class="hs-image-can">
          <div class="image-wrap first">
            <div class="hd-text">
              HS前部件分割
              <div style="float: right">
                <a-tag
                  v-for="tag in tagList"
                  :key="tag.value"
                  style="cursor: pointer"
                  :color="fusedStatesOfHsOfPre === tag.value ? tag.activeColor : ''"
                  @click="toggleFused('pre', tag.value)"
                >
                  {{ tag.label }}
                </a-tag>
              </div>
            </div>

            <segment-overlay
              ref="segmentOverlay"
              :original-image="hsPreImages[0].src"
              :cut-image="hsPreImages[1].src"
              :fused="fusedStatesOfHsOfPre"
              :opacity="50"
              :show-controls="false"
              :show-legend="true"
              :enable-hover="true"
            />
          </div>
          <div class="image-wrap">
            <div class="hd-text">
              HS后部件分割
              <div style="float: right">
                <a-tag
                  v-for="tag in tagList"
                  :key="tag.value"
                  style="cursor: pointer"
                  :color="fusedStatesOfHsOfAfter === tag.value ? tag.activeColor : ''"
                  @click="toggleFused('post', tag.value)"
                >
                  {{ tag.label }}
                </a-tag>
              </div>
            </div>

            <segment-overlay
              ref="segmentOverlay"
              :original-image="HsPostImages[0].src"
              :cut-image="HsPostImages[1].src"
              :fused="fusedStatesOfHsOfAfter"
              :opacity="50"
              :show-controls="false"
              :show-legend="true"
              :enable-hover="true"
            />
          </div>
        </div>
      </a-col>
      <a-col :span="quickMode ? 8 : 16" style="display: flex; flex-direction: column">
        <div class="gington-wrap">
          <div class="tree-title" :style="{ justifyContent: quickMode ? 'end' : 'space-between' }">
            <div class="gington-title" v-show="!quickMode">{{ loading ? "结构树" : deviceName + "结构树" }}</div>
            <div class="op-btn-group">
              <a-button-group>
                <a-button type="primary" @click="damageModeSwitch" size="small" class="op-hide gap-btn">
                  {{ quickMode ? "细评" : "粗评" }}
                </a-button>
                <a-button
                  type="primary"
                  v-show="!quickMode"
                  @click="showValue = !showValue"
                  size="small"
                  class="op-hide gap-btn"
                >
                  <a-icon :type="showValue ? 'eye-invisible' : 'eye'" />
                  <!-- {{ showValue ? "隐藏数字" : "显示数字" }} -->
                </a-button>
                <!-- <a-button @click="edit" size="small" v-show="specialEdit" class="op-hide gap-btn">
                  <a-icon type="form" />
                </a-button> -->
              </a-button-group>
            </div>
          </div>
          <a-skeleton :loading="loading" class="dynamic-skeleton">
            <div class="tree-bd-wrap">
              <div style="height: 200px; line-height: 200px; font-size: 30px">
                HS结果评估:<span>{{ finalDamage }}</span>
              </div>
              <template v-if="!quickMode">
                <div class="category-trees-row">
                  <TreeChart
                    v-for="category in categoryTrees"
                    :key="category.name"
                    :treeData="category"
                    :showValue="showValue"
                    :fillColor="'rgba(236, 128, 141, 0.49)'"
                    :curveOffset="0"
                    @node-click="editNode"
                  />
                </div>
                <TreeChart
                  :treeData="flatTree"
                  :showValue="showValue"
                  :fillColor="'rgba(236, 128, 141, 0.49)'"
                  :curveOffset="0"
                  @node-click="editNode"
                />
              </template>
            </div>
          </a-skeleton>
        </div>
      </a-col>
    </a-row>
    <a-modal title="编辑" v-model="secondModalVisible" :footer="null" width="560px" @cancel="clearSencodForm">
      <a-form-model class="multi-edit-list">
        <a-form-model-item v-for="row in editRows" :key="row.id" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
          <span slot="label" class="row-label" :style="{ paddingLeft: row.depth * 24 + 'px' }">{{ row.name }}</span>
          <a-select v-model="row.value" style="width: 100%">
            <a-select-option v-for="opt in damageLevelOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </a-select-option>
          </a-select>
        </a-form-model-item>
        <a-form-model-item :wrapper-col="{ span: 18, offset: 6 }">
          <div class="modal-buttons">
            <a-button @click="clearSencodForm">取消</a-button>
            <a-button type="primary" @click="doEditNode">修改</a-button>
          </div>
        </a-form-model-item>
      </a-form-model>
    </a-modal>
  </div>
</template>

<script>
// import u302png from "@/assets/car/u302.png";
// import u303png from "@/assets/car/u303.png";
import u302png from "@/assets/car/skeleton-placeholder.svg";
import u303png from "@/assets/car/skeleton-placeholder.svg";
import ImagePolygons from "@/components/ImagePolygons";
import TreeChart from "@/components/TreeChart/index1.vue";
import { damageEvaluation, quickMetrics, updateDamageTreeNode } from "@/api/analysis";
import { fetchTargetHsInfoExtraByTarget } from "@/utils/task/commonApi";
import SegmentOverlay from "@/components/SegmentOverlay";
import { withSeverityColors } from "@/utils/task/severityColor";

// 按层级顺序取出节点下所有后代（不管原始数据嵌套多少层，统一拍平为二级平铺展示，而不是逐层堆叠）
// 注意：返回的节点会去掉自身的 children，否则组件会按原有嵌套关系递归渲染，导致仍然“堆叠”
function flattenDescendants(node) {
  const result = [];
  let queue = node.children ? [...node.children] : [];
  while (queue.length) {
    const current = queue.shift();
    if (current.children && current.children.length) {
      queue.push(...current.children);
    }
    const leaf = { ...current };
    delete leaf.children;
    result.push(leaf);
  }
  return result;
}

// 评估分值下拉选项：完好/轻度/中度/重度 对应 0/25/50/75
const DAMAGE_LEVEL_OPTIONS = [
  { label: "完好", value: 0 },
  { label: "轻度", value: 25 },
  { label: "中度", value: 50 },
  { label: "重度", value: 75 },
];

// 现有数据的 value 为 0~1 的小数，这里按最接近的档位映射到 0/25/50/75，
// 仅用于弹窗打开时回显当前状态；接口调整为枚举值后可去掉该换算
function quantizeToLevel(value) {
  const percent = (value || 0) * 100;
  const level = Math.round(percent / 25) * 25;
  return Math.min(Math.max(level, 0), 75);
}

// 按原始树结构（而非展示用的拆分结构）整体拍平为一份待编辑列表，每个节点只出现一次
function flattenTreeRows(node, depth = 0, result = []) {
  if (!node || !node.name) return result;
  result.push({ id: node.id, level: node.level, name: node.name, value: quantizeToLevel(node.value), depth });
  (node.children || []).forEach(child => flattenTreeRows(child, depth + 1, result));
  return result;
}

// 提交成功后，直接把编辑结果回写到本地树对应节点的 value 上，无需重新整体拉取
function patchTreeValues(node, valueById) {
  if (!node) return;
  if (Object.prototype.hasOwnProperty.call(valueById, node.id)) {
    node.value = valueById[node.id];
  }
  (node.children || []).forEach(child => patchTreeValues(child, valueById));
}

export default {
  name: "DemangeDetail",
  components: { TreeChart, ImagePolygons, SegmentOverlay },
  data() {
    return {
      fusedStatesOfHsOfAfter: 2,
      fusedStatesOfHsOfPre: 2,
      tagList: [
        { label: "原图", value: 0, activeColor: "#2db7f5" },
        { label: "切割", value: 1, activeColor: "#87d068" },
        { label: "融合", value: 2, activeColor: "#108ee9" },
      ],
      loading: true,
      finalDamage: "轻度",
      visibility: {},
      showValue: false,
      deviceName: "",
      activeTab: "0",
      tree: {},
      activeTabBak: "0",
      finalDamageBak: "",
      secondModalVisible: false,
      editRows: [],
      damageLevelOptions: DAMAGE_LEVEL_OPTIONS,
      // tree: {
      //   name: "性能",
      //   value: 0.5,
      //   children: [
      //     {
      //       name: "机动性",
      //       value: 0.5,
      //       children: [
      //         { name: "驾驶舱", value: 0.8 },
      //         { name: "车轮", value: 0.3 },
      //         { name: "发动机", value: 0.8 },
      //         { name: "控制系统", value: 0.3 },
      //       ],
      //     },
      //     {
      //       name: "通信能力",
      //       value: 0.8,
      //       children: [{ name: "天线", value: 0.8 }],
      //     },
      //     {
      //       name: "打击能力",
      //       value: 0.4,
      //       children: [{ name: "管炮", value: 0.3 }],
      //     },
      //   ],
      // },

      hsPreImages: [
        {
          label: "打击前部件识别",
          src: u302png,
          show: true,
          polygons: [
            {
              id: "engine",
              label: "发动机 50%",
              points: [
                // { x: 100, y: 60 },
                // { x: 20, y: 60 },
                // { x: 20, y: 80 },
                // { x: 100, y: 80 },
              ],
              fillColor: "rgba(255,0,0,0.5)", // 覆盖全局填充色
              showLabel: true, // 显示标签
            },
            {
              id: "tire",
              label: "轮胎 80%",
              points: [
                // { x: 160, y: 100 },
                // { x: 200, y: 100 },
                // { x: 200, y: 120 },
                // { x: 160, y: 120 },
              ],
              borderColor: "#ffff00", // 覆盖全局边框色
              // 不设置 showLabel，默认按全局 true 显示
            },
            {
              id: "antenna",
              label: "天线 50%",
              points: [
                // { x: 500, y: 100 },
                // { x: 550, y: 50 },
                // { x: 600, y: 100 },
              ],
              showLabel: false, // 即使全局 true 也不显示标签
            },
          ],
        },
        {
          label: "打击前部件分割",
          src: u302png,
          show: true,
        },
        {
          label: "打击前部件HS分割",
          src: u302png,
          show: true,
        },
      ],
      HsPostImages: [
        {
          label: "打击后部件识别",
          src: u303png,
          show: true,
          polygons: [
            {
              id: "engine",
              label: "发动机 40%",
              points: [
                // { x: 100, y: 60 },
                // { x: 20, y: 60 },
                // { x: 20, y: 80 },
                // { x: 100, y: 80 },
              ],
              fillColor: "rgba(255,0,0,0.5)", // 覆盖全局填充色
              showLabel: true, // 显示标签
            },
            {
              id: "tire",
              label: "轮胎 80%",
              points: [
                // { x: 160, y: 100 },
                // { x: 200, y: 100 },
                // { x: 200, y: 120 },
                // { x: 160, y: 120 },
              ],
              borderColor: "#ffff00", // 覆盖全局边框色
              // 不设置 showLabel，默认按全局 true 显示
            },
            {
              id: "antenna",
              label: "天线 50%",
              points: [
                // { x: 500, y: 100 },
                // { x: 550, y: 50 },
                // { x: 600, y: 100 },
              ],
              showLabel: false, // 即使全局 true 也不显示标签
            },
          ],
        },
        {
          label: "打击后部件分割",
          src: u303png,
          show: true,
        },
        {
          label: "打击后部件HS分割",
          src: u303png,
          show: true,
        },
      ],
    };
  },
  computed: {
    quickMode() {
      return this.$store.getters.evalMode === "quick";
    },
    pre() {
      return this.hsPreImages[this.activeTab];
    },
    post() {
      return this.HsPostImages[this.activeTab];
    },
    deviceId() {
      return this.$route.query.id;
    },
    specialEdit() {
      return this.$store.getters.specialEdit;
    },
    taskNo() {
      return this.$route.query.taskNo;
    },
    preColoredPolygons() {
      return withSeverityColors(this.pre.polygons);
    },
    postColoredPolygons() {
      return withSeverityColors(this.post.polygons);
    },
    // 拆为二级：类别（通信能力/机动性/打击能力）各自直连其下所有零件，去掉性能这一共同根节点，
    // 同时拍平类别下原本可能存在的更深层级，保证每棵树都只有两级、平铺展示
    categoryTrees() {
      return (this.tree.children || []).map(category => ({
        name: category.name,
        value: category.value,
        children: flattenDescendants(category),
      }));
    },
    // 性能直连全部零件（不再经过类别中间层）
    flatTree() {
      return {
        name: this.tree.name,
        value: this.tree.value,
        children: (this.tree.children || []).flatMap(category => flattenDescendants(category)),
      };
    },
  },
  watch: {
    "$route.query.id"(targetId) {
      console.log("新ID:", targetId);
    },
  },
  methods: {
    toggleFused(category, fused) {
      if (category === "post") {
        return (this.fusedStatesOfHsOfAfter = fused);
      }
      return (this.fusedStatesOfHsOfPre = fused);
    },
    editNode() {
      // 点击任意节点，都弹出整棵树（来自外部查询得到的 this.tree）供批量编辑，而非单个节点
      if (this.specialEdit) {
        this.editRows = flattenTreeRows(this.tree);
        this.secondModalVisible = true;
      }
    },
    clearSencodForm() {
      this.secondModalVisible = false;
      this.editRows = [];
    },
    doEditNode() {
      // 接口本身就接收数组，一次性提交所有编辑行；下拉框是 0/25/50/75，换算回接口原有的 0~1 小数
      const payload = this.editRows.map(row => ({
        id: row.id,
        level: row.level,
        name: row.name,
        value: row.value / 100,
      }));
      updateDamageTreeNode(payload).then(res => {
        if (res.code === 0) {
          const valueById = {};
          payload.forEach(item => {
            valueById[item.id] = item.value;
          });
          patchTreeValues(this.tree, valueById);
          this.$message.success("节点已更新");
          this.clearSencodForm();
        }
      });
    },
    damageModeSwitch() {
      if (this.quickMode) {
        this.activeTab = this.activeTabBak;
        this.finalDamage = this.finalDamageBak;
        // this.quickMode = false;
        this.$store.dispatch("task/toggleTaskEvalMode", "detailed");
        return;
      }
      this.finalDamageBak = this.finalDamage;
      this.activeTabBak = this.activeTab;
      const targetId = this.$route.query.id;
      quickMetrics(this.taskNo, targetId).then(res => {
        if (res.code === 0) {
          const { quickMetricsVO } = res.data;
          this.finalDamage = quickMetricsVO.damage_level;
          this.activeTab = "0";
        }
      });
      // this.quickMode = true;
      this.$store.dispatch("task/toggleTaskEvalMode", "quick");
    },
    fetchDamageEvaluation(taskNo, targetId) {
      damageEvaluation(taskNo, targetId).then(res => {
        if (res.code === 0) {
          const {
            targetDamageVO: { damageTreeVO, finalDamage },
          } = res.data;
          this.tree = damageTreeVO;
          this.finalDamage = finalDamage;
          this.loading = false;
        }
      });
    },
    handlePolygonClick(polygon) {
      if (polygon) {
        console.log("选中多边形:", polygon.id, polygon.label);
      } else {
        console.log("点击空白");
      }
    },
    handlePolygonClick1(polygon) {
      if (polygon) {
        console.log("选中多边形:", polygon.id, polygon.label);
      } else {
        console.log("点击空白");
      }
    },
    callback(key) {
      console.log(key);
    },
    edit() {},
    toExtrInformation() {
      this.$router.push({
        path: "/image/extrinfo",
        query: { id: "MOCKID", name: "MOCKNAME" },
      });
    },
  },

  mounted() {
    this.deviceName = decodeURIComponent(this.$route.query.name);
    const targetId = this.$route.query.id;
    this.fetchDamageEvaluation(this.taskNo, targetId);
    fetchTargetHsInfoExtraByTarget(this.taskNo, targetId).then(res => {
      const { hsTopsImages, bottomImages } = res;
      this.hsPreImages = hsTopsImages;
      this.HsPostImages = bottomImages;
    });
  },
};
</script>
<style lang="less" scoped>
.cantainer-wrap {
  width: 100%;
  .hs-image-can {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 100vh;
    .image-wrap {
      flex: 1;
      background: #242b35;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
      text-align: center;
      transition: box-shadow 0.3s;
      padding: 0 10px 10px 10px;
      .hd-text {
        height: 30px;
        line-height: 30px;
        font-size: 16px;
        text-align: left;
      }
    }
    .first {
      margin-bottom: 10px;
    }
  }
  .gington-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    border: 1px solid rgba(255, 255, 255, 0.15);
    background: rgb(25 32 42);
    height: 100%;
    .tree-title {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      width: 100%;
      height: 25px;
      line-height: 25px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.15);
      .gington-title {
        font-size: 12px;
        font-weight: bold;
        padding-left: 1em;
      }
      .op-btn-group {
        .op-hiden {
          padding-left: 15px;
          padding-right: 15px;
        }
      }
    }
    .tree-bd-wrap {
      margin: 100px auto;
      flex: 1;
      span {
        color: rgb(172 72 38);
        padding-left: 0.5em;
        font-size: 50px;
        font-weight: 500;
      }
    }

    .category-trees-row {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;

      .battery-tree {
        min-height: 200px;
      }
    }

    .dynamic-skeleton {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
  }

  .gap-btn {
    margin: 0 4px;
  }

  .gap-btn:first-child {
    margin-left: 0;
  }
  .gap-btn:last-child {
    margin-right: 0;
  }

  // 弹窗内容会被 a-modal 挂载到独立的节点上，scoped 样式无法直接命中，需要 ::v-deep 穿透
  ::v-deep .modal-buttons {
    text-align: center;
    margin-top: 8px;
  }

  // 复用与“新增设备”一致的 a-form-model-item 标签/输入框布局，仅补充滚动
  ::v-deep .multi-edit-list {
    max-height: 420px;
    overflow-y: auto;
    padding-right: 8px;
  }

  // 使用 ::v-deep 穿透 scoped，确保样式能应用到子组件
  ::v-deep .ant-tabs-tab {
    color: #fff !important; // 未选中标签字体为白色

    // 如果你还想修改未选中时的 hover 效果
    &:hover {
      color: rgba(255, 255, 255, 0.8) !important;
    }
  }

  // 修改选中标签的字体颜色（可选，根据你的需求调整）
  ::v-deep .ant-tabs-tab-active .ant-tabs-tab-btn {
    color: #1aa5c4 !important; // 或者你喜欢的任何颜色
  }

  // 如果你也想修改底部指示条（ink-bar）的颜色
  ::v-deep .ant-tabs-ink-bar {
    background-color: #1aa5c4;
  }
}
</style>
