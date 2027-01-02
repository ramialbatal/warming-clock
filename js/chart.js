// @ts-check
/**
 * The picture in the answer: warming since 1940, with a line for every half degree, so the eye can read how hot it is.
 * It uses data-story-kit's answer-chart styles; the degree lines are this page's own (css/theme.css).
 */
import { escapeHtml } from "data-story-kit";

/**
 * @param {[number, number][]} points  [year, °C above pre-industrial], in order; the last one gets the dot
 * @param {number} limit               the line that stands out (1.5)
 * @param {(c: number) => string} label  how to write a temperature
 * @param {string} now                 the words under the dot
 */
export function degreeChart(points, limit, label, now) {
  const first = points[0][0], last = points[points.length - 1], top = Math.max(limit, ...points.map((p) => p[1])) + 0.15;
  const X = (/** @type {number} */ y) => (((y - first) / (last[0] - first)) * 100).toFixed(2), Y = (/** @type {number} */ c) => (100 - (c / top) * 100).toFixed(2);
  const lines = Array.from({ length: Math.floor(top / 0.5) + 1 }, (_, i) => i * 0.5);
  return `<div class="answer-chart degrees" aria-hidden="true"><div class="ac-plot">${
    lines.map((c) => `<span class="deg-line${c === limit ? " limit" : ""}" style="top: ${Y(c)}%"><em>${escapeHtml(label(c))}</em></span>`).join("")
  }<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline class="ac-real" pathLength="1" points="${points.map((p) => `${X(p[0])},${Y(p[1])}`).join(" ")}"></polyline></svg><b style="left: 100%; top: ${Y(last[1])}%;"></b></div><div class="ac-key"><span>${first}</span><span>${escapeHtml(now)}</span></div></div>`;
}
