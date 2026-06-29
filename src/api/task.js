import request from "@/utils/request";

export function create(data) {
  return request({
    url: "/image/task/create",
    method: "post",
    data,
  });
}

export function update(data) {
  return request({
    url: "/image/task/update",
    method: "put",
    data,
  });
}

export function bindDevice(data) {
  return request({
    url: "/image/task/device-bind",
    method: "put",
    data,
  });
}

export function deviceRunningStatusByTaskId(taskId) {
  return request({
    url: `/image/task/${taskId}/device-status`,
    method: "get",
  });
}

export function deleteTask(taskNo) {
  return request({
    url: `/image/task/delete?taskNo=${taskNo}`,
    method: "delete",
  });
}

export function list(data) {
  return request({
    url: "/image/task/list",
    method: "get",
    params: data,
  });
}

export function stop(taskNo) {
  return request({
    url: `/image/task/stop?tskNo=${taskNo}`,
    method: "put",
  });
}

export function start(taskId) {
  return request({
    url: `/image/task/${taskId}/start`,
    method: "put",
  });
}

export function saveSubTaskParams(data) {
  return request({
    url: "/image/task/simulate",
    method: "put",
    data,
  });
}

export function updateTask(data) {
  return request({
    url: "/image/task/update",
    method: "put",
    data,
  });
}

export function selectSubTask(taskId, deviceId) {
  return request({
    url: `/image/task/${taskId}/device/${deviceId}`,
    method: "get",
  });
}

export function getTask(taskId) {
  return request({
    url: `/image/task/${taskId}/detail`,
    method: "get",
  });
}

export function statistics(params) {
  return request({
    url: "/image/task/statistics",
    method: "get",
    params,
  });
}
