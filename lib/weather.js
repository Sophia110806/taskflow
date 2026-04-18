// lib/weather.js

/**
 * WMO Weather Interpretation Codes → human label + emoji
 * https://open-meteo.com/en/docs#weathervariables
 */
const WMO = {
  0:  { label: "Clear Sky",            emoji: "☀️"  },
  1:  { label: "Mostly Clear",         emoji: "🌤️"  },
  2:  { label: "Partly Cloudy",        emoji: "⛅"  },
  3:  { label: "Overcast",             emoji: "☁️"  },
  45: { label: "Foggy",                emoji: "🌫️"  },
  48: { label: "Depositing Rime Fog",  emoji: "🌫️"  },
  51: { label: "Light Drizzle",        emoji: "🌦️"  },
  53: { label: "Drizzle",              emoji: "🌦️"  },
  55: { label: "Heavy Drizzle",        emoji: "🌧️"  },
  61: { label: "Light Rain",           emoji: "🌧️"  },
  63: { label: "Rain",                 emoji: "🌧️"  },
  65: { label: "Heavy Rain",           emoji: "🌧️"  },
  71: { label: "Light Snow",           emoji: "🌨️"  },
  73: { label: "Snow",                 emoji: "❄️"  },
  75: { label: "Heavy Snow",           emoji: "❄️"  },
  77: { label: "Snow Grains",          emoji: "🌨️"  },
  80: { label: "Light Showers",        emoji: "🌦️"  },
  81: { label: "Showers",              emoji: "🌧️"  },
  82: { label: "Violent Showers",      emoji: "⛈️"  },
  85: { label: "Snow Showers",         emoji: "🌨️"  },
  86: { label: "Heavy Snow Showers",   emoji: "🌨️"  },
  95: { label: "Thunderstorm",         emoji: "⛈️"  },
  96: { label: "Thunderstorm + Hail",  emoji: "⛈️"  },
  99: { label: "Thunderstorm + Hail",  emoji: "⛈️"  },
};

export function describeWeatherCode(code) {
  return WMO[code] ?? { label: "Unknown", emoji: "🌡️" };
}

/**
 * Geocode a city name → { name, country, latitude, longitude }
 * Uses the free Open-Meteo geocoding API (no key required).
 */
export async function geocodeCity(city) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", city);
  url.searchParams.set("count", "1");
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error("Geocoding service unavailable.");

  const data = await res.json();
  if (!data.results?.length) throw new Error(`No results found for "${city}".`);

  const { name, country, latitude, longitude } = data.results[0];
  return { name, country, latitude, longitude };
}

/**
 * Fetch current weather for lat/lng.
 * Returns { temperature, windspeed, weathercode, unit }
 */
export async function fetchCurrentWeather(latitude, longitude) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", latitude);
  url.searchParams.set("longitude", longitude);
  url.searchParams.set("current_weather", "true");
  url.searchParams.set("wind_speed_unit", "kmh");
  // Celsius is Open-Meteo default; explicit for clarity
  url.searchParams.set("temperature_unit", "celsius");

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error("Weather service unavailable.");

  const data = await res.json();
  const cw = data.current_weather;
  return {
    temperature: cw.temperature,
    windspeed:   cw.windspeed,
    weathercode: cw.weathercode,
    unit: "°C",
  };
}
