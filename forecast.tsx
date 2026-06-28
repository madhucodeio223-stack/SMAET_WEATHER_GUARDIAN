import { useGetWeatherForecast, useGetWeatherHistory, getGetWeatherForecastQueryKey } from "@workspace/api-client-react";
import { Cloud, Droplets, Sun, Zap, Wind } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

function getUser() {
  try { return JSON.parse(localStorage.getItem("wg_user") ?? "null"); } catch { return null; }
}

function WeatherIcon({ icon, className = "w-4 h-4" }: { icon: string; className?: string }) {
  const map: Record<string, React.ReactNode> = {
    sun: <Sun className={className} />, "cloud-sun": <Cloud className={className} />,
    cloud: <Cloud className={className} />, "cloud-rain": <Droplets className={className} />,
    "cloud-drizzle": <Droplets className={className} />, zap: <Zap className={className} />,
    "cloud-snow": <Cloud className={className} />, "cloud-fog": <Cloud className={className} />,
  };
  return <>{map[icon] ?? <Sun className={className} />}</>;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" });
}

export function Forecast() {
  const user = getUser();
  const city = user?.city ?? "New York";

  const { data: forecast, isLoading } = useGetWeatherForecast(
    { city },
    { query: { queryKey: getGetWeatherForecastQueryKey({ city }) } }
  );
  const { data: history } = useGetWeatherHistory(
    { city, limit: 12 },
  );

  const chartData = forecast?.map((d) => ({
    date: new Date(d.date).toLocaleDateString("en", { weekday: "short" }),
    min: d.tempMin,
    max: d.tempMax,
    rain: d.rainProbability,
  }));

  const historyChart = history?.slice().reverse().map((h) => ({
    time: new Date(h.timestamp).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" }),
    temp: h.temperature,
    humidity: h.humidity,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">7-Day Forecast</h1>
        <p className="text-muted-foreground text-sm mt-0.5">{city}</p>
      </div>

      {/* Daily cards */}
      <div className="space-y-2">
        {isLoading
          ? Array.from({ length: 7 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)
          : forecast?.map((day, i) => (
              <Card key={i}>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-24 text-sm font-medium text-muted-foreground shrink-0">
                    {i === 0 ? "Today" : formatDate(day.date)}
                  </div>
                  <div className="w-8 text-primary">
                    <WeatherIcon icon={day.icon} />
                  </div>
                  <div className="flex-1 text-sm text-muted-foreground truncate">{day.description}</div>
                  <div className="flex items-center gap-2 text-xs text-blue-400 shrink-0">
                    <Droplets className="w-3 h-3" />
                    {day.rainProbability}%
                  </div>
                  <div className="flex items-center gap-2 text-sm font-medium shrink-0">
                    <span className="text-blue-400">{day.tempMin}°</span>
                    <span className="text-muted-foreground">/</span>
                    <span className="text-orange-400">{day.tempMax}°</span>
                  </div>
                </CardContent>
              </Card>
            ))}
      </div>

      {/* Temperature chart */}
      {chartData && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Temperature Range (°C)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                />
                <Line type="monotone" dataKey="max" stroke="#f97316" strokeWidth={2} dot={{ r: 3 }} name="Max" />
                <Line type="monotone" dataKey="min" stroke="#60a5fa" strokeWidth={2} dot={{ r: 3 }} name="Min" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Rain probability chart */}
      {chartData && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Rain Probability (%)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                />
                <Bar dataKey="rain" fill="#60a5fa" radius={[4, 4, 0, 0]} name="Rain %" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Historical temperature */}
      {historyChart && historyChart.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Recent Temperature History</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={historyChart} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                />
                <Line type="monotone" dataKey="temp" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} name="Temp °C" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
