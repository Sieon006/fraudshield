import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";

const AdminFraud = () => {
  const queryClient = useQueryClient();

  const { data: logs = [] } = useQuery({
    queryKey: ["fraud-logs-all"],
    queryFn: async () => {
      const { data } = await supabase.from("fraud_logs").select("*").order("created_at", { ascending: false });
      return data || [];
    },
  });

  const resolve = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("fraud_logs").update({ is_resolved: true }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fraud-logs-all"] });
      toast({ title: "Fraud log resolved" });
    },
  });

  const openCount = logs.filter((l) => !l.is_resolved).length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-3xl font-bold flex items-center gap-2">
            <AlertTriangle className="h-8 w-8 text-danger" /> Fraud Monitor
          </h1>
          <Badge variant="destructive" className="text-lg px-4 py-1">{openCount} Open</Badge>
        </div>
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="font-display">All Fraud Logs</CardTitle>
          </CardHeader>
          <CardContent>
            {logs.length === 0 ? (
              <p className="text-muted-foreground text-center py-12">No fraud logs yet. The system is secure! 🛡️</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-medium capitalize">{log.type}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={
                          log.severity === "critical" ? "bg-danger/15 text-danger border-danger/30" :
                          log.severity === "high" ? "bg-danger/10 text-danger border-danger/20" :
                          log.severity === "medium" ? "bg-warning/15 text-warning border-warning/30" :
                          "bg-success/15 text-success border-success/30"
                        }>{log.severity}</Badge>
                      </TableCell>
                      <TableCell className="max-w-sm truncate">{log.description}</TableCell>
                      <TableCell>
                        {log.is_resolved ? (
                          <Badge variant="outline" className="bg-success/15 text-success border-success/30"><CheckCircle className="h-3 w-3 mr-1" />Resolved</Badge>
                        ) : (
                          <Badge variant="destructive">Open</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{format(new Date(log.created_at), "MMM d, HH:mm")}</TableCell>
                      <TableCell>
                        {!log.is_resolved && (
                          <Button variant="ghost" size="sm" className="text-success" onClick={() => resolve.mutate(log.id)}>
                            Resolve
                          </Button>
                        )}
                      </TableCell>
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

export default AdminFraud;
