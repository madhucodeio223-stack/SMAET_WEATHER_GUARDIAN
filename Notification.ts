import mongoose, { Schema, Document, Types } from "mongoose";

export interface INotification extends Document {
  userId?: Types.ObjectId | null;
  message: string;
  type: string;
  channel: "sms" | "whatsapp" | "system";
  status: "sent" | "failed" | "pending";
  sentAt: Date;
}

const NotificationSchema = new Schema<INotification>({
  userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
  message: { type: String, required: true },
  type: { type: String, required: true },
  channel: { type: String, enum: ["sms", "whatsapp", "system"], required: true },
  status: { type: String, enum: ["sent", "failed", "pending"], default: "pending" },
  sentAt: { type: Date, default: Date.now },
});

export const Notification = mongoose.model<INotification>(
  "Notification",
  NotificationSchema
);
