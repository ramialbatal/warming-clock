// @ts-check
/**
 * "What can I do?": three actions behind a button under the answer (data-story-kit wireActions). One for everyday life,
 * one close to home, one to ask of leaders. Each has a source; its words are the act.<key>.t / act.<key>.x keys in
 * js/i18n/*.js (every language). Keep claims to what the source says.
 */
/** @type {import("data-story-kit").Action[]} */
export default [
  { icon: "🌡️", key: "tenth", source: "IPCC, 2021, figure SPM.6", url: "https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_SPM.pdf" },
  { icon: "🧓", key: "heat", source: "Lancet Countdown, 2026", url: "https://www.eurekalert.org/news-releases/1148895" },
  { icon: "🗳️", key: "leaders", source: "UN Emissions Gap Report 2026 (Carbon Brief)", url: "https://www.carbonbrief.org/unep-opportunity-has-been-lost-to-meet-1-5c-warming-limit-without-overshoot" },
];
