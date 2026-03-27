import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/shared/StatCard";
import { ProductCard } from "@/components/shared/ProductCard";
import { ShoppingBag, Package, CreditCard, Shield } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";

const BuyerDashboard = () => {
  const { user } = useAuth();

  const { data: products = [] } = useQuery({
    queryKey: ["products-active"],
    queryFn: async () => {
      const { data } = await supabase.from("products").select("*").eq("status", "active").order("created_at", { ascending: false }).limit(8);
      return data || [];
    },
  });

  const { data: orders = [] } = useQuery({
    queryKey: ["buyer-orders", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase.from("transactions").select("*").eq("buyer_id", user.id).order("created_at", { ascending: false });
      return data || [];
    },
    enabled: !!user,
  });

  const completedOrders = orders.filter((o) => o.status === "completed").length;
  const totalSpent = orders.reduce((sum, o) => sum + Number(o.amount), 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Marketplace</h1>
          <p className="text-muted-foreground mt-1">Browse products and shop securely</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Products Available" value={products.length} icon={ShoppingBag} color="primary" delay={0} />
          <StatCard title="My Orders" value={orders.length} icon={Package} color="accent" delay={100} />
          <StatCard title="Completed" value={completedOrders} icon={CreditCard} color="success" delay={200} />
          <StatCard title="Total Spent" value={totalSpent} prefix="$" icon={CreditCard} color="warning" delay={300} />
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" /> Featured Products
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {products.length === 0 ? (
                  <p className="text-muted-foreground col-span-full text-center py-12">No products listed yet. Check back soon!</p>
                ) : (
                  products.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default BuyerDashboard;
