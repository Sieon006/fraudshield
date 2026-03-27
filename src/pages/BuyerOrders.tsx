import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FraudBadge } from "@/components/shared/FraudBadge";
import { Package } from "lucide-react";
import { format } from "date-fns";

const BuyerOrders = () => {
  const { user } = useAuth();

  const { data: orders = [] } = useQuery({
    queryKey: ["buyer-orders-detail", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase
        .from("transactions")
        .select("*, products(title)")
        .eq("buyer_id", user.id)
        .order("created_at", { ascending: false });
      return data || [];
    },
    enabled: !!user,
  });

  const statusColor: Record<string, string> = {
    pending: "bg-warning/15 text-warning border-warning/30",
    completed: "bg-success/15 text-success border-success/30",
    cancelled: "bg-muted text-muted-foreground border-border",
    flagged: "bg-danger/15 text-danger border-danger/30",
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="font-display text-3xl font-bold flex items-center gap-2">
          <Package className="h-8 w-8 text-primary" /> My Orders
        </h1>
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="font-display">Order History</CardTitle>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <p className="text-muted-foreground text-center py-12">No orders yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Fraud Score</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order: any) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.products?.title || "Unknown"}</TableCell>
                      <TableCell>${Number(order.amount).toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusColor[order.status] || ""}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell><FraudBadge score={order.fraud_risk_score} /></TableCell>
                      <TableCell className="text-muted-foreground">{format(new Date(order.created_at), "MMM d, yyyy")}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default BuyerOrders;
