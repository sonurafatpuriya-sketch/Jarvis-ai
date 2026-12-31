import React, { useState, useEffect } from 'react';
import { 
  CloudSun, 
  Sun, 
  Cloud, 
  CloudRain, 
  Wind, 
  Droplets, 
  Thermometer, 
  MapPin, 
  RefreshCw, 
  Compass 
} from 'lucide-react';

interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  locationName: string;
  isDay: boolean;
}

export const WeatherCard: React.FC = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWeather = () => {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation not supported');
      setLoading(false);
      // Fallback default (Stark Tower / New York)
      setWeather({
        temp: 22,
        condition: 'Clear Sky (Stark Tower)',
        humidity: 45,
        windSpeed: 12,
        locationName: 'New York (Default)',
        isDay: true,
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Use public Open-Meteo free weather API (no key required)
          const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,is_day,weather_code,wind_speed_10m`
          );
          const data = await res.json();
          const current = data.current;

          // Reverse geocode or use coords
          setWeather({
            temp: Math.round(current.temperature_2m),
            condition: getWeatherConditionDescription(current.weather_code),
            humidity: Math.round(current.relative_humidity_2m),
            windSpeed: Math.round(current.wind_speed_10m),
            locationName: `${latitude.toFixed(2)}° N, ${longitude.toFixed(2)}° E`,
            isDay: current.is_day === 1,
          });
          setLoading(false);
        } catch (err) {
          setError('Atmospheric telemetry error');
          setLoading(false);
          setWeather({
            temp: 24,
            condition: 'Atmospheric Nominal',
            humidity: 50,
            windSpeed: 10,
            locationName: 'Stark Perimeter',
            isDay: true,
          });
        }
      },
      (err) => {
        setError('Location permission denied');
        setLoading(false);
        setWeather({
          temp: 23,
          condition: 'Default Sector',
          humidity: 48,
          windSpeed: 9,
          locationName: 'Global Sector 01',
          isDay: true,
        });
      },
      { timeout: 8000 }
    );
  };

  useEffect(() => {
    fetchWeather();
  }, []);

  const getWeatherConditionDescription = (code: number): string => {
    if (code === 0) return 'Clear Sky';
    if (code <= 3) return 'Partly Cloudy';
    if (code <= 48) return 'Foggy / Misty';
    if (code <= 67) return 'Rain Showers';
    if (code <= 77) return 'Snow Flurries';
    if (code <= 99) return 'Thunderstorm';
    return 'Nominal';
  };

  return (
    <div className="rounded-2xl border border-cyan-500/30 bg-[#071324]/80 backdrop-blur-md p-5 flex flex-col justify-between relative overflow-hidden shadow-xl">
      {/* Background HUD radar line */}
      <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full border border-cyan-500/10 pointer-events-none" />

      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono uppercase tracking-wider text-cyan-400/80 flex items-center gap-1.5">
            <CloudSun className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            Atmospheric Sensors
          </span>
          <button
            onClick={fetchWeather}
            className="p-1 rounded-lg bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 hover:text-cyan-200 hover:border-cyan-400 transition-colors"
            title="Refresh weather data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {loading && !weather ? (
          <div className="py-8 text-center text-xs font-mono text-cyan-400/60">
            Acquiring GPS atmospheric telemetry...
          </div>
        ) : weather ? (
          <div className="mt-4 flex items-center justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold font-mono tracking-tight text-white glow-cyan">
                  {weather.temp}°C
                </span>
                <span className="text-xs font-mono text-cyan-300">
                  {weather.condition}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs font-mono text-cyan-400/70">
                <MapPin className="w-3 h-3 text-cyan-400" />
                <span>{weather.locationName}</span>
              </div>
            </div>

            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
              {weather.temp > 25 ? (
                <Sun className="w-8 h-8 text-amber-400 animate-spin-slow" />
              ) : weather.temp < 15 ? (
                <CloudRain className="w-8 h-8 text-blue-400" />
              ) : (
                <CloudSun className="w-8 h-8 text-cyan-300 animate-pulse" />
              )}
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-5 pt-3 border-t border-cyan-500/20 grid grid-cols-2 gap-2 text-xs font-mono">
        <div className="flex items-center gap-1.5 bg-cyan-950/40 px-2.5 py-1.5 rounded-xl border border-cyan-500/20 text-cyan-300">
          <Droplets className="w-3.5 h-3.5 text-cyan-400" />
          <span>Humidity: {weather?.humidity ?? '--'}%</span>
        </div>
        <div className="flex items-center gap-1.5 bg-cyan-950/40 px-2.5 py-1.5 rounded-xl border border-cyan-500/20 text-cyan-300">
          <Wind className="w-3.5 h-3.5 text-cyan-400" />
          <span>Wind: {weather?.windSpeed ?? '--'} km/h</span>
        </div>
      </div>
    </div>
  );
};
