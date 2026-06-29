// store/modules/websocket.js
import wsService from "@/websocket.service";
import router from "@/router";
import { BLAST_DETECTION, IMAGE_REGISTRATION, DAMAGE_EXTRACTION, DAMAGE_EVALUATION } from "@/utils/task/pipeline";

// 状态
const state = {
  connectionStatus: "disconnected", // disconnected, connecting, connected, error
  lastMessage: null,
  currentTaskId: null,
  currentStep: null,
  error: null,
};

// 同步 mutations
const mutations = {
  SET_CONNECTION_STATUS(state, status) {
    state.connectionStatus = status;
  },
  SET_LAST_MESSAGE(state, message) {
    state.lastMessage = message;
  },
  SET_CURRENT_TASK(state, { taskId, step }) {
    if (taskId) state.currentTaskId = taskId;
    if (step) state.currentStep = step;
  },
  SET_ERROR(state, error) {
    state.error = error;
  },
};

// 异步 actions
const actions = {
  // 初始化 WebSocket 连接（在 main.js 中调用）
  initWebSocket({ commit }) {
    // 注册回调函数
    wsService.registerCallbacks({
      onOpen: () => {
        commit("SET_CONNECTION_STATUS", "connected");
        commit("SET_ERROR", null);
        console.log("Vuex: WebSocket opened");
      },
      onClose: event => {
        commit("SET_CONNECTION_STATUS", "disconnected");
        console.log("Vuex: WebSocket closed", event);
      },
      onError: error => {
        commit("SET_CONNECTION_STATUS", "error");
        commit("SET_ERROR", error);
        console.error("Vuex: WebSocket error", error);
      },
      onMessage: data => {
        console.log(">>>>>", data);
        commit("SET_LAST_MESSAGE", data);
        // 处理业务消息（例如步骤更新）
        if (data.type === "step_update") {
          const payload = JSON.parse(data.content);
          commit("SET_CURRENT_TASK", { taskId: payload.taskId, step: payload.step });
          // 触发路由跳转（也可以放在这里）
          //dispatch("routeToStep", { step: payload.step, taskId: payload.taskId });
        }
        // 可以扩展其他消息类型处理
      },
    });
    // 开始连接
    commit("SET_CONNECTION_STATUS", "connecting");
    wsService.connect();
  },

  // 主动发送消息（供组件调用）
  sendMessage(_, message) {
    wsService.send(message);
  },

  // 关闭连接（如用户登出）
  closeConnection({ commit }) {
    wsService.close();
    commit("SET_CONNECTION_STATUS", "disconnected");
    commit("SET_CURRENT_TASK", { taskId: null, step: null });
  },

  // 路由跳转逻辑（复用之前的映射）
  routeToStep(_, { step, taskId }) {
    const stepRouteMap = {
      [BLAST_DETECTION]: "/image/analysis/firepoint",
      [IMAGE_REGISTRATION]: "/image/analysis/imgmatching",
      [DAMAGE_EXTRACTION]: "/image/analysis/extrinfo",
      [DAMAGE_EVALUATION]: "/image/analysis/comparedamage",
    };
    const path = stepRouteMap[step];
    if (!path) return;

    const targetPath = `${path}?taskId=${taskId}`;
    const currentPath = router.currentRoute.path;
    if (currentPath !== path) {
      router.push(targetPath).catch(err => {
        if (err.name !== "NavigationDuplicated") console.error(err);
      });
    } else {
      router.replace(targetPath).catch(() => {});
    }
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
};
