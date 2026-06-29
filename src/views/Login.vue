<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-title">交互软件</div>

      <a-form-model ref="loginForm" :model="form" :rules="rules" @submit.prevent="handleSubmit">
        <a-form-model-item prop="username">
          <a-input v-model="form.username" placeholder="请输入账号" size="large">
            <a-icon slot="prefix" type="user" style="color: rgba(255, 255, 255, 0.35)" />
          </a-input>
        </a-form-model-item>

        <a-form-model-item prop="password">
          <a-input-password v-model="form.password" placeholder="请输入密码" size="large">
            <a-icon slot="prefix" type="lock" style="color: rgba(255, 255, 255, 0.35)" />
          </a-input-password>
        </a-form-model-item>

        <!-- <a-form-model-item prop="remember" style="text-align: left">
          <a-checkbox v-model="form.remember" style="color: rgba(255, 255, 255, 0.8)"> 记住密码 </a-checkbox>
        </a-form-model-item> -->

        <a-form-model-item>
          <a-button type="primary" html-type="submit" size="large" block :loading="loading"> 登录 </a-button>
        </a-form-model-item>
      </a-form-model>

      <a-button type="danger" ghost block @click="openUserManagementModal">用户管理</a-button>
    </div>

    <a-modal
      title="用户登录"
      v-model="userManagementModalVisible"
      :footer="null"
      :maskClosable="false"
      destroyOnClose
    >
      <a-form-model
        ref="userManagementForm"
        :model="userManagementLoginForm"
        :rules="rules"
        @submit.prevent="handleUserManagementLogin"
      >
        <a-form-model-item prop="username">
          <a-input v-model="userManagementLoginForm.username" placeholder="请输入账号" size="large">
            <a-icon slot="prefix" type="user" />
          </a-input>
        </a-form-model-item>

        <a-form-model-item prop="password">
          <a-input-password v-model="userManagementLoginForm.password" placeholder="请输入密码" size="large">
            <a-icon slot="prefix" type="lock" />
          </a-input-password>
        </a-form-model-item>

        <a-form-model-item>
          <a-button type="primary" html-type="submit" size="large" block :loading="userManagementLoading">
            登录
          </a-button>
        </a-form-model-item>
      </a-form-model>
    </a-modal>
  </div>
</template>

<script>
import {
  getPassword,
  getRememberMe,
  getUsername,
  removePassword,
  removeRememberMe,
  removeUsername,
  setPassword,
  setRememberMe,
  setUsername,
} from "@/utils/auth";
export default {
  name: "LoginPage",

  data() {
    return {
      form: {
        username: "",
        password: "",
        remember: false,
      },
      loading: false,
      rules: {
        username: [{ required: true, message: "请输入账号", trigger: "blur" }],
        password: [{ required: true, message: "请输入密码", trigger: "blur" }],
      },
      redirect: undefined,
      userManagementModalVisible: false,
      userManagementLoading: false,
      userManagementLoginForm: {
        username: "",
        password: "",
      },
    };
  },
  created() {
    this.redirect = this.$route.query.redirect ? decodeURIComponent(this.$route.query.redirect) : undefined;
    this.getCookie();
  },

  methods: {
    getCookie() {
      const username = getUsername();
      const password = getPassword();
      const rememberMe = getRememberMe();
      this.form = {
        ...this.form,
        username: username ? username : this.form.username,
        password: password ? password : this.form.password,
        remember: rememberMe ? getRememberMe() : false,
      };
    },
    // 提交登录
    handleSubmit() {
      // 使用 validate 方法进行表单验证（注意不是 validateFields）
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true;
          // 设置 Cookie
          if (this.form.remember) {
            setUsername(this.form.username);
            setPassword(this.form.password);
            setRememberMe(this.form.remember);
          } else {
            removeUsername();
            removePassword();
            removeRememberMe();
          }
          // this.loginForm.captchaVerification = captchaParams.captchaVerification
          // 发起登陆
          // console.log("发起登录", this.loginForm);
          this.$store
            .dispatch("Login", this.form)
            .then(() => {
              this.$router.push({ path: this.redirect || "/" }).catch(() => {});
            })
            .catch(() => {
              this.loading = false;
            });
          this.$router.push({ path: this.redirect || "/" }).catch(() => {});
        }
      });
    },
    openUserManagementModal() {
      this.userManagementModalVisible = true;
    },
    // 用户管理入口需先单独登录，登录成功后才进入用户管理界面
    handleUserManagementLogin() {
      this.$refs.userManagementForm.validate(valid => {
        if (valid) {
          this.userManagementLoading = true;
          this.$store
            .dispatch("Login", this.userManagementLoginForm)
            .then(() => {
              this.userManagementLoading = false;
              this.userManagementModalVisible = false;
              this.$router.push("/user-management").catch(() => {});
            })
            .catch(() => {
              this.userManagementLoading = false;
            });
        }
      });
    },
  },
};
</script>

<style lang="less" scoped>
@bg-img: "@/assets/Login_bg.png";
.login-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  // background: #181d23;
  background: url(@bg-img) no-repeat center center / cover fixed;
}

.login-box {
  width: 400px;
  padding: 40px;
  // background: rgba(255, 255, 255, 0.1);
  background: rgba(15, 31, 46, 0.92);
  border: 1px solid rgba(120, 180, 220, 0.18);
  border-top: 2px solid #1aa5c4;
  border-radius: 2px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
  position: absolute;
  right: 10%;
}

.login-title {
  text-align: center;
  font-size: 24px;
  font-weight: 500;
  margin-bottom: 30px;
  // color: #1aa5c4;
  color: rgba(255, 255, 255, 0.8);
}
</style>
