import mongoose, { Schema, Document } from "mongoose";

export interface IWeatherHistory extends Document {
  city: string;
  temperature: number;
  humidity: number;
  rainProbability: number;
  windSpeed: number;
  uvIndex: number;
  airQuality: number;
  description: string;
  timestamp: Date;
}

const WeatherHistorySchema = new Schema<IWeatherHistory>({
  city: { type: String, required: true, index: true },
  temperature: { type: Number, required: true },
  humidity: { type: Number, required: true },
  rainProbability: { type: Number, default: 0 },
  windSpeed: { type: Number, default: 0 },
  uvIndex: { type: Number, default: 0 },
  airQuality: { type: Number, default: 1 },
  description: { type: String, default: "" },
  timestamp: { type: Date, default: Date.now, index: true },
});

export const WeatherHistory = mongoose.model<IWeatherHistory>(
  "WeatherHistory",
  WeatherHistorySchema
);
