import { useState, useEffect } from "react";
import { useGetMe, useUpdatePreferences, getGetMeQueryKey } from "@workspace/api-client-react";
import { MapPin, Phone, MessageSquare, Bell, Save, CheckCircle2, Navigation, Loader2, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";

const ALERT_CATEGORIES = [
  { id: "rain", label: "Rain alerts" },
  { id: "heat", label: "Heat wave alerts" },
  { id: "cold", label: "Cold weather alerts" },
  { id: "storm", label: "Storm warnings" },
  { id: "air_quality", label: "Air quality alerts" },
  { id: "wind", label: "Wind alerts" },
];

type GpsState = "idle" | "requesting" | "success" | "error";

export function Settings() {
  const qc = useQueryClient();
  const { data: user, isLoading } = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const [saved, setSaved] = useState(false);
  const [gpsState, setGpsState] = useState<GpsState>("idle");
  const [gpsError, setGpsError] = useState("");
  const [gpsLocation, setGpsLocation] = useState<{ lat: number; lon: number; name: string } | null>(null);

  const [form, setForm] = useState({
    city: "", phone: "", smsEnabled: false, whatsappEnabled: false, alertCategories: [] as string[],
  });

  useEffect(() => {
    if (user) {
      setForm({
        city: user.city,
        phone: user.phone ?? "",
        smsEnabled: user.smsEnabled,
        whatsappEnabled: user.whatsappEnabled,
        alertCategories: user.alertCategories ?? [],
      });
      if (user.locationName && user.latitude != null && user.longitude != null) {
        setGpsLocation({ lat: user.latitude, lon: user.longitude, name: user.locationName });
      }
    }
  }, [user]);

  const update = useUpdatePreferences({
    mutation: {
      onSuccess(data) {
        localStorage.setItem("wg_user", JSON.stringify(data));
        qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      },
    },
  });

  // GPS location via browser Geolocation API
  async function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setGpsError("Your browser does not support location access");
      setGpsState("error");
      return;
    }
    setGpsState("requesting");
    setGpsError("");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        try {
          // Send GPS coordinates to backend — it reverse-geocodes via Nominatim
          const token = localStorage.getItem("wg_token");
          const resp = await fetch("/api/users/location", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ latitude, longitude }),
          });

          if (!resp.ok) {
            const err = await resp.json().catch(() => ({}));
            throw new Error(err.error ?? "Failed to update location");
          }

          const updated = await resp.json();
          localStorage.setItem("wg_user", JSON.stringify(updated));
          qc.invalidateQueries({ queryKey: getGetMeQueryKey() });

          const name = updated.locationName ?? updated.city;
          setGpsLocation({ lat: latitude, lon: longitude, name });
          setForm((f) => ({ ...f, city: updated.city }));
          setGpsState("success");
          setSaved(true);
          setTimeout(() => setSaved(false), 3000);
        } catch (err: any) {
          setGpsError(err.message ?? "Failed to update location");
          setGpsState("error");
        }
      },
      (err) => {
        const msgs: Record<number, string> = {
          1: "Location permission denied. Please enable it in your browser or phone settings.",
          2: "Location unavailable. Try again or enter city manually.",
          3: "Location request timed out. Try again.",
        };
        setGpsError(msgs[err.code] ?? "Failed to get location");
        setGpsState("error");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  }

  function toggleCategory(id: string) {
    setForm((f) => ({
      ...f,
      alertCategories: f.alertCategories.includes(id)
        ? f.alertCategories.filter((c) => c !== id)
        : [...f.alertCategories, id],
    }));
  }

  function handleSave() {
    update.mutate({
      data: {
        city: form.city,
        phone: form.phone || null,
        smsEnabled: form.smsEnabled,
        whatsappEnabled: form.whatsappEnabled,
        alertCategories: form.alertCategories,
      },
    });
  }

  if (isLoading) return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-48 rounded-xl" />
      <Skeleton className="h-48 rounded-xl" />
    </div>
  );

  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <h1 className="text-xl font-bold">Settings</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Configure your weather preferences and notifications</p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 px-3 py-2.5 bg-green-500/10 border border-green-500/20 rounded-lg text-green-600 text-sm">
          <CheckCircle2 className="w-4 h-4" />
          Settings saved successfully
        </div>
      )}

      {/* Location */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            Location
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* GPS button */}
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              className="gap-2 justify-start"
              disabled={gpsState === "requesting"}
              onClick={handleUseMyLocation}
            >
              {gpsState === "requesting" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Navigation className="w-4 h-4 text-primary" />
              )}
              {gpsState === "requesting" ? "Detecting your location..." : "Use my current location"}
            </Button>

            {gpsState === "success" && gpsLocation && (
              <div className="flex items-center gap-2 text-xs text-green-600 bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-2">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Location detected: <strong>{gpsLocation.name}</strong>
                  {" — "}
                  {gpsLocation.lat.toFixed(4)}°, {gpsLocation.lon.toFixed(4)}°
                </span>
              </div>
            )}

            {gpsState === "error" && (
              <div className="flex items-start gap-2 text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{gpsError}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" />
            <span>or enter manually</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm">City</Label>
            <Input
              placeholder="e.g. Chennai, London, New York"
              value={form.city}
              onChange={(e) => { setForm((f) => ({ ...f, city: e.target.value })); setGpsState("idle"); }}
            />
            <p className="text-xs text-muted-foreground">We geocode this to get precise district-level coordinates</p>
          </div>

          {user?.locationName && (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs gap-1 font-normal">
                <MapPin className="w-3 h-3" />
                {user.locationName}
                {user.latitude != null && (
                  <span className="text-muted-foreground ml-1">
                    {user.latitude.toFixed(3)}°, {user.longitude?.toFixed(3)}°
                  </span>
                )}
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contact */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Phone className="w-4 h-4 text-primary" />
            Contact
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-sm">Phone number</Label>
            <Input
              placeholder="+1 555 000 0000"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
            <p className="text-xs text-muted-foreground">Required to receive SMS or WhatsApp alerts</p>
          </div>
        </CardContent>
      </Card>

      {/* Notification channels */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" />
            Notification Channels
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">SMS Alerts</p>
              <p className="text-xs text-muted-foreground">Receive weather alerts via text message</p>
            </div>
            <Switch checked={form.smsEnabled} onCheckedChange={(v) => setForm((f) => ({ ...f, smsEnabled: v }))} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">WhatsApp Alerts</p>
              <p className="text-xs text-muted-foreground">Receive weather alerts via WhatsApp</p>
            </div>
            <Switch checked={form.whatsappEnabled} onCheckedChange={(v) => setForm((f) => ({ ...f, whatsappEnabled: v }))} />
          </div>
        </CardContent>
      </Card>

      {/* Alert categories */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Bell className="w-4 h-4 text-primary" />
            Alert Categories
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-muted-foreground">Choose which weather events you want to be notified about</p>
          <div className="space-y-2.5">
            {ALERT_CATEGORIES.map(({ id, label }) => (
              <div key={id} className="flex items-center gap-2.5">
                <Checkbox
                  id={id}
                  checked={form.alertCategories.includes(id)}
                  onCheckedChange={() => toggleCategory(id)}
                />
                <Label htmlFor={id} className="text-sm font-normal cursor-pointer">{label}</Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={update.isPending} className="gap-1.5">
        <Save className="w-4 h-4" />
        {update.isPending ? "Saving..." : "Save settings"}
      </Button>
    </div>
  );
}
