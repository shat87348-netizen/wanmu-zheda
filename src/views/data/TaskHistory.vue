<template>
  <div class="wrap">
    <a-form-model :layout="form.layout" :model="form" v-bind="formItemLayout">
      <a-form-model-item label="任务类型">
        <a-select v-model="form.taskCategory" allowClear style="width: 220px" @change="handleTaskChange">
          <a-select-option value="0"> 仿真</a-select-option>
          <a-select-option value="1"> 实战 </a-select-option>
        </a-select>
      </a-form-model-item>
      <!-- <a-form-model-item label="任务流">
        <a-select
          size="large"
          placeholder="Please select"
          allowClear
          :default-value="['tmpl1']"
          style="width: 400px"
          @change="handleTmplChange"
          v-model="form.flowTmpl"
        >
          <a-select-option v-for="tmpl in tmpls" :key="tmpl.value">
            {{ tmpl.label }}
          </a-select-option>
        </a-select>
      </a-form-model-item> -->
      <a-form-model-item label="任务状态">
        <a-select v-model="form.status" mode="multiple" allowClear style="width: 220px">
          <a-select-option :value="0"> 待执行</a-select-option>
          <a-select-option :value="1"> 运行中</a-select-option>
          <a-select-option :value="9"> 已完成</a-select-option>
        </a-select>
      </a-form-model-item>
      <a-form-model-item label="关键词">
        <a-input-search
          style="width: 300px"
          v-model="form.keywords"
          placeholder="请输入关键词"
          enter-button
          @search="onSearch"
        />
      </a-form-model-item>
      <!-- <a-form-model-item :wrapper-col="buttonItemLayout.wrapperCol">
        <a-button type="primary"> Submit </a-button>
      </a-form-model-item> -->
    </a-form-model>
    <div class="table-card custom-dark-table">
      <a-table :rowKey="'id'" :columns="tableColumns" :data-source="tableData" :pagination="false">
        <template slot="index" slot-scope="text, record, index">
          {{ index + 1 }}
        </template>
        <template slot="name" slot-scope="text, record">
          <editable-cell :text="text" @change="onCellChange(record.id, 'name', $event)" />
        </template>
        <template slot="category" slot-scope="text, record">
          {{ record.category === 0 ? "仿真" : "实战" }}
        </template>
        <template slot="taskStatus" slot-scope="text, record">
          <span :style="{ color: record.status === 1 ? '#ecbe84' : record.status === 9 ? '#45ad8d' : '#1aa5c4' }">
            {{ record.status === 1 ? "运行中" : record.status === 9 ? "已完成" : "待执行" }}
          </span>
        </template>
        <template slot="deviceNum" slot-scope="text, record">
          {{ record.deviceIds.length }}
        </template>
        <!-- <template slot="tmplFlow" slot-scope="text, record">
          {{ dictMap(record.tmplFlow) }}
        </template> -->
        <span slot="action" slot-scope="text, record">
          <a @click="dispathHandler('view', record)">任务详情</a>
          <a-divider type="vertical" />
          <a @click="dispathHandler('edit', record)">修改</a>
          <a-divider type="vertical" />
          <a @click="dispathHandler('del', record)">删除</a>
        </span>
      </a-table>
      <div class="pagenation-wrap">
        <a-pagination
          v-model="current"
          show-size-changer
          :page-size.sync="page.size"
          :total="page.total"
          @showSizeChange="onShowSizeChange"
        />
      </div>
    </div>
    <a-modal title="修改任务ID" :visible="isModalVisible" @ok="handleModalOk" @cancel="isModalVisible = false">
      <a-input v-model="taskName" placeholder="请输入新的任务ID" />
    </a-modal>
  </div>
</template>
<script>
import { deleteTask, list } from "@/api/task";
import EditableCell from "@/components/EditableCell";
import { updateTask } from "@/api/task";
export default {
  components: {
    EditableCell,
  },
  data() {
    return {
      current: 1,
      page: {
        total: 3,
        size: 20,
      },
      tableData: [],
      tableColumns: [],
      form: {
        layout: "inline",
        taskCategory: "",
        flowTmpl: "",
        keywords: "",
        status: [9], // 默认只读取已完成的
      },
      isModalVisible: false, // 模态框显隐
      taskName: undefined,
      selectedRecord: undefined,
    };
  },
  computed: {
    formItemLayout() {
      const { layout } = this.form;
      return layout === "horizontal"
        ? {
            labelCol: { span: 4 },
            wrapperCol: { span: 14 },
          }
        : {};
    },
    buttonItemLayout() {
      const { layout } = this.form;
      return layout === "horizontal"
        ? {
            wrapperCol: { span: 14, offset: 4 },
          }
        : {};
    },
  },
  watch: {
    "page.size"(val) {
      console.log("pageSize", val);
      this.onSearch();
    },
    current(val) {
      console.log("current", val);
      this.onSearch();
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
        title: "任务ID",
        dataIndex: "name",
        key: "name",
        // width: "12%",
        scopedSlots: { customRender: "name" },
      },
      {
        title: "任务类型",
        key: "category",
        scopedSlots: { customRender: "category" },
      },
      {
        title: "任务状态",
        key: "status",
        dataIndex: "status",
        scopedSlots: { customRender: "taskStatus" },
      },
      {
        title: "开始时间",
        dataIndex: "beginDt",
        key: "beginDt",
        defaultSortOrder: "descend",
        sorter: (a, b) => new Date(a.beginDt) - new Date(b.beginDt),
      },
      {
        title: "结束时间",
        dataIndex: "endDt",
        key: "endDt",
        defaultSortOrder: "descend",
        sorter: (a, b) => new Date(a.endDt) - new Date(b.endDt),
      },
      // {
      //   title: "HS等级",
      //   dataIndex: "hsLevel",
      //   key: "hsLevel",
      // },
      {
        title: "参与无人机数量",
        dataIndex: "deviceIds",
        key: "deviceNum",
        scopedSlots: { customRender: "deviceNum" },
      },
      {
        title: "操作",
        key: "action",
        scopedSlots: { customRender: "action" },
      },
    ];
    // let names = ["发动机", "轮胎", "天线"];
    // let results = ["轻度", "中度", "重度"];
    // for (let i = 0; i < 3; i++) {
    //   this.tableData.push({
    //     id: i,
    //     taskId: new Date().toLocaleString(),
    //     beginDt: new Date().toLocaleString(),
    //     endDt: new Date().toLocaleString(),
    //     name: names[i],
    //     taskStatus: "运行中",
    //     deviceNum: 1,
    //     category: i % 2,
    //     hsLevel: results[i],
    //   });
    // }
    this.fetchHistoryTask();
  },
  methods: {
    openModal() {
      this.taskName = this.selectedRecord["name"];
      this.isModalVisible = true;
    },
    handleModalOk() {
      const { id } = this.selectedRecord;
      updateTask({
        id,
        name: this.taskName,
      }).then(res => {
        if (res.code === 0) {
          const index = this.tableData.findIndex(item => item.id === id);
          if (index !== -1) {
            this.$set(this.tableData, index, {
              ...this.tableData[index],
              name: this.taskName,
            });
          }
          this.isModalVisible = false;
        }
      });
    },
    onCellChange(id, dataIndex, value) {
      // const dataSource = [...this.tableData];
      // const target = dataSource.find(item => item.id === id);
      // if (target) {
      //   target[dataIndex] = value;
      //   this.tableData = dataSource;
      //   console.log(target);
      // }
      updateTask({
        id,
        name: value,
      }).then(res => {
        if (res.code === 0) {
          const index = this.tableData.findIndex(item => item.id === id);
          if (index !== -1) {
            this.$set(this.tableData, index, {
              ...this.tableData[index],
              [dataIndex]: value,
            });
          }
        }
      });
    },
    fetchHistoryTask() {
      let queryparams = {
        pageNo: this.current,
        pageSize: this.page.size,
        ...this.form,
      };
      list(queryparams).then(res => {
        if (res.code === 0) {
          const { total, list } = res.data;
          this.tableData = list;
          this.page.total = total;
        }
      });
    },
    onShowSizeChange(current, pageSize) {
      console.log(current, pageSize);
    },
    dispathHandler(opType, record) {
      if (opType === "view") {
        return this.$router.push({
          path: "/admin/dashbord/task-view",
          query: { taskId: record.id, activeStatus: record.status, mode: "history" },
        });
        // return this.$message.success("页面未开发");
      }
      if (opType === "edit") {
        this.selectedRecord = record;
        this.openModal();
        return;
      }
      this.reomveRecord(record);
    },
    reomveRecord(record) {
      const { id, name, category } = record;
      this.$confirm({
        title: "确认删除",
        content: `确定要删除任务ID~${name}~${category === 0 ? "仿真" : "实战"}任务吗？`,
        okText: "确认",
        cancelText: "取消",
        onOk: () => {
          // 执行删除逻辑
          deleteTask(id).then(res => {
            if (res.code === 0) {
              let delIndex = this.tableData.findIndex(r => r.id === id);
              this.tableData.splice(delIndex, 1);
            } else {
              this.$message.error("删除记录失败！");
            }
          });
        },
        onCancel() {
          // this.$message.info('已取消删除');
        },
      });
    },
    onSearch() {
      this.fetchHistoryTask();
      console.log(".....", this.form);
    },
    handleTmplChange() {},
    handleTaskChange() {},
    dictMap(tmpl) {
      const tmp = this.tmpls.find(t => t.value === tmpl);
      return tmp ? tmp.label : "";
    },
  },
};
</script>
<style lang="less" scoped>
.wrap {
  min-height: 100vh;
  text-align: left;
  padding-top: 10px;
}

.pagenation-wrap {
  margin-top: 20px;
  text-align: right;
}

.table-card {
  margin-top: 20px;
}

.custom-dark-table {
  // 使用 ::v-deep 进行样式穿透，确保能修改子组件样式
  ::v-deep .ant-table {
    // 修改整个表格的外边框颜色
    border-color: rgba(255, 255, 255, 0.15);
    background-color: rgb(36 43 53);
  }

  ::v-deep .ant-table-thead > tr > th,
  ::v-deep .ant-table-tbody > tr > td {
    border-color: rgba(255, 255, 255, 0.15);
    background-color: rgb(36 43 53);
    color: rgba(255, 255, 255, 0.8);
  }

  // 如果表格带有 border 属性，还可以修改右侧和底部的边框
  ::v-deep .ant-table.ant-table-bordered .ant-table-container {
    border-color: rgba(255, 255, 255, 0.15);
  }

  ::v-deep .ant-table-tbody > tr:hover > td {
    background-color: rgba(255, 255, 255, 0.15);
  }

  ::v-deep .ant-table-placeholder {
    background-color: rgb(36 43 53);
    border-color: rgba(255, 255, 255, 0.15);

    .ant-empty-description {
      color: rgba(255, 255, 255, 0.65);
    }

    .ant-empty-image svg path {
      fill: rgba(255, 255, 255, 0.3);
    }
  }
}
</style>
