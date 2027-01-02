// @ts-check
/**
 * Global Warming Tracker: the story's pictures, one per step, drawn in HTML and SVG. The words are in index.html, the
 * figures and their sources in config.js (`story`); data-story-kit's startStory says which step is being read.
 */
import { escapeHtml, t } from "data-story-kit";

/** @typedef {import("./config.js").Story} Story */
/** @typedef {{ story: Story, annual: Record<number, number>, level: number, deg: (c: number, d?: 0 | 1 | 2) => string }} StoryData */
/** @typedef {{ label: string, value: number, show: string, cls?: string }} Bar */

/** How full each of ten suns is for `n` hot days in ten years, to the nearest half sun. @param {number} n */
export const sunsFor = (n) => Array.from({ length: 10 }, (_, i) => Math.round(Math.min(1, Math.max(0, n - i)) * 2) / 2);

/** Where a temperature sits on the ice age scale, in % from the top. @param {number} c @param {number} top @param {number} bottom */
export const onScale = (c, top, bottom) => ((top - c) / (top - bottom)) * 100;

const RAYS = Array.from({ length: 8 }, (_, i) => `<path d="M12 1.5v3.4" transform="rotate(${i * 45} 12 12)"/>`).join("");
const sun = (/** @type {number} */ full) => `<span class="sun"><svg viewBox="0 0 24 24">${RAYS}<circle cx="12" cy="12" r="5"/></svg>${
  full ? `<svg class="lit" viewBox="0 0 24 24" style="clip-path: inset(0 ${100 - full * 100}% 0 0)">${RAYS}<circle cx="12" cy="12" r="5"/></svg>` : ""}</span>`;
const sunRow = (/** @type {string} */ label, /** @type {string} */ show, /** @type {number} */ n, cls = "") =>
  `<div class="sun-row ${cls}"><p><b>${escapeHtml(label)}</b><span>${escapeHtml(show)}</span></p><div class="suns">${sunsFor(n).map(sun).join("")}</div></div>`;

/** Bars from zero, all on one scale. @param {Bar[]} rows */
function bars(rows) {
  const max = Math.max(...rows.map((r) => r.value));
  return `<div class="h-bars">${rows.map((r) => `<div class="h-bar ${r.cls ?? ""}"><p><b>${escapeHtml(r.label)}</b><span>${escapeHtml(r.show)}</span></p><i style="width: ${((r.value / max) * 100).toFixed(1)}%"></i></div>`).join("")}</div>`;
}

const PERSON = '<svg viewBox="0 0 24 44"><circle cx="12" cy="7" r="6"/><path d="M9 15h6c4 0 6 2 6 6v10h-4v13h-4V33h-2v11H7V31H3V21c0-4 2-6 6-6z"/></svg>';

/** @param {HTMLElement} picture  .story-picture @param {StoryData} d */
export function storyPicture(picture, d) {
  const S = d.story, note = /** @type {HTMLElement} */ (picture.querySelector(".pic-caption")), html = /** @type {HTMLElement} */ (picture.querySelector(".pic-html"));
  let guess = 0, answered = false, step = "small";

  /** The world's years so far, then two ways it can go. Only the past is data: the words say the rest is a sketch. */
  function sketch() {
    const from = 1940, to = 2100, now = 2026, X = (/** @type {number} */ y) => ((y - from) / (to - from)) * 100, Y = (/** @type {number} */ c) => 100 - (c / 3.4) * 100;
    const past = Object.keys(d.annual).map(Number).filter((y) => y >= from).sort((a, b) => a - b).map((y) => `${X(y).toFixed(1)},${Y(d.annual[y]).toFixed(1)}`).join(" ");
    const a = [X(now), Y(d.level)], stop = Y(d.level + 0.25), end = Y(S.policies.now);
    return `<div class="sketch"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline class="past" points="${past} ${a.join(",")}"/>
      <path class="on" d="M${a} Q${X(2065)},${Y(d.level + 1.05)} 100,${end}"/><path class="stop" d="M${a} Q${X(2040)},${stop} ${X(2058)},${stop} L100,${stop}"/></svg>
      <span class="on" style="bottom: ${100 - end}%">${escapeHtml(t("story.stop.on"))}</span><span class="stop" style="top: ${stop}%">${escapeHtml(t("story.stop.zero"))}</span></div>`;
  }

  function draw() {
    let words = "";
    if (step === "small") {
      const at = (/** @type {number} */ c) => onScale(c, 3, -8).toFixed(1);
      html.innerHTML = `<div class="scale"><div class="tube"><i class="ice" style="top: ${at(S.iceAge[0])}%; bottom: ${(100 - Number(at(S.iceAge[1]))).toFixed(1)}%"></i><i class="warm" style="top: ${at(S.today)}%; bottom: ${(100 - Number(at(0))).toFixed(1)}%"></i></div>
        <p class="now" style="top: ${at(S.today)}%"><b>${escapeHtml(d.deg(S.today, 1))}</b> ${escapeHtml(t("story.small.now"))}</p>
        <p style="top: ${at(0)}%"><b>${escapeHtml(d.deg(0, 0))}</b> ${escapeHtml(t("story.small.before"))}</p>
        <p class="cold" style="top: ${at((S.iceAge[0] + S.iceAge[1]) / 2)}%"><b>${escapeHtml(t("story.small.ice.n"))}</b> ${escapeHtml(t("story.small.ice"))}</p></div>`;
    } else if (step === "hot") {
      words = t("story.pic.hot");
      const n = answered ? S.hotDays.at15 : guess;
      html.innerHTML = `<div class="sun-rows">${sunRow(t("story.hot.then"), t("story.times", { n: 1 }), 1)}${
        sunRow(t("story.hot.at15"), answered ? t("story.times", { n: Math.round(n) }) : t("story.hot.guess", { n: guess }), answered ? Math.round(n) : n)}${
        answered ? sunRow(t("story.hot.at20"), t("story.hot.n20"), S.hotDays.at20) : ""}</div>`;
    } else if (step === "land") {
      words = t("story.pic.land", { year: S.land.year });
      html.innerHTML = bars([{ label: t("story.land.sea"), value: S.land.sea, show: d.deg(S.land.sea, 1), cls: "sea" }, { label: t("story.land.world"), value: S.land.world, show: d.deg(S.land.world, 1), cls: "pale" },
        { label: t("story.land.land"), value: S.land.land, show: d.deg(S.land.land, 1) }]);
    } else if (step === "lives") {
      words = t("story.pic.lives");
      html.innerHTML = `<div class="three">${PERSON}${PERSON}${PERSON.replace("<svg", '<svg class="other"')}</div>`;
    } else if (step === "save") {
      words = t("story.pic.save");
      html.innerHTML = bars([{ label: String(S.warnings.from[0]), value: S.warnings.from[1], show: t("story.countries", { n: S.warnings.from[1] }), cls: "good pale" },
        { label: String(S.warnings.to[0]), value: S.warnings.to[1], show: t("story.countries", { n: S.warnings.to[1] }), cls: "good" }]);
    } else if (step === "us") {
      words = t("story.pic.us");
      html.innerHTML = bars([{ label: t("story.us.seen"), value: S.cause.seen, show: d.deg(S.cause.seen), cls: "pale" }, { label: t("story.us.people"), value: S.cause.people, show: d.deg(S.cause.people) },
        { label: t("story.us.nature"), value: S.cause.nature, show: d.deg(S.cause.nature), cls: "sea" }]);
    } else if (step === "action") {
      words = t("story.pic.action");
      html.innerHTML = bars([{ label: t("story.action.then"), value: S.policies.then, show: d.deg(S.policies.then, 1), cls: "pale" }, { label: t("story.action.now"), value: S.policies.now, show: d.deg(S.policies.now, 1) },
        { label: t("story.action.goal"), value: 1.5, show: d.deg(1.5, 1), cls: "good" }]);
    } else {
      words = t("story.pic.stop");
      html.innerHTML = sketch();
    }
    note.textContent = words;
    note.hidden = !words;
  }

  draw();
  return {
    /** @param {string} name */
    show(name) { step = name; draw(); },
    /** @param {number} n  times in ten years */
    setGuess(n) { guess = n; if (step === "hot") draw(); },
    reveal() { answered = true; draw(); }
  };
}
