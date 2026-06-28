import cron from "node-cron";
import { logger } from "./logger";
import { User } from "../models/User";
import { Notification } from "../models/Notification";
import {
  fetchCurrentWeather,
  fetchWeatherByCoords,
  generateAlerts,
  generateSummary,
  detectWeatherChange,
} from "./weather";
import { sendSMS, sendWhatsApp } from "./twilio";

async function getWeatherForUser(user: InstanceType<typeof User>) {
  if (user.latitude != null && user.longitude != null && user.locationName) {
    return fetchWeatherByCoords(user.latitude, user.longitude, user.locationName, user.city);
  }
  return fetchCurrentWeather(user.city);
}

async function sendNotification(
  user: InstanceType<typeof User>,
  message: string,
  type: string
): Promise<void> {
  if (user.smsEnabled && user.phone) {
    const result = await sendSMS(user.phone, message);
    await Notification.create({
      userId: user._id,
      message,
      type,
      channel: "sms",
      status: result.success ? "sent" : "failed",
      sentAt: new Date(),
    });
  }
  if (user.whatsappEnabled && user.phone) {
    const result = await sendWhatsApp(user.phone, message);
    await Notification.create({
      userId: user._id,
      message,
      type,
      channel: "whatsapp",
      status: result.success ? "sent" : "failed",
      sentAt: new Date(),
    });
  }
}

// Hourly summary for all opted-in users
async function sendHourlyUpdates(): Promise<void> {
  try {
    const users = await User.find({ $or: [{ smsEnabled: true }, { whatsappEnabled: true }] });
    for (const user of users) {
      if (!user.phone) continue;
      try {
        const weather = await getWeatherForUser(user);
        const alerts = generateAlerts(weather);
        const message = generateSummary(user.city, weather, alerts);
        await sendNotification(user, message, "hourly_update");
      } catch (err) {
        logger.error({ err, userId: user._id }, "Hourly update failed for user");
      }
    }
    logger.info("Hourly weather updates sent");
  } catch (err) {
    logger.error({ err }, "Hourly update cron failed");
  }
}

// Alert check + weather change detection every 30 min
async function checkWeatherAndChanges(): Promise<void> {
  try {
    const users = await User.find({ $or: [{ smsEnabled: true }, { whatsappEnabled: true }] });

    for (const user of users) {
      if (!user.phone) continue;
      try {
        const weather = await getWeatherForUser(user);
        const alertTypes = user.alertCategories ?? [];

        // --- Condition-based alerts ---
        const alerts = generateAlerts(weather);
        const filtered = alerts.filter((a) =>
          alertTypes.length === 0 || alertTypes.some((cat) => a.type.includes(cat))
        );
        for (const alert of filtered) {
          await sendNotification(user, alert.message, alert.type);
        }

        // --- Weather change detection ---
        const changeMsg = detectWeatherChange(
          weather,
          user.lastTemperature,
          user.lastWeatherCode,
          user.lastRainProbability
        );
        if (changeMsg) {
          await sendNotification(user, changeMsg, "weather_change");
        }

        // Update last weather snapshot
        user.lastTemperature = weather.temperature;
        user.lastWeatherCode = weather.weatherCode;
        user.lastRainProbability = weather.rainProbability;
        user.lastWeatherAt = new Date();
        await user.save();
      } catch (err) {
        logger.error({ err, userId: user._id }, "Alert check failed for user");
      }
    }

    logger.info("Weather alert check complete");
  } catch (err) {
    logger.error({ err }, "Alert check cron failed");
  }
}

export function startCronJobs(): void {
  // Hourly weather summary (every hour on the hour)
  cron.schedule("0 * * * *", sendHourlyUpdates);

  // Weather change + alert check every 30 minutes
  cron.schedule("*/30 * * * *", checkWeatherAndChanges);

  logger.info("Cron jobs started");
}
