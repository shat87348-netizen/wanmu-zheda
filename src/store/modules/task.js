// import Cookies from "js-cookie";
const state = {
  task: {
    id: null, // 标识
    name: "", // 名称
    category: 1, // 任务类型 0 仿真， 1实战
    status: -1, // 运行状态
    evalMode: "detailed", // 评估模式 detailed: 精细评估 quick: 快速评估
  },
  subTask: {
    id: null, // 标识
    deviceId: -1, // 设备编号
    status: -1, // 运行状态
    pipeline: [], //任务配置的处理流
  },
  historyMode: false, // 访问模式， false为执行模式  true：任务历史回顾
  specialEdit: false, //支持特别编辑
  shortcutMenu: "task",
};

const mutations = {
  SET_TASK_EVALMODE: (state, evalMode) => {
    state.task.evalMode = evalMode;
  },
  SET_TASKNAME: (state, name) => {
    state.task.name = name;
  },
  SET_TASK: (state, task) => {
    state.task = { ...state.task, ...task };
  },
  SET_SUBTASK: (state, subTask) => {
    state.subTask = subTask;
  },
  TOGGLE_VISIT_MODE: state => {
    state.historyMode = !state.historyMode;
  },
  TOGGLE_SPECIAL_EDIT: state => {
    state.specialEdit = !state.specialEdit;
  },
  SET_SHORTCUT_MENU: (state, menu) => {
    state.shortcutMenu = menu;
  },
};

const actions = {
  toggleTaskEvalMode({ commit }, evalMode) {
    commit("SET_TASK_EVALMODE", evalMode);
  },
  toggleTaskName({ commit }, taskName) {
    commit("SET_TASKNAME", taskName);
  },
  toggleTask({ commit }, { id, name, category, status }) {
    commit("SET_TASK", {
      id,
      name,
      category,
      status,
    });
  },
  toggleSubTask({ commit }, { id, deviceId, status, pipeline }) {
    commit("SET_SUBTASK", {
      id,
      deviceId,
      status,
      pipeline,
    });
  },
  toggleVisitMode({ commit }) {
    commit("TOGGLE_VISIT_MODE");
  },
  togglespecialEdit({ commit }) {
    commit("TOGGLE_SPECIAL_EDIT");
  },
  toggleShortcutMenu({ commit }, shortcutMenu) {
    commit("SET_SHORTCUT_MENU", shortcutMenu);
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
};
