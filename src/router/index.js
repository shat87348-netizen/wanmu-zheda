import Layout from "@/views/Layout.vue";
import SecondLayout from "@/views/SecondLayout.vue";
import Vue from "vue";
import VueRouter from "vue-router";

// 菜单二和菜单三的简单页面（暂时用占位组件）

Vue.use(VueRouter);

const routes = [
  {
    path: "/redirect",
    component: Layout,
    hidden: true,
    children: [
      {
        path: "/redirect/:path(.*)",
        component: () => import("@/views/redirect"),
      },
    ],
  },
  {
    path: "/index",
    redirect: "/admin/device",
  },
  {
    path: "/",
    redirect: "/admin/dashbord/tasklist",
  },
  {
    path: "/admin",
    component: Layout,
    children: [
      {
        path: "device",
        name: "device",
        component: () => import("@/views/device/DeviceManagement.vue"),
        meta: { parentMenu: "admin", subMenu: "device" },
      },
      // {
      //   path: "tasklist",
      //   name: "tasklist",
      //   component: () => import("@/views/data/TaskList.vue"),
      //   meta: { parentMenu: "admin", subMenu: "tasklist" },
      // },
      {
        path: "tasktlp",
        name: "taskTlp",
        component: () => import("@/views/data/TaskTlp.vue"),
        meta: { parentMenu: "admin", subMenu: "tasktlp" },
      },
      {
        path: "dashbord",
        name: "dashbord",
        component: SecondLayout,
        children: [
          {
            path: "history",
            name: "history",
            component: () => import("@/views/data/TaskHistory.vue"),
            meta: { parentMenu: "dashbord", subMenu: "history" },
          },
          {
            path: "task-begin",
            name: "begin",
            component: () => import("@/views/task/index.vue"),
            meta: { parentMenu: "dashbord", subMenu: "begin" },
          },
          {
            path: "task-view",
            name: "taskview",
            component: () => import("@/views/data/TaskList.vue"),
            meta: { parentMenu: "dashbord", subMenu: "taskview" },
          },
          {
            path: "tasklist",
            name: "tasklist",
            component: () => import("@/views/data/TaskList.vue"),
            meta: { parentMenu: "dashbord", subMenu: "tasklist" },
          },
        ],
      },
    ],
  },
  {
    path: "/image",
    component: Layout,
    children: [
      {
        path: "analysis",
        name: "analysis",
        component: () => import("@/views/TaskLayout.vue"),
        children: [
          {
            path: "firepoint",
            name: "firepoint",
            component: () => import("@/views/analysis/FiredPoints.vue"),
            meta: { parentMenu: "analysis", subMenu: "firepoint" },
          },
          {
            path: "imgmatching",
            name: "imgmatching",
            component: () => import("@/views/analysis/ImgMatching.vue"),
            meta: { parentMenu: "analysis", subMenu: "imgmatching" },
          },
          {
            path: "extrinfo",
            name: "extrinfo",
            component: () => import("@/views/analysis/ExtrInformation.vue"),
            meta: { parentMenu: "analysis", subMenu: "extrinfo" },
          },
          {
            path: "comparedamage",
            name: "comparedamage",
            component: () => import("@/views/analysis/CompreDamage.vue"),
            meta: { parentMenu: "analysis", subMenu: "comparedamage" },
          },
          {
            path: "demangeDetails",
            name: "demangeDetails",
            component: () => import("@/views/analysis/DemageDetail.vue"),
            meta: { parentMenu: "analysis", subMenu: "demangeDetails" },
          },
        ],
      },
    ],
  },
  {
    path: "/login",
    component: () => import("@/views/Login.vue"),
    meta: { parentMenu: "login" },
  },
  {
    path: "/user-management",
    component: () => import("@/views/UserManagement.vue"),
    meta: { parentMenu: "userManagement" },
  },
];

const router = new VueRouter({
  mode: "history", // 或者 'hash'，根据需求选择
  routes,
});
export default router;
