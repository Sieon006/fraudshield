import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from "recharts";
import { motion } from "framer-motion";

const AdminAnalytics = () => {
  const { data: products = [] } = useQuery({
    queryKey: ["analytics-products"],
    queryFn: async () => {
      const { data } = await supabase.from("products").select("category, fraud_risk_score, created_at");
      return data || [];
    },
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ["analytics-transactions"],
    queryFn: async () => {
      const { data } = await supabase.from("transactions").select("amount, status, fraud_risk_score, created_at");
      return data || [];
    },
  });

  const categoryData = Object.entries(
    products.reduce((acc: Record<string, { count: number; flagged: number }>, p) => {
      if (!acc[p.category]) acc[p.category] = { count: 0, flagged: 0 };
      acc[p.category].count++;
      if (p.fraud_risk_score > 65) acc[p.category].flagged++;
      return acc;
    }, {})
  ).map(([name, data]) => ({ name, ...data }));

  // Mock monthly data
  const monthlyData = [
    { month: "Jan", revenue: 4500, fraudCases: 3 },
    { month: "Feb", revenue: 6200, fraudCases: 7 },
    { month: "Mar", revenue: 8100, fraudCases: 2 },
    { month: "Apr", revenue: 7300, fraudCases: 9 },
    { month: "May", revenue: 9500, fraudCases: 4 },
    { month: "Jun", revenue: 11200, fraudCases: 6 },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="font-display text-3xl font-bold flex items-center gap-2">
          <BarChart3 className="h-8 w-8 text-primary" /> Analytics
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="font-display">Revenue Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-20" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip contentStyle={{ borderRadius: "12px", border: "none" }} />
                    <Line type="monotone" dataKey="revenue" stroke="hsl(230, 80%, 55%)" strokeWidth={3} dot={{ r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="font-display">Products by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-20" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip contentStyle={{ borderRadius: "12px", border: "none" }} />
                    <Bar dataKey="count" fill="hsl(230, 80%, 55%)" radius={[6, 6, 0, 0]} name="Total" />
                    <Bar dataKey="flagged" fill="hsl(0, 72%, 51%)" radius={[6, 6, 0, 0]} name="Flagged" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-2">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="font-display">Fraud Cases Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-20" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip contentStyle={{ borderRadius: "12px", border: "none" }} />
                    <Bar dataKey="fraudCases" fill="hsl(0, 72%, 51%)" radius={[6, 6, 0, 0]} name="Fraud Cases" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminAnalytics;
