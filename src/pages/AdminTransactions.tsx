import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FraudBadge } from "@/components/shared/FraudBadge";
import { FileText } from "lucide-react";
import { format } from "date-fns";

const AdminTransactions = () => {
  const { data: transactions = [] } = useQuery({
    queryKey: ["admin-all-transactions"],
    queryFn: async () => {
      const { data } = await supabase.from("transactions").select("*, products(title)").order("created_at", { ascending: false });
      return data || [];
    },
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
          <FileText className="h-8 w-8 text-primary" /> All Transactions
        </h1>
        <Card className="glass-card">
          <CardContent className="pt-6">
            {transactions.length === 0 ? (
              <p className="text-muted-foreground text-center py-12">No transactions yet.</p>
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
                  {transactions.map((tx: any) => (
                    <TableRow key={tx.id}>
                      <TableCell className="font-medium">{tx.products?.title || "Unknown"}</TableCell>
                      <TableCell>${Number(tx.amount).toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusColor[tx.status] || ""}>{tx.status}</Badge>
                      </TableCell>
                      <TableCell><FraudBadge score={tx.fraud_risk_score} /></TableCell>
                      <TableCell className="text-muted-foreground">{format(new Date(tx.created_at), "MMM d, yyyy HH:mm")}</TableCell>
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

export default AdminTransactions;
