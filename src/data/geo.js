// Maps ISO country codes (from the IP lookup) to the slugs in data/countries.js
export const COUNTRY_CODE_TO_SLUG = {
  US: "usa", CA: "canada", ZA: "south-africa", NG: "nigeria", KE: "kenya",
  IN: "india", GH: "ghana", GB: "uk", AU: "australia",
};

// Fallback when the IP lookup fails: guess from the browser time zone.
export const TIMEZONE_TO_CODE = {
  "Asia/Kolkata": "IN", "Asia/Calcutta": "IN",
  "Africa/Lagos": "NG", "Africa/Nairobi": "KE", "Africa/Accra": "GH", "Africa/Johannesburg": "ZA",
  "Europe/London": "GB",
  "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US",
  "America/Los_Angeles": "US", "America/Phoenix": "US",
  "America/Toronto": "CA", "America/Vancouver": "CA", "America/Edmonton": "CA",
  "America/Winnipeg": "CA", "America/Halifax": "CA",
};
export const timezoneToCode = (tz = "") =>
  TIMEZONE_TO_CODE[tz] || (tz.startsWith("Australia/") ? "AU" : "");
