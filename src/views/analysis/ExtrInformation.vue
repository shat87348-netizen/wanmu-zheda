<!-- src/views/menu1/Explosion.vue -->
<template>
  <div class="explosion-detection">
    <div class="top-section">
      <a-row :gutter="16">
        <a-col :span="12" v-for="(item, index) in topImages" :key="index">
          <floating-popover trigger="hover" :offsetX="15" :offsetY="15">
            <template #title>
              <div class="custom-popover-title">
                <a-icon type="info-circle" />
                <span>提示</span>
              </div>
            </template>
            <p>点击标记框，可查看目标部件分割详情</p>
            <template #trigger>
              <div class="image-card" trigger>
                <div class="image-title">
                  <strong>{{ item.label }}</strong>
                </div>
                <!-- <img :src="item.src" :alt="item.label" class="top-image" /> -->
                <div class="image-wrap">
                  <annotation-canvas
                    ref="annotationCanvas"
                    :src="item.src"
                    :annotations="item.annotations"
                    @annotation-click="eventData => annotationSelected(eventData, index === 0 ? 'pre' : 'post')"
                  />
                </div>
              </div>
            </template>
          </floating-popover>
        </a-col>
      </a-row>
    </div>
    <a-modal
      :title="target.name"
      v-model="modalTargetPartVisible"
      :footer="null"
      :target="target"
      :width="'96%'"
      @cancel="modalTargetPartVisible = false"
    >
      <target-part-extr
        :target="target"
        :specialEdit="specialEdit"
        :filterParts="filterPartAnnos"
        :filterSeletion="filterSelected"
        @editAnnotate="editAnnotate"
        @handlePolygonClick="handlePolygonClick"
        @selected-filter="selectFilter"
      />
      <a-button type="primary" @click="showTargetParts = !showTargetParts">{{
        showTargetParts ? "隐藏部件清单" : "显示部件清单"
      }}</a-button>
      <div v-if="showTargetParts" class="table-card custom-dark-table">
        <group-table-index
          :tableData="tableData"
          :showAction="specialEdit"
          @handleAction="editTablePart"
          :selected-row-keys.sync="selectedRowKeys"
          @selection-change="handleSelectionChange"
        />
      </div>
    </a-modal>

    <a-modal title="编辑" v-model="modalVisible" :footer="null" @cancel="modalVisible = false">
      <a-form-model ref="ruleForm" :model="editForm" :rules="rules" @submit.prevent="handleEdit">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-model-item label="名称" prop="label" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
              <a-input v-model="editForm.label" placeholder="请输入名称" />
            </a-form-model-item>
          </a-col>
          <a-col :span="12">
            <a-form-model-item label="弹孔数量" prop="dkNum" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
              <a-input-number v-model="editForm.dkNum" style="width: 100%" />
            </a-form-model-item>
          </a-col>
          <a-col :span="12">
            <a-form-model-item label="一致性" prop="cons" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
              <a-input-number v-model="editForm.cons" style="width: 100%" />
            </a-form-model-item>
          </a-col>
          <a-col :span="12">
            <a-form-model-item label="平均熵" prop="avgS" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
              <a-input-number v-model="editForm.avgS" style="width: 100%" />
            </a-form-model-item>
          </a-col>
          <a-col :span="12">
            <a-form-model-item label="长轴" prop="lon" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
              <a-input-number v-model="editForm.lon" style="width: 100%" />
            </a-form-model-item>
          </a-col>
          <a-col :span="12">
            <a-form-model-item label="短轴" prop="sho" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
              <a-input-number v-model="editForm.sho" style="width: 100%" />
            </a-form-model-item>
          </a-col>
          <a-col :span="12">
            <a-form-model-item label="长宽比" prop="radio" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
              <a-input-number v-model="editForm.radio" style="width: 100%" />
            </a-form-model-item>
          </a-col>
          <a-col :span="12">
            <a-form-model-item label="圆型度差值" prop="circeDiff" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
              <a-input-number v-model="editForm.circeDiff" style="width: 100%" />
            </a-form-model-item>
          </a-col>
          <a-col :span="12">
            <a-form-model-item label="椭圆度差值" prop="ovalDiff" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
              <a-input-number v-model="editForm.ovalDiff" style="width: 100%" />
            </a-form-model-item>
          </a-col>
          <a-col :span="24">
            <a-form-model-item :wrapper-col="{ span: 20, offset: 4 }">
              <div class="modal-buttons">
                <a-button type="primary" @click="handleEdit">修改</a-button>
                <a-button @click="handleClear">清空</a-button>
              </div>
            </a-form-model-item>
          </a-col>
        </a-row>
      </a-form-model>
    </a-modal>
    <a-modal title="编辑" v-model="secondModalVisible" :footer="null" @cancel="secondModalVisible = false">
      <a-form-model
        ref="secondRuleForm"
        :model="secondEditForm"
        :rules="sencondRules"
        @submit.prevent="secondHandleEdit"
      >
        <a-form-model-item label="名称" prop="label" :label-col="{ span: 4 }" :wrapper-col="{ span: 20 }">
          <a-input v-model="secondEditForm.label" placeholder="请输入名称" />
        </a-form-model-item>
        <a-form-model-item label="一致性" prop="confidence" :label-col="{ span: 4 }" :wrapper-col="{ span: 20 }">
          <a-input-number v-model="secondEditForm.confidence" style="width: 100%" />
        </a-form-model-item>
        <a-form-model-item :wrapper-col="{ span: 20, offset: 4 }">
          <div class="modal-buttons">
            <a-button @click="clearSencodForm">取消</a-button>
            <a-button type="danger" @click="deleteAnnotation">删除</a-button>
            <a-button type="primary" @click="doEditAnnotation">修改</a-button>
          </div>
        </a-form-model-item>
      </a-form-model>
    </a-modal>
  </div>
</template>

<script>
import { hsInfoExtraOutline, targetParts, updatePartIndex, updatePart, deleteAnnotation } from "@/api/analysis";
import { default as u302png, default as u303png } from "@/assets/car/skeleton-placeholder.svg";
// import u459png from "@/assets/u459.png";
// import u472png from "@/assets/u472.png";
import { default as u459png, default as u472png } from "@/assets/car/skeleton-placeholder.svg";
import FloatingPopover from "@/components/FloatingPopover";
// import AnnotationCanvas from "@/components/Yolo";
// import { CoordinateManager } from "@/utils/core";
import { fetchTargetHsInfoExtraByAnnoId } from "@/utils/task/commonApi";
// import { Modal } from "ant-design-vue";
import TargetPartExtr from "../components/TargetPartExtr";
import AnnotationCanvas from "@/components/AnnotationCanvas";
import GroupTableIndex from "../components/GroupTableIndex";
export default {
  components: {
    AnnotationCanvas,
    TargetPartExtr,
    FloatingPopover,
    GroupTableIndex,
  },
  data() {
    return {
      topImages: [
        {
          label: "打击前",
          label0: "打击前部件识别",
          src: u472png,
          show: true,
          annotations: [
            {
              id: 1,
              class: "car",
              label: "装甲车1",
              confidence: 0.95,
              //  bbox: [20, 50, 40, 80],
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
        {
          label: "打击后",
          label0: "打击前部件分割",
          src: u459png,
          show: true,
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
      ],
      tableData: [],
      selectedRowKeys: [], // Check here to configure the default column
      visible: false,
      title: "目标清单",
      hsTopsImages: [
        {
          label: "打击前部件识别",
          src: u302png,
          show: true,
          polygons: [
            {
              id: "engine",
              label: "发动机 50%",
              points: [
                { x: 100, y: 100 },
                { x: 200, y: 100 },
                { x: 200, y: 200 },
                { x: 100, y: 200 },
              ],
              fillColor: "rgba(255,0,0,0.5)", // 覆盖全局填充色
              showLabel: true, // 显示标签
            },
            {
              id: "tire",
              label: "轮胎 80%",
              points: [
                { x: 300, y: 300 },
                { x: 400, y: 300 },
                { x: 400, y: 400 },
                { x: 300, y: 400 },
              ],
              borderColor: "#ffff00", // 覆盖全局边框色
              // 不设置 showLabel，默认按全局 true 显示
            },
            {
              id: "antenna",
              label: "天线 50%",
              points: [
                { x: 500, y: 100 },
                { x: 550, y: 50 },
                { x: 600, y: 100 },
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
      bottomImages: [
        {
          label: "打击后部件识别",
          src: u303png,
          show: true,
          polygons: [
            {
              id: "engine",
              label: "发动机 50%",
              points: [
                { x: 100, y: 100 },
                { x: 200, y: 100 },
                { x: 200, y: 200 },
                { x: 100, y: 200 },
              ],
              fillColor: "rgba(255,0,0,0.5)", // 覆盖全局填充色
              showLabel: true, // 显示标签
            },
            {
              id: "tire",
              label: "轮胎 80%",
              points: [
                { x: 300, y: 300 },
                { x: 400, y: 300 },
                { x: 400, y: 400 },
                { x: 300, y: 400 },
              ],
              borderColor: "#ffff00", // 覆盖全局边框色
              // 不设置 showLabel，默认按全局 true 显示
            },
            {
              id: "antenna",
              label: "天线 50%",
              points: [
                { x: 500, y: 100 },
                { x: 550, y: 50 },
                { x: 600, y: 100 },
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
      modalVisible: false,
      editForm: {
        partId: undefined,
        label: "",
        dkNum: null,
        cons: null, // 设备类型
        avgS: null,
        lon: null,
        sho: null,
        radio: null,
        circeDiff: null,
        ovalDiff: null,
      },
      rules: {
        label: [
          { required: true, message: "请输入名称", trigger: "blur" },
          // { min: 3, max: 5, message: "Length should be 3 to 5", trigger: "blur" },
        ],
      },
      modalTargetPartVisible: false,
      target: {
        name: null,
        hsPreImages: [],
        hsPostImages: [],
      },
      showTargetParts: false,
      secondModalVisible: false,
      secondEditForm: {
        id: null,
        label: "",
        confidence: null,
      },
      sencondRules: {
        label: [
          { required: true, message: "请输入名称", trigger: "blur" },
          // { min: 3, max: 5, message: "Length should be 3 to 5", trigger: "blur" },
        ],
        confidence: [{ required: true, message: "请输入置性度", trigger: "blur" }],
      },
      filterSelected: [],
    };
  },
  computed: {
    displayAnnotations() {
      return this.annotations;
    },
    specialEdit() {
      return this.$store.getters.specialEdit;
    },
    taskNo() {
      return this.$route.query.taskNo;
    },
    filterPartAnnos() {
      if (this.selectedRowKeys.length === 0) {
        return [];
      }
      return this.tableData.filter(p => this.selectedRowKeys.includes(p.partId)).flatMap(p => p.targetPartAnnotates);
    },
  },
  created() {},
  mounted() {
    this.fetchHsExtraOutline(this.taskNo);
  },
  methods: {
    selectFilter(selectedPartIds) {
      if (Array.isArray(selectedPartIds) && selectedPartIds.length > 0) {
        this.selectedRowKeys = [...selectedPartIds];
      } else {
        this.selectedRowKeys = this.filterSelected.map(p => p.key);
      }
    },
    handleSelectionChange(keys) {
      this.selectedRowKeys = [...keys];
    },
    fetchTargetParts(targetId) {
      targetParts(targetId).then(res => {
        if (res.code === 0) {
          this.tableData = res.data;
          this.selectedRowKeys = this.tableData.map(p => p.partId);
          this.filterSelected = this.tableData.map(p => ({ key: p.partId, label: p.label }));
          return;
        }
        this.tableData = [];
      });
    },
    fetchHsExtraOutline(taskNo) {
      if (!taskNo) {
        return;
      }
      hsInfoExtraOutline(taskNo).then(res => {
        if (res.code === 0) {
          const { preSceneTarget, postSceneTarget } = res.data;
          const convert = (vo, index) => {
            const { id, src, annotations } = vo;
            return {
              label: index === "pre" ? "打击前" : "打击后",
              id,
              src,
              annotations,
            };
          };
          this.topImages = [convert(preSceneTarget, "pre"), convert(postSceneTarget, "post")];
          console.log(this.topImages);
        }
      });
    },
    fetchTargetHsExtra(taskNo, annoId) {
      return fetchTargetHsInfoExtraByAnnoId(taskNo, annoId);
    },
    handleEdit() {
      this.$refs.ruleForm.validate(valid => {
        if (valid) {
          updatePartIndex(this.editForm).then(res => {
            if (res.code === 0) {
              // const index = this.tableData.findIndex(item => item.id === this.editForm.id);
              // this.tableData.splice(index, 1, this.editForm);
              this.modalVisible = false;
              this.fetchTargetParts(this.target.id);
              return this.$message.success("操作成功");
            }
          });
        }
      });
    },
    handleClear() {
      Object.assign(this.editForm, {
        id: null,
        label: "",
        dkNum: null,
        cons: null, // 设备类型
        avgS: null,
        lon: null,
        sho: null,
        radio: null,
        circeDiff: null,
        ovalDiff: null,
      });
      // this.$refs.ruleForm.resetFields();
    },
    editTablePart(key, record) {
      if (key === "after") {
        const {
          partId,
          label,
          idAfter: id,
          dkNumAfter: dkNum,
          consAfter: cons,
          avgSAfter: avgS,
          lonAfter: lon,
          shoAfter: sho,
          radioAfter: radio,
          circeDiffAfter: circeDiff,
          ovalDiffAfter: ovalDiff,
        } = record;
        Object.assign(this.editForm, { partId, id, label, dkNum, cons, avgS, lon, sho, radio, circeDiff, ovalDiff });
      } else {
        const { partId, id, label, dkNum, cons, avgS, lon, sho, radio, circeDiff, ovalDiff } = record;
        Object.assign(this.editForm, { partId, id, label, dkNum, cons, avgS, lon, sho, radio, circeDiff, ovalDiff });
      }
      // Object.assign(this.editForm, { ...record });
      // console.log(this.editForm);
      this.modalVisible = true;
    },
    editAnnotate(category, selectedAnnotaion) {
      if (!selectedAnnotaion) {
        return;
      }
      const { id, label, confidence } = selectedAnnotaion;
      Object.assign(this.secondEditForm, { id, label, confidence, category });
      this.secondModalVisible = true;
    },
    clearSencodForm() {},
    doEditAnnotation() {
      this.$refs.secondRuleForm.validate(valid => {
        if (valid) {
          const form = {
            annoId: this.secondEditForm.id,
            annotation: this.secondEditForm,
          };
          updatePart(form).then(res => {
            if (res.code === 0) {
              const { category, id, label, confidence } = this.secondEditForm;
              const targetPart = category === "pre" ? this.target.hsPreImages[0] : this.target.hsPostImages[0];
              const index = targetPart.polygons.findIndex(item => item.id === id);
              if (index !== -1) {
                const annon = targetPart.polygons.find(ann => ann.id === id);
                Object.assign(annon, { label, confidence });
                targetPart.polygons.splice(index, 1, annon);
              }
            }
            this.secondModalVisible = false;
          });
        }
      });
    },
    deleteAnnotation() {
      const { id, label, category } = this.secondEditForm;
      this.$confirm({
        title: "确认删除",
        content: `确定要删除标记-${label}吗？`,
        okText: "确认",
        cancelText: "取消",
        onOk: () => {
          deleteAnnotation(id).then(res => {
            if (res.code === 0) {
              const targetPart = category === "pre" ? this.target.hsPreImages[0] : this.target.hsPostImages[0];
              const index = targetPart.polygons.findIndex(item => item.id === id);
              if (index !== -1) {
                targetPart.polygons.splice(index, 1);
              }
            }
            this.secondModalVisible = false;
          });
        },
        onCancel() {},
      });
    },
    drawerClose() {
      this.visible = false;
    },
    handlePolygonClick(polygon) {
      if (polygon) {
        // console.log("选中多边形:", polygon.id, polygon.label);
      } else {
        // console.log("点击空白");
      }
    },

    annotationSelected({ annotation: selectedAnnotation, index }, type) {
      this.activeAnnotation = selectedAnnotation;
      console.log(selectedAnnotation, index);
      if (!selectedAnnotation) {
        return;
      }
      const { id: annoId, label } = selectedAnnotation;
      // this.target = {
      //   id,
      //   name: label,
      //   hsPreImages: this.hsTopsImages,
      //   hsPostImages: this.bottomImages,
      // };
      // this.modalTargetPartVisible = true;

      this.fetchTargetHsExtra(this.taskNo, annoId).then(res => {
        const { hsTopsImages, bottomImages } = res;
        let id = type === "pre" ? hsTopsImages[0].id : bottomImages[0].id;
        this.target = {
          id,
          name: label,
          hsPreImages: hsTopsImages,
          hsPostImages: bottomImages,
        };
        this.modalTargetPartVisible = true;
        this.fetchTargetParts(id);
      });
    },

    clearAll() {
      if (this.annotations.length > 0) {
        if (confirm("确定要清除所有标记吗？")) {
          this.annotations = [];
          this.activeAnnotationIndex = null;
          this.cancelEdit();
        }
      }
    },
  },
};
</script>
<style lang="less" scoped>
.explosion-detection {
  width: 100%;
  box-sizing: border-box;
  padding: 16px;
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 4px;
}

/* 上部分区域：双图并排 */
.top-section {
  flex-shrink: 0;
}

/* 每张图片的卡片样式 */
.image-card {
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 12px;
  text-align: center;
  transition: border-color 0.3s, box-shadow 0.3s;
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
  height: 740px;
}

.img-title {
  font-size: 12px;
  width: 200px;
  text-align: left;
  padding-left: 1em;
}

.btn-op {
  width: 50px;
  height: 50px;
  border-radius: 4px;
}
.modal-buttons {
  text-align: center;
}

.table-card {
  margin-top: 16px;
  margin-bottom: 16px;
}

/* 表格暗色风格已由 global.less 统一(青色表头 + 斑马纹),此处仅按令牌微调容器 */
.custom-dark-table {
  ::v-deep .ant-table {
    border-color: var(--border-color);
    background-color: var(--bg-elevated);
  }

  ::v-deep .ant-table-placeholder {
    background-color: var(--bg-elevated);
    border-color: var(--border-color);

    .ant-empty-description {
      color: var(--text-secondary);
    }

    .ant-empty-image svg path {
      fill: rgba(255, 255, 255, 0.3);
    }
  }
}
</style>
