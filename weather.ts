import { Router } from "express";
import {
  fetchCurrentWeather,
  fetchWeatherByCoords,
  fetchForecast,
  fetchForecastByCoords,
  generateAlerts,
  generateSummary,
} from "../lib/weather";
import { WeatherHistory } from "../models/WeatherHistory";
import { User } from "../models/User";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router = Router();

async function resolveWeather(city: string, req: AuthRequest) {
  // If authenticated and user has stored coordinates, use them for precision
  const token = req.userId;
  if (token) {
    try {
      const user = await User.findById(token);
      if (user?.latitude != null && user?.longitude != null && user?.locationName) {
        return fetchWeatherByCoords(user.latitude, user.longitude, user.locationName, user.city);
      }
    } catch { /* fall through */ }
  }
  return fetchCurrentWeather(city);
}

async function resolveForecast(city: string, req: AuthRequest) {
  const token = req.userId;
  if (token) {
    try {
      const user = await User.findById(token);
      if (user?.latitude != null && user?.longitude != null) {
        return fetchForecastByCoords(user.latitude, user.longitude);
      }
    } catch { /* fall through */ }
  }
  return fetchForecast(city);
}

router.get("/weather/current", requireAuth, async (req: AuthRequest, res) => {
  const city = (req.query["city"] as string) || "New York";
  try {
    const weather = await resolveWeather(city, req);

    await WeatherHistory.create({
      city: weather.locationName || weather.city,
      temperature: weather.temperature,
      humidity: weather.humidity,
      rainProbability: weather.rainProbability,
      windSpeed: weather.windSpeed,
      uvIndex: weather.uvIndex,
      airQuality: weather.airQuality,
      description: weather.description,
    });

    res.json(weather);
  } catch (err) {
    req.log.error({ err }, "Weather current error");
    res.status(500).json({ error: "Failed to fetch weather data" });
  }
});

router.get("/weather/forecast", requireAuth, async (req: AuthRequest, res) => {
  const city = (req.query["city"] as string) || "New York";
  try {
    const forecast = await resolveForecast(city, req);
    res.json(forecast);
  } catch (err) {
    req.log.error({ err }, "Weather forecast error");
    res.status(500).json({ error: "Failed to fetch forecast" });
  }
});

router.get("/weather/history", requireAuth, async (req: AuthRequest, res) => {
  const city = (req.query["city"] as string) || "New York";
  const limit = parseInt(req.query["limit"] as string) || 24;
  try {
    const user = req.userId ? await User.findById(req.userId) : null;
    const searchCity = user?.locationName ?? user?.city ?? city;
    const baseName = searchCity.split(",")[0].trim();

    const records = await WeatherHistory.find({
      city: { $regex: new RegExp(baseName, "i") },
    })
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();
    res.json(records.map((r) => ({ ...r, id: r._id.toString() })));
  } catch (err) {
    req.log.error({ err }, "Weather history error");
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

router.get("/weather/summary", requireAuth, async (req: AuthRequest, res) => {
  const city = (req.query["city"] as string) || "New York";
  try {
    const weather = await resolveWeather(city, req);
    const alerts = generateAlerts(weather);
    const summary = generateSummary(weather.locationName || city, weather, alerts);
    res.json({
      city: weather.locationName || weather.city,
      summary,
      alerts,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Weather summary error");
    res.status(500).json({ error: "Failed to generate summary" });
  }
});

export default router;
