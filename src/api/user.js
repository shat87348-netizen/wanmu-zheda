import request from "@/utils/request";

export function updateUserPwd(oldPassword, newPassword) {
  const data = {
    oldPassword,
    newPassword,
  };
  return request({
    url: "/system/user/update-self-password",
    method: "put",
    data: data,
  });
}

// 新增用户
export function addUser(data) {
  return request({
    url: "/system/user/create",
    method: "post",
    data: data,
  });
}

// 修改用户
export function updateUser(data) {
  return request({
    url: "/system/user/update",
    method: "put",
    data: data,
  });
}

// 删除用户
export function deleteUser(id) {
  return request({
    url: `/system/user/delete?id=${id}`,
    method: "delete",
  });
}

// 批量删除用户
export function deleteUserList(ids) {
  return request({
    url: `/system/user/delete-list?ids=${ids.join(",")}`,
    method: "delete",
  });
}

// 重置用户密码（管理员操作）
export function resetUserPassword(id, password) {
  return request({
    url: "/system/user/update-password",
    method: "put",
    data: { id, password },
  });
}

// 修改用户状态（启用/禁用）
export function updateUserStatus(id, status) {
  return request({
    url: "/system/user/update-status",
    method: "put",
    data: { id, status },
  });
}

// 获得用户详情
export function getUser(id) {
  return request({
    url: `/system/user/get?id=${id}`,
    method: "get",
  });
}

// 获得用户分页列表
export function getUserPage(params) {
  return request({
    url: "/system/user/page",
    method: "get",
    params,
  });
}
