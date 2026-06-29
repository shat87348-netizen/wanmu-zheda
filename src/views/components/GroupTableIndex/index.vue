<template>
  <div>
    <a-table
      :data-source="pagedTableData"
      :columns="groupedColumns"
      :rowKey="'partId'"
      :pagination="false"
      bordered
      :rowClassName="setRowClassName"
      :customRow="handleRowClick"
    >
      <template v-if="showAction" slot="action" slot-scope="text, record">
        <a-dropdown :trigger="['hover']" placement="bottomRight">
          <span class="ant-dropdown-link"> 修改<a-icon type="down" /> </span>
          <a-menu slot="overlay" @click="menuInfo => handleMenuClick(menuInfo, record)">
            <a-menu-item key="before">HS前 </a-menu-item>
            <a-menu-item key="after">HS后 </a-menu-item>
          </a-menu>
        </a-dropdown>
      </template>
    </a-table>
    <!-- 滚动到此哨兵元素时触发加载下一页，替代原有的分页器 -->
    <div ref="loadMoreSentinel"></div>
  </div>
</template>

<script>
export default {
  name: "GroupTableIndex",
  props: {
    showAction: Boolean,
    tableData: Array,
    selectedRowKeys: Array,
  },
  data() {
    return {
      settingSelectedKeys: ["after"],
      pageSize: 10, // 每次滚动到底部加载的数量
      displayLimit: 10, // 当前已展示的数量
      observer: null,
      indicators: [
        {
          title: "弹孔数量",
          dataIndex: "dkNum",
          key: "dkNum",
        },
        {
          title: "一致性",
          dataIndex: "cons",
          key: "cons",
        },
        {
          title: "平均熵",
          dataIndex: "avgS",
          key: "avgS",
        },
        {
          title: "长轴",
          dataIndex: "lon",
          key: "lon",
        },
        {
          title: "短轴",
          dataIndex: "sho",
          key: "sho",
        },
        {
          title: "长宽比",
          dataIndex: "radio",
          key: "radio",
        },
        {
          title: "圆型度差值",
          dataIndex: "circeDiff",
          key: "circeDiff",
        },
        {
          title: "椭圆度差值",
          dataIndex: "ovalDiff",
          key: "ovalDiff",
        },
      ],
    };
  },
  computed: {
    pagedTableData() {
      return this.tableData.slice(0, this.displayLimit);
    },
    groupedColumns() {
      const dataColloumn = [
        {
          title: "名称",
          dataIndex: "label",
          key: "label",
        },
      ];
      const groups = this.indicators.map(ind => ({
        title: ind.title,
        align: "center",
        children: [
          {
            title: "HS前",
            dataIndex: `${ind.dataIndex}`,
            key: `${ind.key}`,
            align: "center",
          },
          {
            title: "HS后",
            dataIndex: `${ind.dataIndex}After`,
            key: `${ind.key}After`,
            align: "center",
          },
        ],
      }));
      dataColloumn.push(...groups);
      if (this.showAction) {
        dataColloumn.push({
          title: "操作",
          key: "action",
          fixed: "right",
          width: 100,
          scopedSlots: { customRender: "action" },
        });
      }
      return dataColloumn;
    },
  },

  methods: {
    // 根据 prop 判断行是否高亮
    setRowClassName(record) {
      return this.selectedRowKeys.includes(record.partId) ? "row-selected" : "";
    },

    // 处理行点击，通过事件通知父组件更新选中状态
    handleRowClick(record) {
      return {
        on: {
          click: () => {
            // 1. 复制当前选中的数组
            let newSelectedKeys = [...this.selectedRowKeys];
            const index = newSelectedKeys.indexOf(record.partId);
            if (index === -1) {
              // 未选中 -> 添加
              newSelectedKeys.push(record.partId);
            } else {
              // 已选中 -> 移除
              newSelectedKeys.splice(index, 1);
            }

            // 2. 触发事件，将新数组传回父组件
            this.$emit("update:selectedRowKeys", newSelectedKeys);
            // 可选：同时触发 change 事件
            this.$emit("selection-change", newSelectedKeys);
          },
        },
      };
    },
    handleMenuClick({ key }, record) {
      this.$emit("handleAction", key, record);
    },
    loadMore() {
      if (this.displayLimit >= this.tableData.length) return;
      this.displayLimit += this.pageSize;
    },
  },
  watch: {
    tableData() {
      // 数据整体更新（如切换目标）时，重新从第一页开始展示
      this.displayLimit = this.pageSize;
    },
  },
  mounted() {
    this.observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        this.loadMore();
      }
    });
    this.observer.observe(this.$refs.loadMoreSentinel);
  },
  beforeDestroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
  },
};
</script>

<style scoped>
::v-deep .ant-table-tbody > tr.row-selected > td {
  background-color: #084566 !important;
}
/* 针对 hover 的行（可选，保证一致） */
::v-deep .ant-table-tbody > tr.row-selected:hover > td {
  background-color: #28495b !important;
}
</style>
