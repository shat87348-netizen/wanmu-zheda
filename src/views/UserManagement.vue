<template>
  <div class="user-management-container">
    <div class="page-header">
      <div class="rollback">
        <a-button type="default" size="large" ghost icon="rollback" style="border: none" @click="goBack">返回</a-button>
      </div>
      <span class="page-title">用户管理</span>
    </div>

    <div class="page-body hud-panel">
      <div class="toolbar">
        <a-input-search
          v-model="queryForm.username"
          placeholder="按用户名搜索"
          allow-clear
          style="width: 240px"
          @search="handleSearch"
        />
        <div class="toolbar-actions">
          <a-button type="danger" ghost :disabled="!selectedRowKeys.length" @click="handleBatchDelete">
            批量删除
          </a-button>
          <a-button type="primary" icon="plus" @click="openCreateModal">添加用户</a-button>
        </div>
      </div>

      <a-table
        class="custom-dark-table"
        :columns="columns"
        :data-source="userList"
        :loading="loading"
        :row-key="'id'"
        :row-selection="{ selectedRowKeys, onChange: onSelectChange }"
        :pagination="pagination"
        bordered
        @change="handleTableChange"
      >
        <template slot="userType" slot-scope="text">
          {{ text === 2 ? "管理员" : "普通用户" }}
        </template>
        <template slot="status" slot-scope="text, record">
          <a-switch
            :checked="text === 0"
            checked-children="启用"
            un-checked-children="禁用"
            @change="checked => handleStatusChange(record, checked)"
          />
        </template>
        <template slot="createTime" slot-scope="text">
          {{ formatTime(text) }}
        </template>
        <template slot="action" slot-scope="text, record">
          <a-button type="link" size="small" @click="openEditModal(record)">修改</a-button>
          <a-button type="link" size="small" @click="openResetPasswordModal(record)">重置密码</a-button>
          <a-button type="link" size="small" @click="confirmDelete(record)">删除</a-button>
        </template>
      </a-table>
    </div>

    <!-- 添加/编辑用户 -->
    <a-modal
      :title="editForm.id ? '编辑用户' : '添加用户'"
      v-model="userModalVisible"
      :confirm-loading="submitting"
      destroyOnClose
      @ok="submitUserForm"
    >
      <a-form-model ref="userForm" :model="editForm" :rules="userRules" :label-col="{ span: 5 }" :wrapper-col="{ span: 18 }">
        <a-form-model-item label="用户名" prop="username">
          <a-input v-model="editForm.username" placeholder="请输入用户名" :disabled="!!editForm.id" />
        </a-form-model-item>
        <a-form-model-item label="用户昵称" prop="nickname">
          <a-input v-model="editForm.nickname" placeholder="请输入用户昵称" />
        </a-form-model-item>
        <a-form-model-item v-if="!editForm.id" label="用户密码" prop="password">
          <a-input-password v-model="editForm.password" placeholder="请输入密码" />
        </a-form-model-item>
        <a-form-model-item label="用户类型" prop="userType">
          <a-radio-group v-model="editForm.userType">
            <a-radio :value="1">普通用户</a-radio>
            <a-radio :value="2">管理员</a-radio>
          </a-radio-group>
        </a-form-model-item>
        <a-form-model-item label="备注" prop="remark">
          <a-textarea v-model="editForm.remark" placeholder="请输入备注（选填）" :rows="3" />
        </a-form-model-item>
      </a-form-model>
    </a-modal>

    <!-- 重置密码 -->
    <a-modal
      title="重置密码"
      v-model="resetPasswordModalVisible"
      :confirm-loading="resetPasswordSubmitting"
      destroyOnClose
      @ok="submitResetPassword"
    >
      <a-form-model
        ref="resetPasswordForm"
        :model="resetPasswordForm"
        :rules="resetPasswordRules"
        :label-col="{ span: 5 }"
        :wrapper-col="{ span: 18 }"
      >
        <a-form-model-item label="新密码" prop="password">
          <a-input-password v-model="resetPasswordForm.password" placeholder="请输入新密码" />
        </a-form-model-item>
      </a-form-model>
    </a-modal>
  </div>
</template>

<script>
import {
  addUser,
  updateUser,
  deleteUser,
  deleteUserList,
  resetUserPassword,
  updateUserStatus,
  getUserPage,
} from "@/api/user";
import { parseTime } from "@/utils/ruoyi";

const defaultEditForm = () => ({
  id: null,
  username: "",
  nickname: "",
  password: "",
  userType: 1,
  remark: "",
});

export default {
  name: "UserManagement",
  data() {
    return {
      loading: false,
      userList: [],
      selectedRowKeys: [],
      queryForm: {
        username: "",
      },
      pagination: {
        current: 1,
        pageSize: 10,
        total: 0,
        showSizeChanger: true,
      },
      columns: [
        { title: "用户名", dataIndex: "username", key: "username" },
        { title: "昵称", dataIndex: "nickname", key: "nickname" },
        { title: "用户类型", dataIndex: "userType", key: "userType", scopedSlots: { customRender: "userType" } },
        { title: "状态", dataIndex: "status", key: "status", scopedSlots: { customRender: "status" } },
        { title: "备注", dataIndex: "remark", key: "remark" },
        { title: "创建时间", dataIndex: "createTime", key: "createTime", scopedSlots: { customRender: "createTime" } },
        { title: "操作", key: "action", fixed: "right", width: 220, scopedSlots: { customRender: "action" } },
      ],
      userModalVisible: false,
      submitting: false,
      editForm: defaultEditForm(),
      userRules: {
        username: [
          { required: true, message: "用户名不能为空", trigger: "blur" },
          { min: 2, max: 20, message: "长度在 2 到 20 个字符", trigger: "blur" },
        ],
        nickname: [
          { required: true, message: "用户昵称不能为空", trigger: "blur" },
          { min: 2, max: 20, message: "长度在 2 到 20 个字符", trigger: "blur" },
        ],
        password: [
          { required: true, message: "密码不能为空", trigger: "blur" },
          { min: 6, max: 20, message: "长度在 6 到 20 个字符", trigger: "blur" },
        ],
        userType: [{ required: true, message: "请选择用户类型", trigger: "change" }],
      },
      resetPasswordModalVisible: false,
      resetPasswordSubmitting: false,
      resetPasswordForm: { id: null, password: "" },
      resetPasswordRules: {
        password: [
          { required: true, message: "新密码不能为空", trigger: "blur" },
          { min: 6, max: 20, message: "长度在 6 到 20 个字符", trigger: "blur" },
        ],
      },
    };
  },
  mounted() {
    this.fetchUsers();
  },
  methods: {
    formatTime(time) {
      return time ? parseTime(time) : "";
    },
    goBack() {
      // 退出登录态后再跳转，否则若当前已登录，路由守卫会把 /login 自动重定向到主页
      this.$store.dispatch("LogOut").finally(() => {
        this.$router.push("/login").catch(() => {});
      });
    },
    fetchUsers() {
      this.loading = true;
      getUserPage({
        pageNo: this.pagination.current,
        pageSize: this.pagination.pageSize,
        username: this.queryForm.username || undefined,
      })
        .then(res => {
          if (res.code === 0) {
            this.userList = res.data.list;
            this.pagination.total = res.data.total;
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    handleSearch() {
      this.pagination.current = 1;
      this.fetchUsers();
    },
    handleTableChange(pagination) {
      this.pagination.current = pagination.current;
      this.pagination.pageSize = pagination.pageSize;
      this.fetchUsers();
    },
    onSelectChange(selectedRowKeys) {
      this.selectedRowKeys = selectedRowKeys;
    },
    openCreateModal() {
      this.editForm = defaultEditForm();
      this.userModalVisible = true;
    },
    openEditModal(record) {
      this.editForm = { ...defaultEditForm(), ...record, password: "" };
      this.userModalVisible = true;
    },
    submitUserForm() {
      this.$refs.userForm.validate(valid => {
        if (!valid) return;
        this.submitting = true;
        const request = this.editForm.id ? updateUser(this.editForm) : addUser(this.editForm);
        request
          .then(res => {
            if (res.code === 0) {
              this.$message.success(this.editForm.id ? "修改成功" : "添加成功");
              this.userModalVisible = false;
              this.fetchUsers();
            }
          })
          .finally(() => {
            this.submitting = false;
          });
      });
    },
    openResetPasswordModal(record) {
      this.resetPasswordForm = { id: record.id, password: "" };
      this.resetPasswordModalVisible = true;
    },
    submitResetPassword() {
      this.$refs.resetPasswordForm.validate(valid => {
        if (!valid) return;
        this.resetPasswordSubmitting = true;
        resetUserPassword(this.resetPasswordForm.id, this.resetPasswordForm.password)
          .then(res => {
            if (res.code === 0) {
              this.$message.success("密码重置成功");
              this.resetPasswordModalVisible = false;
            }
          })
          .finally(() => {
            this.resetPasswordSubmitting = false;
          });
      });
    },
    handleStatusChange(record, checked) {
      const newStatus = checked ? 0 : 1;
      updateUserStatus(record.id, newStatus).then(res => {
        if (res.code === 0) {
          record.status = newStatus;
          this.$message.success("状态修改成功");
        }
      });
    },
    confirmDelete(record) {
      this.$confirm({
        title: "提示",
        content: `确定删除用户"${record.username}"吗？`,
        okText: "确认",
        cancelText: "取消",
        onOk: () => {
          deleteUser(record.id).then(res => {
            if (res.code === 0) {
              this.$message.success("删除成功");
              this.fetchUsers();
            }
          });
        },
        onCancel() {},
      });
    },
    handleBatchDelete() {
      this.$confirm({
        title: "提示",
        content: `确定删除选中的 ${this.selectedRowKeys.length} 个用户吗？`,
        okText: "确认",
        cancelText: "取消",
        onOk: () => {
          deleteUserList(this.selectedRowKeys).then(res => {
            if (res.code === 0) {
              this.$message.success("批量删除成功");
              this.selectedRowKeys = [];
              this.fetchUsers();
            }
          });
        },
        onCancel() {},
      });
    },
  },
};
</script>

<style lang="less" scoped>
.user-management-container {
  min-height: 100vh;
  background: var(--bg-base);
  padding: 24px;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;

  .rollback {
    background: var(--accent);
    border-radius: var(--radius-base);
  }

  .page-title {
    font-size: 20px;
    font-weight: 500;
    color: var(--text-heading);
  }
}

.page-body {
  // 背景/边框/圆角已由全局 .hud-panel 提供，这里仅补充内边距
  padding: 20px;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;

  .toolbar-actions {
    display: flex;
    gap: 12px;
  }
}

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
  }
}
</style>
