// @ts-check
/**
 * Global Warming Tracker settings: data sources, the Paris limits and countries.
 * Change things here first; the code reads everything from this object.
 *
 * Data is fetched live in the browser from Our World in Data's grapher API (`Access-Control-Allow-Origin: *`):
 * Copernicus Climate Change Service (ERA5) surface air temperature, as differences ("anomalies") from the 1991-2020
 * average: monthly for the world, yearly for countries.
 *
 * To add a country, add { code, flag } to `countries` (ISO 3166-1 alpha-3 code), then add it to llms.txt.
 */

/**
 * @typedef {{ code: string, flag: string, name?: string }} Country
 * @typedef {{ apiBase: string, monthly: { chart: string, column: string }, annual: { chart: string, column: string },
 *   source: string, sourceUrl: string, offset: number, offsetSource: string, offsetUrl: string, limits: [number, number],
 *   trendYears: number, world: string, countries: Country[], story: Story }} Config
 * @typedef {{ today: number, iceAge: [number, number], hotDays: { at15: number, at20: number }, land: { year: number, sea: number, world: number, land: number },
 *   warnings: { from: [number, number], to: [number, number] }, cause: { seen: number, people: number, nature: number },
 *   policies: { then: number, now: number } }} Story
 */

/** @type {Config} */
export default {
  apiBase: "https://ourworldindata.org/grapher/",
  monthly: { chart: "monthly-temperature-anomalies", column: "temperature_anomaly" },
  annual: { chart: "annual-temperature-anomalies", column: "temperature_anomaly" },
  source: "Copernicus Climate Change Service (ERA5)",
  sourceUrl: "https://ourworldindata.org/grapher/monthly-temperature-anomalies",
  // Copernicus: the 1991-2020 average was 0.88°C warmer than 1850-1900 ("pre-industrial"); its standard offset for
  // annual and 12-month averages. Single months use offsets of 0.80 to 0.96°C, so the page only shows 12-month and
  // yearly averages against pre-industrial times.
  offset: 0.88,
  offsetSource: "Copernicus, Climate Bulletin: about the data and analysis",
  offsetUrl: "https://climate.copernicus.eu/climate-bulletin-about-data-and-analysis",
  limits: [1.5, 2],     // the Paris Agreement's limits, °C above pre-industrial times
  trendYears: 30,       // long-term warming = the straight-line trend through the last 30 complete years
  world: "OWID_WRL",
  // The story's typed-in figures. Each has a from.* text in js/i18n/*.js and a link in js/sources.js: change them together.
  story: {
    // IPCC 2021, chapter 2: "GMST is estimated to have been 5°C-7°C lower during the LGM (around 23-19 ka) compared with 1850-1900"
    iceAge: [-5, -7],
    today: 1.5,   // about: the last 12 months are a little above it, the long-term level a little below
    // IPCC 2021, figure SPM.6, a hot day over land that came once in 10 years in 1850-1900: 4.1 times (2.8-4.7) at 1.5°C, 5.6 (3.8-6.0) at 2°C
    hotDays: { at15: 4.1, at20: 5.6 },
    // Berkeley Earth, Global Temperature Report for 2025 (every January), °C above 1850-1900
    land: { year: 2025, sea: 1.03, world: 1.44, land: 2.03 },
    // WMO, 11 November 2026: 136 countries with early warnings, "a 143 per cent increase since reporting began in 2015" (56)
    warnings: { from: [2015, 56], to: [2026, 136] },
    // Indicators of Global Climate Change 2025 (every June): observed 1.26 [1.13 to 1.36], human-induced 1.24 [1.0 to 1.5],
    // Sun and volcanoes 0.04 [-0.1 to 0.2], °C, 2016-2025 against 1850-1900
    cause: { seen: 1.26, people: 1.24, nature: 0.04 },
    // Climate Action Tracker, warming by 2100 under current policies: "around 3.6°C" in 2015, 2.7°C on 12 November 2026
    policies: { then: 3.6, now: 2.7 }
  },
  countries: [
    { code: "USA", flag: "🇺🇸" },
    { code: "CHN", flag: "🇨🇳" },
    { code: "IND", flag: "🇮🇳" },
    { code: "BRA", flag: "🇧🇷" },
    { code: "NGA", flag: "🇳🇬" },
    { code: "RUS", flag: "🇷🇺" },
    { code: "JPN", flag: "🇯🇵" },
    { code: "DEU", flag: "🇩🇪" },
    { code: "GBR", flag: "🇬🇧" },
    { code: "FRA", flag: "🇫🇷" },
    { code: "ITA", flag: "🇮🇹" },
    { code: "ESP", flag: "🇪🇸" },
    { code: "SAU", flag: "🇸🇦" },
    { code: "EGY", flag: "🇪🇬" },
    { code: "MAR", flag: "🇲🇦" },
    { code: "TUR", flag: "🇹🇷" },
    { code: "IRN", flag: "🇮🇷" },
    { code: "PAK", flag: "🇵🇰" },
    { code: "BGD", flag: "🇧🇩" },
    { code: "IDN", flag: "🇮🇩" },
    { code: "MEX", flag: "🇲🇽" },
    { code: "CAN", flag: "🇨🇦" },
    { code: "AUS", flag: "🇦🇺" },
    { code: "ZAF", flag: "🇿🇦" },
    { code: "ARG", flag: "🇦🇷" },
    { code: "KEN", flag: "🇰🇪" }
  ]
};
