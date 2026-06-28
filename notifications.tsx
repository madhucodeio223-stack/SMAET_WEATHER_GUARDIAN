import { useState } from "react";
import { useGetNotifications, useSendTestAlert, getGetNotificationsQueryKey } from "@workspace/api-client-react";
import { MessageSquare, CheckCircle2, XCircle, Clock, Send } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";

function StatusBadge({ status }: { status: string }) {
  if (status === "sent") return <Badge className="bg-green-500/15 text-green-500 border-green-500/20 gap-1 text-xs"><CheckCircle2 className="w-3 h-3" />Sent</Badge>;
  if (status === "failed") return <Badge className="bg-red-500/15 text-red-400 border-red-400/20 gap-1 text-xs"><XCircle className="w-3 h-3" />Failed</Badge>;
  return <Badge className="bg-yellow-500/15 text-yellow-500 border-yellow-500/20 gap-1 text-xs"><Clock className="w-3 h-3" />Pending</Badge>;
}

function ChannelBadge({ channel }: { channel: string }) {
  const label = channel === "sms" ? "SMS" : channel === "whatsapp" ? "WhatsApp" : "System";
  return <Badge variant="outline" className="text-xs capitalize">{label}</Badge>;
}

export function Notifications() {
  const qc = useQueryClient();
  const [testChannel, setTestChannel] = useState<"sms" | "whatsapp">("sms");
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState("");

  const { data: notifications, isLoading } = useGetNotifications(
    { limit: 50 },
    { query: { queryKey: getGetNotificationsQueryKey({ limit: 50 }) } }
  );

  const sendTest = useSendTestAlert({
    mutation: {
      onSuccess() {
        setSuccess(`Test ${testChannel.toUpperCase()} sent successfully`);
        setSending(false);
        qc.invalidateQueries({ queryKey: getGetNotificationsQueryKey({ limit: 50 }) });
        setTimeout(() => setSuccess(""), 4000);
      },
      onError() { setSending(false); },
    },
  });

  function handleTest() {
    setSending(true);
    sendTest.mutate({ data: { channel: testChannel, type: "test" } });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">Alert History</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Your SMS and WhatsApp weather notifications</p>
      </div>

      {/* Send test alert */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Send Test Alert</CardTitle>
        </CardHeader>
        <CardContent>
          {success && (
            <div className="mb-3 px-3 py-2 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {success}
            </div>
          )}
          <div className="flex gap-2">
            <Select value={testChannel} onValueChange={(v) => setTestChannel(v as any)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sms">SMS</SelectItem>
                <SelectItem value="whatsapp">WhatsApp</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleTest} disabled={sending} className="gap-1.5">
              <Send className="w-3.5 h-3.5" />
              {sending ? "Sending..." : "Send test"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Requires a phone number in Settings and the corresponding channel enabled.</p>
        </CardContent>
      </Card>

      {/* Notification list */}
      <div className="space-y-2">
        {isLoading
          ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
          : !notifications?.length
            ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <MessageSquare className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-muted-foreground text-sm">No notifications yet</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">Send a test alert or enable alerts in Settings</p>
                </CardContent>
              </Card>
            )
            : notifications.map((n) => (
              <Card key={n.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm text-foreground/90 flex-1 leading-relaxed">{n.message}</p>
                    <StatusBadge status={n.status} />
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <ChannelBadge channel={n.channel} />
                    <Badge variant="outline" className="text-xs capitalize">{n.type.replace("_", " ")}</Badge>
                    <span className="text-xs text-muted-foreground ml-auto">
                      {new Date(n.sentAt).toLocaleString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
      </div>
    </div>
  );
}
