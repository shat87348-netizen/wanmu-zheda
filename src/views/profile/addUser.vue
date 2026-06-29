<template>
  <div class="add-user-page">
    <a-form-model ref="form" :model="userForm" :rules="rules" :label-col="{ span: 4 }" :wrapper-col="{ span: 20 }">
      <a-form-model-item label="用户名" prop="username">
        <a-input v-model="userForm.username" placeholder="请输入用户名" />
      </a-form-model-item>

      <a-form-model-item label="用户昵称" prop="nickname">
        <a-input v-model="userForm.nickname" placeholder="请输入用户昵称" />
      </a-form-model-item>

      <a-form-model-item label="用户密码" prop="password">
        <a-input-password v-model="userForm.password" placeholder="请输入密码" />
      </a-form-model-item>

      <a-form-model-item label="用户类型" prop="userType">
        <a-radio-group v-model="userForm.userType">
          <a-radio :value="1">普通用户</a-radio>
          <a-radio :value="2">管理员</a-radio>
        </a-radio-group>
      </a-form-model-item>

      <a-form-model-item label="备注" prop="remark">
        <a-textarea v-model="userForm.remark" placeholder="请输入备注（选填）" :rows="3" />
      </a-form-model-item>

      <!-- 按钮行 -->
      <a-form-model-item :wrapper-col="{ span: 20, offset: 9 }" class="button-row">
        <a-button type="primary" size="small" @click="submit">保存</a-button>
        <a-button size="small" style="margin-left: 12px" @click="cancel">取消</a-button>
      </a-form-model-item>
    </a-form-model>
  </div>
</template>

<script>
import { addUser } from "@/api/user";

export default {
  data() {
    return {
      userForm: {
        username: "",
        nickname: "",
        password: "",
        userType: 1,
        remark: "",
      },
      rules: {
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
        remark: [{ max: 200, message: "备注不能超过200个字符", trigger: "blur" }],
      },
    };
  },
  methods: {
    submit() {
      this.$refs.form.validate(valid => {
        if (valid) {
          addUser(this.userForm).then(res => {
            if (res.code === 0) {
              this.$message.success("添加用户成功");
              this.resetForm();
            }
          });
        } else {
          this.$message.warning("请完整填写表单");
        }
      });
    },
    cancel() {
      this.resetForm();
    },
    resetForm() {
      this.$refs.form.resetFields();
      this.userForm.userType = "normal";
      this.$emit("close");
    },
  },
};
</script>

<style scoped>
.add-user-page .ant-radio-wrapper {
  color: rgba(255, 255, 255, 0.85);
}

.add-user-page .ant-radio-wrapper span {
  color: rgba(255, 255, 255, 0.85);
}

.add-user-page .ant-form-item-label label {
  color: rgba(255, 255, 255, 0.85);
}
</style>
