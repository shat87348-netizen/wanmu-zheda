const SEVERITY_COLOR_MAP = {
  0: { borderColor: "#24f627", fillColor: "rgba(36, 246, 39, 0)", labelBackground: "#24f627" },
  1: { borderColor: "#f5f127", fillColor: "rgba(245, 241, 39, 0)", labelBackground: "#f5f127" },
  2: { borderColor: "#f32525", fillColor: "rgba(243, 37, 37, 0)", labelBackground: "#f32525" },
  3: { borderColor: "#ffffff", fillColor: "rgba(255, 255, 255, 0)", labelBackground: "#ffffff" },
  4: { borderColor: "#ffffff", fillColor: "rgba(255, 255, 255, 0)", labelBackground: "#ffffff" },
};

export function getSeverityColor(label) {
  const match = typeof label === "string" && label.match(/_(\d+)$/);
  return match ? SEVERITY_COLOR_MAP[Number(match[1])] : null;
}

export function appendConfidence(label, confidence) {
  if (typeof confidence !== "number") return label;
  return `${label} ${confidence.toFixed(2)}`;
}

export function withSeverityColors(polygons) {
  if (!Array.isArray(polygons)) return polygons;
  return polygons.map(polygon => ({
    ...polygon,
    ...getSeverityColor(polygon.label),
    label: appendConfidence(polygon.label, polygon.confidence),
  }));
}
