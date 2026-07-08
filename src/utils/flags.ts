/**
 * Helper to get country flag emoji or network icon based on country name.
 */
export function getCountryFlag(country?: string): string {
  if (!country) return "";
  switch (country.trim().toLowerCase()) {
    case "russia":
      return "🇷🇺";
    case "china":
      return "🇨🇳";
    case "united states":
    case "usa":
    case "us":
      return "🇺🇸";
    case "netherlands":
      return "🇳🇱";
    case "north korea":
      return "🇰🇵";
    case "iran":
      return "🇮🇷";
    case "local network":
      return "💻";
    default:
      return "🌐";
  }
}
