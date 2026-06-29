export const BLAST_DETECTION = "blast_detection";
export const IMAGE_REGISTRATION = "image_registration";
export const DAMAGE_EXTRACTION = "damage_extraction";
export const DAMAGE_EVALUATION = "damage_evaluation";

export const flowNodes = [
  { name: BLAST_DETECTION, score: 1, desc: "ZD检测" },
  { name: IMAGE_REGISTRATION, score: 2, desc: "图像匹配" },
  { name: DAMAGE_EXTRACTION, score: 4, desc: "HS信息提取" },
  { name: DAMAGE_EVALUATION, score: 8, desc: "综合HS估计" },
];

/**
 * 流程中所有节点的名称数组，按原始顺序排列
 * @type {string[]}
 */
export const nodeKeys = flowNodes.map(node => node.desc);

export const pipelineMap = new Map(flowNodes.map(node => [node.name, node.desc]));

/**
 * 节点名称到分值的映射对象（也可视作 Map）
 * 例如: scoreMap["blast_detection"] 返回 1
 * @type {Object.<string, number>}
 */
export const scoreMap = flowNodes.reduce((map, node) => {
  map[node.name] = node.score;
  return map;
}, {});

const pipelineCombine = [
  [BLAST_DETECTION],
  [BLAST_DETECTION, IMAGE_REGISTRATION],
  [BLAST_DETECTION, IMAGE_REGISTRATION, DAMAGE_EXTRACTION],
  [BLAST_DETECTION, IMAGE_REGISTRATION, DAMAGE_EXTRACTION, DAMAGE_EVALUATION],
  [IMAGE_REGISTRATION],
  [IMAGE_REGISTRATION, DAMAGE_EXTRACTION],
  [IMAGE_REGISTRATION, DAMAGE_EXTRACTION, DAMAGE_EVALUATION],
  [DAMAGE_EXTRACTION],
  [DAMAGE_EXTRACTION, DAMAGE_EVALUATION],
  [DAMAGE_EVALUATION],
];

export const pipeline = pipelineCombine.map(f => f.map(nodeName => scoreMap[nodeName]).reduce((a, b) => a + b, 0));

// export const pipeline = [
//   1, // ["blast_detection"]
//   3, // ["blast_detection", "image_registration"]
//   7, // ["blast_detection", "image_registration", "damage_extraction"]
//   15, // ["blast_detection", "image_registration", "damage_extraction", "damage_evaluation"]
//   2, // ["image_registration"]
//   6, // ["image_registration", "damage_extraction"]
//   14, // ["image_registration", "damage_extraction", "damage_evaluation"]
//   4, //  ["damage_extraction"]
//   12, // ["damage_extraction", "damage_evaluation"]
//   8, //["damage_evaluation"]
// ];

export const imageRoutePages = new Map([
  [BLAST_DETECTION, "/image/analysis/firepoint"],
  [IMAGE_REGISTRATION, "/image/analysis/imgmatching"],
  [DAMAGE_EXTRACTION, "/image/analysis/extrinfo"],
  [DAMAGE_EVALUATION, "/image/analysis/comparedamage"],
]);
