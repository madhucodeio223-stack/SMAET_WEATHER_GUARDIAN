import { Router } from "express";
import axios from "axios";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { User } from "../models/User";
import { geocodeCity } from "../lib/weather";

const router = Router();

async function reverseGeocode(lat: number, lon: number): Promise<{ city: string; locationName: string }> {
  const resp = await axios.get("https://nominatim.openstreetmap.org/reverse", {
    params: { lat, lon, format: "json", zoom: 10 },
    headers: {
      "User-Agent": "WeatherGuardianApp/1.0 (weather-guardian)",
      "Accept-Language": "en",
    },
    timeout: 8000,
  });

  const addr = resp.data.address ?? {};
  // Pick most specific available name
  const city =
    addr.city ?? addr.town ?? addr.village ?? addr.municipality ?? addr.county ?? "Unknown";
  const state = addr.state ?? addr.region ?? "";
  const country = addr.country ?? "";

  const parts = [city];
  if (state && state !== city) parts.push(state);
  if (country) parts.push(country);

  return { city, locationName: parts.join(", ") };
}

router.put("/users/preferences", requireAuth, async (req: AuthRequest, res) => {
  const { city, phone, smsEnabled, whatsappEnabled, alertCategories } = req.body;
  try {
    const updates: Record<string, unknown> = {};
    if (phone !== undefined) updates.phone = phone;
    if (smsEnabled !== undefined) updates.smsEnabled = smsEnabled;
    if (whatsappEnabled !== undefined) updates.whatsappEnabled = whatsappEnabled;
    if (alertCategories !== undefined) updates.alertCategories = alertCategories;

    if (city !== undefined) {
      updates.city = city;
      try {
        const geo = await geocodeCity(city);
        updates.latitude = geo.latitude;
        updates.longitude = geo.longitude;
        updates.locationName = geo.locationName;
        updates.city = geo.name;
        updates.lastTemperature = null;
        updates.lastWeatherCode = null;
        updates.lastRainProbability = null;
        updates.lastWeatherAt = null;
      } catch {
        // Non-fatal
      }
    }

    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true });
    if (!user) { res.status(404).json({ error: "User not found" }); return; }
    res.json(formatUser(user));
  } catch (err) {
    req.log.error({ err }, "Update preferences error");
    res.status(500).json({ error: "Server error" });
  }
});

// Update location from GPS coordinates
router.post("/users/location", requireAuth, async (req: AuthRequest, res) => {
  const { latitude, longitude } = req.body;
  if (latitude == null || longitude == null) {
    res.status(400).json({ error: "latitude and longitude are required" });
    return;
  }
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    res.status(400).json({ error: "Invalid coordinates" });
    return;
  }
  try {
    const { city, locationName } = await reverseGeocode(lat, lon);
    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        latitude: lat,
        longitude: lon,
        locationName,
        city,
        // Reset snapshot so change detection starts fresh from new location
        lastTemperature: null,
        lastWeatherCode: null,
        lastRainProbability: null,
        lastWeatherAt: null,
      },
      { new: true }
    );
    if (!user) { res.status(404).json({ error: "User not found" }); return; }
    res.json(formatUser(user));
  } catch (err) {
    req.log.error({ err }, "Update GPS location error");
    res.status(500).json({ error: "Failed to resolve your location. Try again." });
  }
});

function formatUser(u: InstanceType<typeof User>) {
  return {
    id: u._id.toString(),
    email: u.email,
    name: u.name,
    phone: u.phone,
    city: u.city,
    latitude: u.latitude ?? null,
    longitude: u.longitude ?? null,
    locationName: u.locationName ?? u.city,
    smsEnabled: u.smsEnabled,
    whatsappEnabled: u.whatsappEnabled,
    alertCategories: u.alertCategories,
    isAdmin: u.isAdmin,
    createdAt: u.createdAt,
  };
}

export default router;
