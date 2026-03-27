import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Check, AlertTriangle, ShoppingCart, Shield, Info } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

const iconMap: Record<string, React.ReactNode> = {
  fraud_alert: <AlertTriangle className="h-5 w-5 text-danger" />,
  transaction_update: <ShoppingCart className="h-5 w-5 text-primary" />,
  account_warning: <Shield className="h-5 w-5 text-warning" />,
  system_message: <Info className="h-5 w-5 text-muted-foreground" />,
};

const Notifications = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase.from("notifications").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      return data || [];
    },
    enabled: !!user,
  });

  const markRead = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const markAllRead = useMutation({
    mutationFn: async () => {
      if (!user) return;
      await supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id).eq("is_read", false);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const unread = notifications.filter((n) => !n.is_read).length;

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-3xl">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-3xl font-bold flex items-center gap-2">
            <Bell className="h-8 w-8 text-primary" /> Notifications
            {unread > 0 && <Badge variant="destructive">{unread} new</Badge>}
          </h1>
          {unread > 0 && (
            <Button variant="outline" size="sm" onClick={() => markAllRead.mutate()}>
              <Check className="h-4 w-4 mr-1" /> Mark all read
            </Button>
          )}
        </div>
        {notifications.length === 0 ? (
          <Card className="glass-card">
            <CardContent className="py-16 text-center">
              <Bell className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">No notifications yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {notifications.map((n, i) => (
              <motion.div key={n.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className={`glass-card cursor-pointer transition-all hover:shadow-lg ${!n.is_read ? "border-primary/30" : "opacity-70"}`}
                  onClick={() => !n.is_read && markRead.mutate(n.id)}>
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className="mt-0.5">{iconMap[n.type] || iconMap.system_message}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-sm">{n.title}</h3>
                        {!n.is_read && <div className="w-2 h-2 rounded-full bg-primary" />}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{n.message}</p>
                      <p className="text-xs text-muted-foreground mt-2">{format(new Date(n.created_at), "MMM d, yyyy HH:mm")}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Notifications;
