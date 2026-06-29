import request from "@/utils/request";

// 炸点分析
export function firePoint(taskNo) {
  return request({
    url: `/image/fire-point/${taskNo}`,
    method: "get",
  });
}
// 图像匹配
export function registration(taskNo) {
  return request({
    url: `/image/registration/${taskNo}`,
    method: "get",
  });
}

// 目标毁伤信息提取
export function hsInfoExtraOutline(taskNo) {
  return request({
    url: `/image/info-extra/${taskNo}`,
    method: "get",
  });
}

// 目标毁伤信息提取
export function targetHsInfoExtraByAnnonId(taskNo, annoId) {
  return request({
    url: `/image/info-extra/${taskNo}/anno/${annoId}`,
    method: "get",
  });
}

// 目标毁伤信息提取
export function targetHsInfoExtraByTargetId(taskNo, targetId) {
  return request({
    url: `/image/info-extra/${taskNo}/target/${targetId}`,
    method: "get",
  });
}

// 目标部件清单
export function targetParts(targetId) {
  return request({
    url: `/image/target/${targetId}/part-index`,
    method: "get",
  });
}

// 综合HS信息评估
export function damageEvaluation(taskNo, targetId) {
  return request({
    url: `/image/target-damage/${taskNo}/${targetId}`,
    method: "get",
  });
}

// 综合HS信息评估
export function quickMetrics(taskNo, targetId) {
  return request({
    url: `/image/target-damage/quick-metrics/${taskNo}/${targetId}`,
    method: "get",
  });
}

export function updateDamageTreeNode(data) {
  return request({
    url: "/image/target-damage/tree-node",
    method: "put",
    data,
  });
}

//任务场景总览
export function sceneOverview(taskNo) {
  return request({
    url: `/image/scene-overview/${taskNo}`,
    method: "get",
  });
}

// 更新目标部件清单
export function updatePartIndex(data) {
  return request({
    url: `/image/target/part/index`,
    method: "put",
    data,
  });
}

// 更新目标标记信息
export function updateAnnotation(data) {
  return request({
    url: `/image/annotation/${data.id}`,
    method: "put",
    data,
  });
}

// 删除目标标记信息
export function deleteAnnotation(annoId) {
  return request({
    url: `/image/annotation/${annoId}`,
    method: "delete",
  });
}

export function updatePart(data) {
  return request({
    url: "/image/target/part",
    method: "put",
    data,
  });
}
