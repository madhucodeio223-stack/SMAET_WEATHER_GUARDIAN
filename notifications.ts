import { Router } from "express";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { Notification } from "../models/Notification";
import { User } from "../models/User";
import { sendSMS, sendWhatsApp } from "../lib/twilio";
import { fetchCurrentWeather } from "../lib/weather";

const router = Router();

router.get("/notifications", requireAuth, async (req: AuthRequest, res) => {
  const limit = parseInt(req.query["limit"] as string) || 50;
  try {
    const records = await Notification.find({ userId: req.userId })
      .sort({ sentAt: -1 })
      .limit(limit)
      .lean();
    res.json(records.map((r) => ({ ...r, id: r._id.toString(), userId: r.userId?.toString() ?? null })));
  } catch (err) {
    req.log.error({ err }, "Get notifications error");
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/notifications/test", requireAuth, async (req: AuthRequest, res) => {
  const { channel, type } = req.body;
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    let weather;
    try {
      weather = await fetchCurrentWeather(user.city);
    } catch {
      weather = null;
    }

    const message = weather
      ? `Weather Guardian Test Alert for ${user.city}: ${weather.description}, ${weather.temperature}°C. Rain: ${weather.rainProbability}%. Stay safe!`
      : `Weather Guardian Test Alert: This is a test notification from your Weather Guardian app.`;

    let success = false;
    if (channel === "sms" && user.phone) {
      const result = await sendSMS(user.phone, message);
      success = result.success;
    } else if (channel === "whatsapp" && user.phone) {
      const result = await sendWhatsApp(user.phone, message);
      success = result.success;
    } else {
      success = true;
    }

    const note = await Notification.create({
      userId: user._id,
      message,
      type: type || "test",
      channel,
      status: success ? "sent" : "failed",
      sentAt: new Date(),
    });

    res.json({
      id: note._id.toString(),
      userId: note.userId?.toString() ?? null,
      message: note.message,
      type: note.type,
      channel: note.channel,
      status: note.status,
      sentAt: note.sentAt,
    });
  } catch (err) {
    req.log.error({ err }, "Send test alert error");
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
