import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/shared/StatCard";
import { Users, ShoppingBag, AlertTriangle, TrendingUp, Shield, Activity } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FraudBadge } from "@/components/shared/FraudBadge";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

const CHART_COLORS = ["hsl(152, 60%, 42%)", "hsl(38, 92%, 50%)", "hsl(0, 72%, 51%)", "hsl(260, 70%, 58%)"];

const AdminDashboard = () => {
  const { data: users = [] } = useQuery({
    queryKey: ["admin-profiles"],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*");
      return data || [];
    },
  });

  const { data: products = [] } = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data } = await supabase.from("products").select("*");
      return data || [];
    },
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ["admin-transactions"],
    queryFn: async () => {
      const { data } = await supabase.from("transactions").select("*, products(title)");
      return data || [];
    },
  });

  const { data: fraudLogs = [] } = useQuery({
    queryKey: ["admin-fraud-logs"],
    queryFn: async () => {
      const { data } = await supabase.from("fraud_logs").select("*").order("created_at", { ascending: false }).limit(10);
      return data || [];
    },
  });

  const flaggedUsers = users.filter((u) => u.is_flagged).length;
  const flaggedProducts = products.filter((p) => p.is_flagged).length;
  const totalRevenue = transactions.filter((t) => t.status === "completed").reduce((s, t) => s + Number(t.amount), 0);

  const riskDistribution = [
    { name: "Low", value: products.filter((p) => p.fraud_risk_score <= 30).length },
    { name: "Medium", value: products.filter((p) => p.fraud_risk_score > 30 && p.fraud_risk_score <= 65).length },
    { name: "High", value: products.filter((p) => p.fraud_risk_score > 65).length },
  ];

  // Mock trend data for charts
  const trendData = [
    { month: "Jan", fraud: 12, transactions: 45 },
    { month: "Feb", fraud: 19, transactions: 52 },
    { month: "Mar", fraud: 8, transactions: 67 },
    { month: "Apr", fraud: 25, transactions: 78 },
    { month: "May", fraud: 15, transactions: 90 },
    { month: "Jun", fraud: 22, transactions: 85 },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" /> Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">Monitor marketplace security and fraud activity</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Users" value={users.length} icon={Users} color="primary" delay={0} trend={12} />
          <StatCard title="Active Listings" value={products.length} icon={ShoppingBag} color="accent" delay={100} trend={8} />
          <StatCard title="Flagged Items" value={flaggedProducts + flaggedUsers} icon={AlertTriangle} color="danger" delay={200} trend={-5} />
          <StatCard title="Revenue" value={totalRevenue} prefix="$" icon={TrendingUp} color="success" delay={300} trend={15} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Fraud Trends Chart */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="lg:col-span-2">
            <Card className="glass-card h-full">
              <CardHeader>
                <CardTitle className="font-display flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" /> Fraud Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="fraudGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="txGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(230, 80%, 55%)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(230, 80%, 55%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-20" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 8px 32px rgba(0,0,0,0.12)" }} />
                    <Area type="monotone" dataKey="transactions" stroke="hsl(230, 80%, 55%)" fill="url(#txGradient)" strokeWidth={2} name="Transactions" />
                    <Area type="monotone" dataKey="fraud" stroke="hsl(0, 72%, 51%)" fill="url(#fraudGradient)" strokeWidth={2} name="Fraud Cases" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Risk Distribution */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            <Card className="glass-card h-full">
              <CardHeader>
                <CardTitle className="font-display">Risk Distribution</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-center">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={riskDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {riskDistribution.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
              <CardContent className="pt-0">
                <div className="flex justify-center gap-4 text-xs">
                  {riskDistribution.map((d, i) => (
                    <div key={d.name} className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: CHART_COLORS[i] }} />
                      <span>{d.name}: {d.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Recent Fraud Logs */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-danger" /> Recent Fraud Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              {fraudLogs.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No fraud alerts recorded yet.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Severity</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fraudLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="font-medium capitalize">{log.type}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={
                            log.severity === "critical" ? "bg-danger/15 text-danger border-danger/30" :
                            log.severity === "high" ? "bg-danger/10 text-danger border-danger/20" :
                            log.severity === "medium" ? "bg-warning/15 text-warning border-warning/30" :
                            "bg-success/15 text-success border-success/30"
                          }>
                            {log.severity}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{log.description}</TableCell>
                        <TableCell>
                          <Badge variant={log.is_resolved ? "default" : "destructive"}>
                            {log.is_resolved ? "Resolved" : "Open"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{format(new Date(log.created_at), "MMM d, HH:mm")}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
