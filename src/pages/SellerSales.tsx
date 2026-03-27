import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FraudBadge } from "@/components/shared/FraudBadge";
import { TrendingUp } from "lucide-react";
import { format } from "date-fns";

const SellerSales = () => {
  const { user } = useAuth();

  const { data: sales = [] } = useQuery({
    queryKey: ["seller-sales-detail", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase
        .from("transactions")
        .select("*, products(title)")
        .eq("seller_id", user.id)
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
          <TrendingUp className="h-8 w-8 text-primary" /> Sales History
        </h1>
        <Card className="glass-card">
          <CardContent className="pt-6">
            {sales.length === 0 ? (
              <p className="text-muted-foreground text-center py-12">No sales yet.</p>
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
                  {sales.map((sale: any) => (
                    <TableRow key={sale.id}>
                      <TableCell className="font-medium">{sale.products?.title || "Unknown"}</TableCell>
                      <TableCell>${Number(sale.amount).toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusColor[sale.status] || ""}>{sale.status}</Badge>
                      </TableCell>
                      <TableCell><FraudBadge score={sale.fraud_risk_score} /></TableCell>
                      <TableCell className="text-muted-foreground">{format(new Date(sale.created_at), "MMM d, yyyy")}</TableCell>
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

export default SellerSales;
