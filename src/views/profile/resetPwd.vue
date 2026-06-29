<template>
  <a-form-model ref="form" :model="user" :rules="rules" :label-col="{ span: 4 }" :wrapper-col="{ span: 20 }">
    <a-form-model-item label="旧密码" prop="oldPassword">
      <a-input-password v-model="user.oldPassword" placeholder="请输入旧密码" />
    </a-form-model-item>

    <a-form-model-item label="新密码" prop="newPassword">
      <a-input-password v-model="user.newPassword" placeholder="请输入新密码" />
    </a-form-model-item>

    <a-form-model-item label="确认密码" prop="confirmPassword">
      <a-input-password v-model="user.confirmPassword" placeholder="请确认密码" />
    </a-form-model-item>

    <a-form-model-item :wrapper-col="{ span: 20, offset: 9 }">
      <a-button type="primary" size="small" @click="submit">保存</a-button>
      <a-button type="danger" size="small" style="margin-left: 12px" @click="close">关闭</a-button>
    </a-form-model-item>
  </a-form-model>
</template>

<script>
import { updateUserPwd } from "@/api/user";

export default {
  data() {
    const equalToPassword = (rule, value, callback) => {
      if (this.user.newPassword !== value) {
        callback(new Error("两次输入的密码不一致"));
      } else {
        callback();
      }
    };
    return {
      test: "1test",
      user: {
        oldPassword: undefined,
        newPassword: undefined,
        confirmPassword: undefined,
      },
      // 表单校验规则
      rules: {
        oldPassword: [{ required: true, message: "旧密码不能为空", trigger: "blur" }],
        newPassword: [
          { required: true, message: "新密码不能为空", trigger: "blur" },
          { min: 6, max: 20, message: "长度在 6 到 20 个字符", trigger: "blur" },
        ],
        confirmPassword: [
          { required: true, message: "确认密码不能为空", trigger: "blur" },
          { required: true, validator: equalToPassword, trigger: "blur" },
        ],
      },
    };
  },
  methods: {
    submit() {
      this.$refs.form.validate(valid => {
        if (valid) {
          updateUserPwd(this.user.oldPassword, this.user.newPassword).then(res => {
            if (res.code === 0) {
              this.$message.success("修改成功");
            }
          });
        }
      });
    },
    close() {
      this.$refs.form.resetFields();
      this.$emit("close");
    },
  },
};
</script>

<style lang="less" scoped></style>
