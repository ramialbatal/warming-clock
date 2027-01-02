// @ts-check
/**
 * "Where do these numbers come from?" (data-story-kit wireSources): every claim on the page, with links to the original
 * sources. The words are the from.<key>.t / from.<key>.x keys in js/i18n/*.js (every language). Check the links and the
 * figures in those words when a source brings out a new edition.
 */
const SPM = { name: "IPCC, 2021, summary (PDF)", url: "https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_SPM.pdf" };
const INDICATORS = { name: "Indicators of Global Climate Change 2025 (June 2026)", url: "https://essd.copernicus.org/articles/18/3889/2026/" };
const MODEL = { name: "Our calculation (GitHub)", url: "https://github.com/ramialbatal/global-warming-tracker/blob/main/js/model.js" };

/** @type {import("data-story-kit").SourceNote[]} */
export default [
  { key: "now", links: [{ name: "Copernicus, November 2026", url: "https://climate.copernicus.eu/surface-air-temperature-november-2026" },
    { name: "Copernicus, how it compares with 1850 to 1900", url: "https://climate.copernicus.eu/climate-bulletin-about-data-and-analysis" }, MODEL] },
  { key: "limit", links: [{ name: "Paris Agreement, Article 2 (PDF)", url: "https://unfccc.int/sites/default/files/english_paris_agreement.pdf" }, INDICATORS, MODEL] },
  { key: "small", links: [{ name: "IPCC, 2021, chapter 2 (PDF)", url: "https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_Chapter02.pdf" }, SPM] },
  { key: "hot", links: [{ ...SPM, name: "IPCC, 2021, summary, figure SPM.6 (PDF)" }] },
  { key: "land", links: [{ name: "Berkeley Earth, 2025 report", url: "https://berkeleyearth.org/global-temperature-report-for-2025/" },
    { name: "Arctic: Rantanen and others, 2022", url: "https://www.nature.com/articles/s43247-022-00498-3" },
    { name: "Arctic: NOAA Report Card 2025", url: "https://arctic.noaa.gov/report-card/report-card-2025/surface-air-temperature-2025/" }] },
  { key: "lives", links: [{ name: "Lancet Countdown, October 2026", url: "https://www.eurekalert.org/news-releases/1148895" },
    { name: "Heat and cold: Zhao and others, 2021", url: "https://doi.org/10.1016/S2542-5196(21)00081-4" }] },
  { key: "save", links: [{ name: "World Meteorological Organization, November 2026", url: "https://wmo.int/media/press-release/early-warning-protection-expands-worldwide" },
    { name: "Heat plans in Europe, study", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12724396/" }] },
  { key: "us", links: [INDICATORS, { name: "NASA, is it the Sun?", url: "https://science.nasa.gov/climate-change/faq/is-the-sun-causing-global-warming/" }, SPM] },
  { key: "action", links: [{ name: "Climate Action Tracker, 2026", url: "https://climateactiontracker.org/publications/warming-projections-global-update-2026/" },
    { name: "Climate Action Tracker, 2015 and 2025", url: "https://climateactiontracker.org/publications/warming-projections-global-update-2025/" },
    { name: "UN report 2026 (Carbon Brief)", url: "https://www.carbonbrief.org/unep-opportunity-has-been-lost-to-meet-1-5c-warming-limit-without-overshoot" }] },
  { key: "stop", links: [{ name: "IPCC, 2021, chapter 4 (PDF)", url: "https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_Chapter04.pdf" }, { ...SPM, name: "IPCC, 2021, summary, D.1 (PDF)" }] }
];
