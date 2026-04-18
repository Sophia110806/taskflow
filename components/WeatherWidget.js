"use client";
// components/WeatherWidget.js  — (US-5) City weather lookup
import { useState } from "react";
import { geocodeCity, fetchCurrentWeather, describeWeatherCode } from "@/lib/weather";

export default function WeatherWidget() {
  const [cityInput, setCityInput]  = useState("");
  const [weather, setWeather]      = useState(null);   // result state
  const [loading, setLoading]      = useState(false);
  const [error, setError]          = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  async function handleSearch(e) {
    e.preventDefault();
    const city = cityInput.trim();
    if (!city) return;

    setLoading(true);
    setError(null);
    setWeather(null);

    try {
      // Step 1: Geocode city → lat/lng (US-5)
      const { name, country, latitude, longitude } = await geocodeCity(city);

      // Step 2: Fetch current conditions
      const { temperature, windspeed, weathercode, unit } =
        await fetchCurrentWeather(latitude, longitude);

      const { label, emoji } = describeWeatherCode(weathercode);

      setWeather({ name, country, temperature, windspeed, unit, label, emoji });
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message ?? "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <aside
      className="bg-white/60 backdrop-blur-sm rounded-2xl border border-cream-200
                 shadow-card p-6"
      aria-label="Weather widget"
    >
      <h3 className="font-display text-lg font-semibold text-ink mb-4">
        Weather
      </h3>

      {/* City search form (US-5) */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-4" noValidate>
        <input
          type="text"
          value={cityInput}
          onChange={(e) => setCityInput(e.target.value)}
          placeholder="Enter city…"
          aria-label="City name"
          disabled={loading}
          className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-cream-300 bg-white/70
                     text-sm text-ink placeholder:text-ink-faint
                     focus:outline-none focus:border-sage focus:ring-2 focus:ring-sage/20
                     disabled:opacity-50 shadow-inner"
        />
        <button
          type="submit"
          disabled={loading || !cityInput.trim()}
          aria-label="Search weather"
          className="px-4 py-2 bg-ink text-cream-50 rounded-xl text-sm font-medium
                     hover:bg-ink-soft active:scale-95 disabled:opacity-50
                     shadow-sm whitespace-nowrap"
        >
          {loading ? (
            <span
              className="block w-4 h-4 border-2 border-cream-300 border-t-transparent rounded-full animate-spin"
              aria-label="Loading"
            />
          ) : (
            "Go"
          )}
        </button>
      </form>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-rust-bg border border-rust/20 text-rust text-sm"
        >
          {error}
        </div>
      )}

      {/* Weather result */}
      {weather && !loading && (
        <div className="mt-2 rounded-xl bg-sage-bg border border-sage/15 p-5 text-center animate-fade-in">
          {/* Icon */}
          <div className="text-5xl mb-2" aria-hidden="true">
            {weather.emoji}
          </div>

          {/* City name */}
          <p className="font-display text-base font-semibold text-ink">
            {weather.name}
            {weather.country ? `, ${weather.country}` : ""}
          </p>

          {/* Temp + condition */}
          <p className="mt-1 text-3xl font-display font-bold text-sage">
            {weather.temperature}{weather.unit}
          </p>
          <p className="text-sm text-ink-muted mt-0.5">{weather.label}</p>

          {/* Wind */}
          <p className="mt-3 text-xs text-ink-muted font-mono">
            💨 Wind {weather.windspeed} km/h
          </p>

          {/* Timestamp */}
          {lastUpdated && (
            <p className="mt-2 text-[11px] text-ink-faint">
              Updated {lastUpdated.toLocaleTimeString("en-CA", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          )}
        </div>
      )}

      {/* Prompt before first search */}
      {!weather && !loading && !error && (
        <p className="py-6 text-center text-sm text-ink-faint italic">
          Search a city to see current conditions.
        </p>
      )}
    </aside>
  );
}
