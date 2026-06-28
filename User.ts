import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  email: string;
  name: string;
  phone: string;
  city: string;
  latitude?: number;
  longitude?: number;
  locationName?: string;
  smsEnabled: boolean;
  whatsappEnabled: boolean;
  alertCategories: string[];
  isAdmin: boolean;
  otp?: string | null;
  otpExpiry?: Date | null;
  lastTemperature?: number | null;
  lastWeatherCode?: number | null;
  lastRainProbability?: number | null;
  lastWeatherAt?: Date | null;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    city: { type: String, default: "New York" },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    locationName: { type: String, default: null },
    smsEnabled: { type: Boolean, default: false },
    whatsappEnabled: { type: Boolean, default: false },
    alertCategories: {
      type: [String],
      default: ["rain", "heat", "storm", "cold", "air_quality"],
    },
    isAdmin: { type: Boolean, default: false },
    otp: { type: String, default: null },
    otpExpiry: { type: Date, default: null },
    lastTemperature: { type: Number, default: null },
    lastWeatherCode: { type: Number, default: null },
    lastRainProbability: { type: Number, default: null },
    lastWeatherAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>("User", UserSchema);
