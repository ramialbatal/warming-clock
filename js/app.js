// @ts-check
/**
 * Global Warming Tracker: loads the data, renders the page and runs the story.
 * Calculations live in model.js (pure, tested); settings in config.js; the picture behind the header in scene.js,
 * the story's pictures in story.js.
 *
 * Sections: Data · Page (render) · Story · Boot.
 */
import * as C from "data-story-kit";
import CFG from "./config.js";
import actions from "./actions.js";
import sources from "./sources.js";
import { monthlySeries, last12, annualMeans, warmingTrend, crossingYear, hottestYears, countryEntry } from "./model.js";
import { headline, limitStatus, hottestStatus, countryBadge, deg, limitText, guessComment } from "./messages.js";
import { warmingScene } from "./scene.js";
import { degreeChart } from "./chart.js";
import { storyPicture } from "./story.js";

const { YEAR, fmt, setText, escapeHtml, t } = C;
/** @param {string} id */
const $ = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

// ---- Data ------------------------------------------------------------------------
/** An Our World in Data chart as CSV, for the given places (tab=chart gives every year, not just the latest). */
const csvUrl = (/** @type {string} */ chart, /** @type {string[]} */ codes) =>
  `${CFG.apiBase}${chart}.csv?v=1&csvType=filtered&useColumnShortNames=true&tab=chart&country=~${codes.join("~")}`;   // "~" must not be encoded

const loadData = C.once(async () => {
  const codes = [CFG.world, ...CFG.countries.map((c) => c.code)];
  const [monthly, annual] = await Promise.all([
    C.fetchCsv(csvUrl(CFG.monthly.chart, [CFG.world])),
    C.fetchCsv(csvUrl(CFG.annual.chart, codes)),
  ]);
  const months = monthlySeries(monthly, CFG.world);
  if (months.length < 24 * 12) throw new Error("World temperatures missing from response");
  const data = {
    months,
    countries: C.seriesByCode(annual, { code: "code", year: "year", value: CFG.annual.column, wanted: codes }),
    names: C.namesByCode(annual, { code: "code", name: "entity", wanted: codes }),
  };
  const missing = CFG.countries.filter((c) => !data.countries[c.code]).map((c) => c.code);
  if (missing.length) console.warn("No temperature data for:", missing.join(", "));
  return { data, fetchedAt: new Date() };
});

/** "October 2026" in the visitor's language. @param {{ y: number, m: number }} x */
const monthName = (x) => new Date(Date.UTC(x.y, x.m - 1, 15)).toLocaleDateString(C.locale(), { month: "long", year: "numeric", timeZone: "UTC" });

// ---- Page ------------------------------------------------------------------------------
/** @param {Awaited<ReturnType<typeof loadData>>["data"]} data */
function render(data) {
  const [safe, upper] = CFG.limits;
  const recent = /** @type {NonNullable<ReturnType<typeof last12>>} */ (last12(data.months, CFG.offset));
  const annual = annualMeans(data.months, CFG.offset);
  const trend = warmingTrend(annual, CFG.trendYears);
  const now = C.tYears();
  const level = trend.at(now);
  const cross15 = crossingYear(trend, safe), cross20 = crossingYear(trend, upper);

  // The answer and the thermometer
  // Every full year, then the last 12 months, so the line ends at the number on the page
  const years = Object.keys(annual).map(Number).sort((a, b) => a - b);
  const points = years.map((y) => /** @type {[number, number]} */ ([y, annual[y]]));
  if (recent.to.m < 12) points.push([recent.to.y - 1 + recent.to.m / 12, recent.value]);
  C.showAnswer(headline(level, recent.value, cross15, safe, now), degreeChart(points, safe, (c) => limitText(c, c % 1 ? 1 : 0), monthName(recent.to)));
  C.fill("latest", monthName(recent.to));
  setText($("world-temp"), C.digits(deg(recent.value)), true);
  $("world-span").textContent = t("a.recent", { from: monthName(recent.from), to: monthName(recent.to) });
  const scale = (/** @type {number} */ c) => Math.min(Math.max(c / 2.5, 0), 1) * 100;   // the bar runs from 0 to 2.5°C
  $("thermo-fill").style.width = scale(recent.value) + "%";
  $("mark-15").style.insetInlineStart = scale(safe) + "%";
  $("mark-20").style.insetInlineStart = scale(upper) + "%";
  /** @type {HTMLElement} */ ($("mark-15").querySelector("b")).textContent = limitText(safe);
  /** @type {HTMLElement} */ ($("mark-20").querySelector("b")).textContent = limitText(upper, 0);
  $("d-recent").textContent = deg(recent.value);
  $("d-prev").textContent = recent.prev == null ? t("a.na") : deg(recent.prev);
  $("d-level").textContent = deg(level);
  $("d-rate").textContent = deg(trend.slope * 10);

  // Where we stand
  const hot = hottestYears(annual);
  $("status-cards").innerHTML = [
    C.statusCard({ label: t("a.card.safe", { limit: limitText(safe) }), msg: limitStatus(level, safe, cross15, now), pct: (level / safe) * 100, barLabel: C.pct((level / safe) * 100, 0) }),
    C.statusCard({ label: t("a.card.upper", { limit: limitText(upper, 0) }), msg: limitStatus(level, upper, cross20, now), pct: (level / upper) * 100, barLabel: C.pct((level / upper) * 100, 0) }),
    C.statusCard({ label: t("a.card.hot"), msg: hottestStatus(hot) }),
  ].join("");
  document.querySelectorAll("[data-offset-source]").forEach((el) => { el.textContent = CFG.offsetSource; if (el instanceof HTMLAnchorElement) el.href = CFG.offsetUrl; });

  // Countries: the latest complete year against each country's own 1991-2020 normal
  const grid = $("grid");
  grid.innerHTML = "";
  const cards = CFG.countries.flatMap((c) => {
    const s = data.countries[c.code], e = s ? countryEntry(s, YEAR) : null;
    if (!e) return [];
    const name = C.regionName(C.flagRegion(c.flag), c.name || data.names[c.code] || c.code);
    const badge = countryBadge(e.value);
    const shownYears = e.years.filter((y) => y >= 1960);
    const el = document.createElement("article");
    el.className = "card";
    el.innerHTML = `
      <header>
        <span class="flag" aria-hidden="true">${c.flag}</span>
        <h3>${escapeHtml(name)}</h3>
        ${C.badge(badge.tone, badge.label)}
      </header>
      <div class="ytd"><span class="num">${escapeHtml(deg(e.value, 1))}</span> <small>${t("a.vsNormal", { year: e.lastYear })}</small></div>
      <details class="more-info">
        <summary>${t("a.more")}</summary>
        ${C.sparkline(shownYears, shownYears.map((y) => e.series[y]), { caption: `${shownYears[0]}-${String(e.lastYear).slice(2)}`, good: "down",
          label: t("a.spark", { name, first: shownYears[0], last: e.lastYear }) })}
        <dl>
          <div><dt>${t("a.hottest")}</dt><dd>${e.hottest} (${escapeHtml(deg(e.series[e.hottest], 1))})</dd></div>
          ${e.prev == null ? "" : `<div><dt>${t("a.prevYear", { year: e.lastYear - 1 })}</dt><dd>${escapeHtml(deg(e.prev, 1))}</dd></div>`}
          <div class="wide"><dt>${t("a.normal")}</dt><dd></dd></div>
        </dl>
      </details>`;
    grid.appendChild(el);
    return [{ e: { ...e, name, rest: false }, el }];
  });
  const sortSel = /** @type {HTMLSelectElement} */ ($("sort"));
  /** @type {Record<string, (c: typeof cards[number]) => number | string>} */
  const keys = { hot: (c) => c.e.value, name: (c) => c.e.name };
  const sortCards = () => C.sortInto(grid, cards, keys[sortSel.value]);
  sortSel.onchange = sortCards;
  sortCards();
  C.wireShowAll(grid, $("show-all"), cards.length);
}

// ---- Story -------------------------------------------------------------------------------
const startStory = C.once(async () => {
  const box = $("story"), S = CFG.story, { data } = await loadData();
  const annual = annualMeans(data.months, CFG.offset);
  const picture = storyPicture(/** @type {HTMLElement} */ (box.querySelector(".story-picture")), { story: S, annual, level: warmingTrend(annual, CFG.trendYears).at(C.tYears()), deg });
  const guess = /** @type {HTMLInputElement} */ ($("guess")), real = Math.round(S.hotDays.at15);
  const showGuess = () => { $("guess-out").textContent = t("story.times", { n: guess.valueAsNumber }); picture.setGuess(guess.valueAsNumber); };
  guess.addEventListener("input", showGuess);
  showGuess();
  const check = () => {
    $("guess-real").textContent = t("story.about", { n: real });
    $("guess-comment").textContent = `${t("story.said", { n: guess.valueAsNumber })} ${guessComment(guess.valueAsNumber, real)}`;
    $("guess-ask").hidden = true;
    $("guess-answer").hidden = false;
    picture.reveal();
  };
  return C.startStory(box, picture.show, { onCheck: check, onEnd: deck.numbers });
});

// ---- Boot --------------------------------------------------------------------------------
async function show() {
  try {
    const { data, fetchedAt } = await loadData();
    render(data);
    $("fetched-at").textContent = fetchedAt.toLocaleString(C.locale());
    C.setState("ready");
    startStory().catch((err) => console.error("The story is unavailable:", err));   // the page works without it
  } catch (err) {
    console.error(err);
    C.setState("error", err instanceof Error ? err.message : String(err));
  }
}

// Language first (the inline script in index.html chose it), so everything below is drawn in it.
await C.startLanguage((code) => import(`./i18n/${code}.js`), document.querySelector("header.top .wrap"));
C.startStats();
C.wireEmbed(document.querySelector("footer.foot"));
C.wireActions(actions);
C.startScene(document.querySelector("canvas.scene"), warmingScene(), { groundAt: document.querySelector("header.top") });
C.wireHelp();
C.wireSources(sources);
const deck = C.startDeck(() => async () => (await startStory()).open(), $("countries-title"));
C.fill("year", YEAR);
show();
