const getters = {
  sidebar: state => state.app.sidebar,
  size: state => state.app.size,
  device: state => state.app.device,
  token: state => state.user.token,
  avatar: state => state.user.avatar || require("@/assets/images/profile.jpg"),
  id: state => state.user.id,
  name: state => state.user.name,
  nickName: state => state.user.nickName,
  introduction: state => state.user.introduction,
  roles: state => state.user.roles,
  permissions: state => state.user.permissions,

  task: state => state.task.task,
  evalMode: state => state.task.task.evalMode,
  subTask: state => state.task.subTask,
  mode: state => state.task.task.category,
  historyMode: state => state.task.historyMode,
  specialEdit: state => state.task.specialEdit,
  shortcutMenu: state => state.task.shortcutMenu,
};
export default getters;
