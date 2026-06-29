/**
 * 型如(x、y、x、y)的坐标转换为多边形（4边形坐标）
 */
export function xyxyCoord2PolygonsPoints(x1, y1, x2, y2) {
  return [
    { x: x1, y: y1 }, // 左上
    { x: x2, y: y1 }, // 右上
    { x: x2, y: y2 }, // 右下
    { x: x1, y: y2 }, // 左下
  ];
}

export function annnotationToPolygonsPoint(anno) {
  // const { x_center_norm: x, y_center_norm: y, width_norm: w, height_norm: h } = anno;
  const { x1, y1, x2, y2 } = anno;
  return xyxyCoord2PolygonsPoints(x1, y1, x2, y2);
}
