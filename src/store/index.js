import Vue from "vue";
import Vuex from "vuex";
import createPersistedState from "vuex-persistedstate";
import getters from "./getters";
import app from "./modules/app";
import settings from "./modules/settings";
import task from "./modules/task";
import user from "./modules/user";
import websocket from "./modules/websocket";
Vue.use(Vuex);

const store = new Vuex.Store({
  modules: {
    app,
    user,
    task,
    websocket,
    settings,
  },
  getters,
  plugins: [
    createPersistedState({
      storage: window.sessionStorage,
      // key: 'my-task-state',     // 可选，存储时的键名（默认 'vuex'）
      // paths: ["task"], // 可选：只持久化 task 模块（推荐）
      reducer: state => {
        const taskState = state.task ? { ...state.task } : {};
        delete taskState.specialEdit;
        return { task: taskState };
      },
    }),
  ],
});

export default store;
