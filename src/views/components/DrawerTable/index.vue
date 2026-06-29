<template>
  <div>
    <a-drawer
      :title="title"
      :placement="placement"
      :closable="closable"
      :visible="visible"
      :mask="mask"
      @close="onClose"
    >
      <a-table
        :rowKey="'id'"
        :row-selection="rowSelectionProp"
        :columns="columns"
        :data-source="data"
        :class="{ 'hide-checkbox-column': !hideCheckbox }"
        :pagination="false"
      >
        <template slot="index" slot-scope="text, record, index" v-if="showTableIndex">
          {{ index + 1 }}
        </template>
        <span slot="action" slot-scope="text, record">
          <template v-for="(item, index) in actionBtns">
            <a @click="dispathHandler(item.key, record)" :key="index">{{ item.name }}</a>
            <a-divider type="vertical" v-if="actionBtns.length - 1 !== index" :key="index" />
          </template>
        </span>
      </a-table>
    </a-drawer>
  </div>
</template>

<script>
export default {
  name: "DrawerTable",
  props: {
    title: {
      type: String,
      required: true,
    },
    placement: {
      type: String,
      default: () => "bottom",
    },
    closable: {
      type: Boolean,
      default: false,
    },
    visible: {
      type: Boolean,
      default: false,
    },
    mask: {
      type: Boolean,
      default: false,
    },
    selectedRowKeys: {
      type: Array,
      default: () => [],
    },
    columns: {
      type: Array,
      default: () => [],
    },
    data: {
      type: Array,
      default: () => [],
    },
    showTableIndex: {
      type: Boolean,
      default: false,
    },
    hideCheckbox: {
      type: Boolean,
      default: false,
    },
    actionBtns: {
      type: Array,
      default: () => [
        {
          name: "查看详情",
          icon: "eye",
          key: "view",
        },
      ],
      validator: value => {
        // 可选的验证：每个元素是否包含name, icon, key字段
        return value.every(item => "key" in item && "name" in item);
      },
    },
  },
  computed: {
    // 动态控制 rowSelection 的存在与否
    rowSelectionProp() {
      if (this.hideCheckbox) {
        return undefined;
      }
      return {
        selectedRowKeys: this.selectedRowKeys,
        onChange: keys => {
          this.$emit("selectedRowKeyChange", keys);
        },
      };
    },
  },
  methods: {
    dispathHandler(opType, record) {
      this.$emit("action", opType, record);
    },
    onClose() {
      this.$emit("drawerClose");
    },
  },
};
</script>

<style lang="less" scoped>
// ::v-deep .ant-drawer-header {
//   background-color: rgba(0, 0, 0, 0.1);
// }
// ::v-deep .ant-drawer-content {
//   background-color: rgba(0, 0, 0, 0.1);
// }

// ::v-deep .ant-drawer-title {
//   background-color: rgba(0, 0, 0, 0.1);
//   color: rgba(255, 255, 255, 0.8);
// }

// ::v-deep .ant-drawer-close {
//   color: rgba(255, 255, 255, 0.8) !important;
// }

// ::v-deep .ant-drawer-close:hover {
//   color: rgba(255, 255, 255, 1) !important;
// }
</style>