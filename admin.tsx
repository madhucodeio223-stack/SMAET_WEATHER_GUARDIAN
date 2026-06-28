import { useGetAdminUsers, useGetAdminStats, getGetAdminStatsQueryKey, getGetAdminUsersQueryKey } from "@workspace/api-client-react";
import { Users, Bell, CheckCircle2, XCircle, MapPin, Activity, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

function StatCard({ label, value, icon: Icon, color = "text-primary" }: { label: string; value: number | string; icon: any; color?: string }) {
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-xl font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function Admin() {
  const { data: stats, isLoading: sLoading } = useGetAdminStats({ query: { queryKey: getGetAdminStatsQueryKey() } });
  const { data: users, isLoading: uLoading } = useGetAdminUsers({ query: { queryKey: getGetAdminUsersQueryKey() } });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-primary" />
        <div>
          <h1 className="text-xl font-bold">Admin Panel</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Platform overview and analytics</p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {sLoading ? (
          Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
        ) : stats ? (
          <>
            <StatCard label="Total Users" value={stats.totalUsers} icon={Users} />
            <StatCard label="Total Notifications" value={stats.totalNotifications} icon={Bell} />
            <StatCard label="Sent Today" value={stats.sentToday} icon={CheckCircle2} color="text-green-500" />
            <StatCard label="Failed Today" value={stats.failedToday} icon={XCircle} color="text-red-400" />
            <StatCard label="Cities Tracked" value={stats.citiesTracked} icon={MapPin} />
            <StatCard label="Active Alerts" value={stats.activeAlerts} icon={Activity} />
          </>
        ) : null}
      </div>

      {/* Notifications by type chart */}
      {stats?.notificationsByType && stats.notificationsByType.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Notifications by Type</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats.notificationsByType} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="type" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Count" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Recent activity */}
      {stats?.recentActivity && stats.recentActivity.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {stats.recentActivity.map((n: any) => (
              <div key={n.id} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                <Badge variant="outline" className="text-xs capitalize shrink-0">{n.channel}</Badge>
                <p className="text-xs text-muted-foreground flex-1 truncate">{n.message}</p>
                <span className="text-xs text-muted-foreground/60 shrink-0">
                  {new Date(n.sentAt).toLocaleString()}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Users table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Registered Users</CardTitle>
        </CardHeader>
        <CardContent>
          {uLoading ? (
            <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>
          ) : !users?.length ? (
            <p className="text-sm text-muted-foreground">No users yet</p>
          ) : (
            <div className="space-y-0">
              {users.map((u) => (
                <div key={u.id} className="flex items-center gap-3 py-2.5 border-b border-border last:border-0">
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{u.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{u.email} · {u.city}</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    {u.isAdmin && <Badge className="text-xs bg-primary/15 text-primary border-primary/20">Admin</Badge>}
                    {u.smsEnabled && <Badge variant="outline" className="text-xs">SMS</Badge>}
                    {u.whatsappEnabled && <Badge variant="outline" className="text-xs">WA</Badge>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
