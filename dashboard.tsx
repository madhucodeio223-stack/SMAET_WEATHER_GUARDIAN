import { useGetCurrentWeather, useGetWeatherSummary, getGetCurrentWeatherQueryKey } from "@workspace/api-client-react";
import { Cloud, Droplets, Wind, Eye, Thermometer, Sun, AlertTriangle, Info, Zap, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";

function getUser() {
  try { return JSON.parse(localStorage.getItem("wg_user") ?? "null"); } catch { return null; }
}

function WeatherIcon({ icon, className = "w-5 h-5" }: { icon: string; className?: string }) {
  const icons: Record<string, React.ReactNode> = {
    sun: <Sun className={className} />, "cloud-sun": <Cloud className={className} />,
    cloud: <Cloud className={className} />, "cloud-fog": <Cloud className={className} />,
    "cloud-drizzle": <Droplets className={className} />, "cloud-rain": <Droplets className={className} />,
    "cloud-snow": <Cloud className={className} />, zap: <Zap className={className} />,
  };
  return <>{icons[icon] ?? <Sun className={className} />}</>;
}

function SeverityIcon({ severity }: { severity: string }) {
  if (severity === "danger") return <AlertTriangle className="w-4 h-4 text-red-400" />;
  if (severity === "warning") return <AlertTriangle className="w-4 h-4 text-amber-400" />;
  return <Info className="w-4 h-4 text-blue-400" />;
}

function severityClasses(severity: string) {
  if (severity === "danger") return "bg-red-500/10 border-red-500/20 text-red-300";
  if (severity === "warning") return "bg-amber-500/10 border-amber-500/20 text-amber-300";
  return "bg-blue-500/10 border-blue-500/20 text-blue-300";
}

export function Dashboard() {
  const user = getUser();
  const city = user?.city ?? "New York";
  const qc = useQueryClient();

  const { data: weather, isLoading: wLoading } = useGetCurrentWeather(
    { city },
    { query: { queryKey: getGetCurrentWeatherQueryKey({ city }) } }
  );
  const { data: summary, isLoading: sLoading } = useGetWeatherSummary(
    { city },
    { query: { queryKey: getGetCurrentWeatherQueryKey({ city }) } }
  );

  function refresh() {
    qc.invalidateQueries({ queryKey: getGetCurrentWeatherQueryKey({ city }) });
  }

  const stats = weather ? [
    { label: "Feels like", value: `${weather.feelsLike}°C`, icon: Thermometer },
    { label: "Humidity", value: `${weather.humidity}%`, icon: Droplets },
    { label: "Wind", value: `${weather.windSpeed} km/h`, icon: Wind },
    { label: "UV Index", value: `${weather.uvIndex}`, icon: Sun },
    { label: "Rain chance", value: `${weather.rainProbability}%`, icon: Droplets },
    { label: "Air quality", value: weather.airQualityLabel ?? `AQI ${weather.airQuality}`, icon: Eye },
  ] : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{city}</p>
        </div>
        <Button variant="outline" size="sm" onClick={refresh} className="gap-1.5">
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </Button>
      </div>

      {/* Summary message */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-4">
          {sLoading ? (
            <Skeleton className="h-4 w-3/4" />
          ) : (
            <p className="text-sm text-foreground/90 leading-relaxed">{summary?.summary ?? "Loading summary..."}</p>
          )}
        </CardContent>
      </Card>

      {/* Current weather hero */}
      <Card>
        <CardContent className="p-6">
          {wLoading ? (
            <div className="flex items-center gap-6">
              <Skeleton className="w-20 h-20 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-10 w-32" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          ) : weather ? (
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                <WeatherIcon icon={weather.icon} className="w-10 h-10" />
              </div>
              <div>
                <p className="text-5xl font-bold tracking-tight">{weather.temperature}°C</p>
                <p className="text-muted-foreground mt-1">{weather.description}</p>
                <p className="text-xs text-muted-foreground/70 mt-1">
                  Updated {new Date(weather.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Stat grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {wLoading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
          : stats.map(({ label, value, icon: Icon }) => (
              <Card key={label}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="font-semibold text-sm">{value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
      </div>

      {/* Active alerts */}
      {summary?.alerts && summary.alerts.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold mb-3">Active Alerts</h2>
          <div className="space-y-2">
            {summary.alerts.map((alert, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border ${severityClasses(alert.severity)}`}>
                <SeverityIcon severity={alert.severity} />
                <p className="text-sm leading-relaxed">{alert.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
