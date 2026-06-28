import { Router } from "express";
import { requireAuth, requireAdmin, type AuthRequest } from "../middlewares/auth";
import { User } from "../models/User";
import { Notification } from "../models/Notification";

const router = Router();

router.get("/admin/users", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).lean();
    res.json(
      users.map((u) => ({
        id: u._id.toString(),
        email: u.email,
        name: u.name,
        phone: u.phone ?? null,
        city: u.city,
        smsEnabled: u.smsEnabled,
        whatsappEnabled: u.whatsappEnabled,
        alertCategories: u.alertCategories,
        isAdmin: u.isAdmin,
        createdAt: u.createdAt,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Admin users error");
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/admin/stats", requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalUsers, totalNotifications, sentToday, failedToday, cities, recentActivity] =
      await Promise.all([
        User.countDocuments(),
        Notification.countDocuments(),
        Notification.countDocuments({ sentAt: { $gte: today }, status: "sent" }),
        Notification.countDocuments({ sentAt: { $gte: today }, status: "failed" }),
        User.distinct("city"),
        Notification.find().sort({ sentAt: -1 }).limit(10).lean(),
      ]);

    const byType = await Notification.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      totalUsers,
      totalNotifications,
      sentToday,
      failedToday,
      citiesTracked: cities.length,
      activeAlerts: 0,
      notificationsByType: byType.map((b) => ({ type: b._id, count: b.count })),
      recentActivity: recentActivity.map((n) => ({
        id: n._id.toString(),
        userId: n.userId?.toString() ?? null,
        message: n.message,
        type: n.type,
        channel: n.channel,
        status: n.status,
        sentAt: n.sentAt,
      })),
    });
  } catch (err) {
    req.log.error({ err }, "Admin stats error");
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
