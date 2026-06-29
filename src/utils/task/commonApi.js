import { annnotationToPolygonsPoint } from "@/utils/CooordinateKit";
import { targetHsInfoExtraByAnnonId, targetHsInfoExtraByTargetId } from "@/api/analysis";

export function fetchTargetHsInfoExtraByTarget(taskNo, annoId) {
  return new Promise((resolve, reject) => {
    targetHsInfoExtraByTargetId(taskNo, annoId)
      .then(res => {
        if (res.code === 0) {
          resolve(convert(res.data));
        }
        reject(res.msg);
      })
      .catch(error => {
        reject(error);
      });
  });
}

export function fetchTargetHsInfoExtraByAnnoId(taskNo, annoId) {
  return new Promise((resolve, reject) => {
    targetHsInfoExtraByAnnonId(taskNo, annoId)
      .then(res => {
        if (res.code === 0) {
          resolve(convert(res.data));
        }
        reject(res.msg);
      })
      .catch(error => {
        reject(error);
      });
  });
}

function convert(data) {
  const convert0 = (vo, index) => {
    const { annotations, src, id } = vo;
    const polygons = annotations.map(anno => {
      const { id, label, confidence, class: clazz } = anno;
      return {
        id,
        label,
        confidence,
        points: annnotationToPolygonsPoint(anno),
        fillColor: getColorForClass(clazz), // 覆盖全局填充色
        showLabel: true, // 显示标签
        borderColor: getColorForClass(clazz), // 覆盖全局边框色
        labelBackground: getColorForClass(clazz),
        // labelColor: getLabelBackgroundColor(getColorForClass(clazz)),
        highlightFillColor: "rgba(0,255,0,0.06)",
        clazz,
      };
    });
    return {
      src,
      label: index === "pre" ? "打击前部件识别" : "打击后部件识别",
      show: true,
      polygons,
      id,
    };
  };
  const { preTarget, postTarget, preSpiltInfo, preDamageInfo, postSpiltInfo, postDamageInfo } = data;
  const hsTopsImages = [
    convert0(preTarget, "pre"),
    {
      label: "打击前部件分割",
      src: preSpiltInfo.secondImagePath,
      show: true,
    },
    {
      label: "打击前部件HS分割",
      src: preDamageInfo.secondImagePath,
      show: true,
    },
  ];
  const bottomImages = [
    convert0(postTarget, "post"),
    {
      label: "打击后部件分割",
      src: postSpiltInfo.secondImagePath,
      show: true,
    },
    {
      label: "打击后部件HS分割",
      src: postDamageInfo.secondImagePath,
      show: true,
    },
  ];

  return {
    hsTopsImages,
    bottomImages,
  };
}

/**
 * 根据类别名称返回半透明填充色（用于画布标记框）
 * - 相同 clazz 返回相同颜色
 * - 颜色为浅色、半透明，确保透视背景图像
 * - 支持任意数量的类别，色相基于哈希值均匀分布
 *
 * @param {string|number} clazz - 类别标识（字符串或数字）
 * @returns {string} HSLA 颜色字符串，例如 "hsla(120, 65%, 75%, 0.35)"
 */
export function getColorForClass(clazz) {
  // 缓存，避免重复计算哈希
  if (!getColorForClass.cache) {
    getColorForClass.cache = new Map();
  }
  const cache = getColorForClass.cache;
  if (cache.has(clazz)) {
    return cache.get(clazz);
  }

  // 将输入统一转为字符串进行哈希（1 和 "1" 会得到相同颜色，根据需求可调整）
  const str = String(clazz);
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    // 经典哈希算法：hash * 31 + charCode
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0; // 转为 32 位整数
  }
  // 取绝对值后映射到色相环 0~360
  const hue = Math.abs(hash % 360);

  // 颜色参数：较低饱和度(65%)、较高亮度(75%)、透明度0.35 -> 浅色半透明，透视性好
  // 若需要更浅可调整亮度至80%，透明度至0.3
  const color = `hsla(${hue}, 65%, 75%, 0.35)`;
  cache.set(clazz, color);
  return color;
}

/**
 * 从原始浅色（同色相）派生出用于标签背景的加重颜色
 * @param {number} hue - 色相角度 0~360
 * @param {object} [options] - 可选参数
 * @param {number} [options.saturation=85] - 饱和度（%），默认 85
 * @param {number} [options.lightness=40] - 明度（%），默认 40
 * @param {number} [options.alpha=1] - 透明度，默认 1（完全不透明）
 * @returns {string} HSLA 颜色字符串
 */
export function getLabelBackgroundColor(hue, options = {}) {
  const { saturation = 55, lightness = 60, alpha = 0.35 } = options;
  return `hsla(${hue}, ${saturation}%, ${lightness}%, ${alpha})`;
}
