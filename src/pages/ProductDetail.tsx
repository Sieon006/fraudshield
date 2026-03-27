import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FraudBadge } from "@/components/shared/FraudBadge";
import { ArrowLeft, ShoppingCart, Star, User } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const queryClient = useQueryClient();
  const [review, setReview] = useState("");
  const [rating, setRating] = useState(5);

  const { data: product } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const { data } = await supabase.from("products").select("*").eq("id", id!).single();
      return data;
    },
    enabled: !!id,
  });

  const { data: seller } = useQuery({
    queryKey: ["seller-profile", product?.seller_id],
    queryFn: async () => {
      if (!product) return null;
      const { data } = await supabase.from("profiles").select("*").eq("user_id", product.seller_id).single();
      return data;
    },
    enabled: !!product,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["product-reviews", id],
    queryFn: async () => {
      const { data } = await supabase.from("reviews").select("*, profiles:reviewer_id(full_name)").eq("product_id", id!).order("created_at", { ascending: false });
      return data || [];
    },
    enabled: !!id,
  });

  const purchase = useMutation({
    mutationFn: async () => {
      if (!user || !product) throw new Error("Missing data");
      const { error } = await supabase.from("transactions").insert({
        buyer_id: user.id,
        seller_id: product.seller_id,
        product_id: product.id,
        amount: product.price,
        fraud_risk_score: Math.min(product.fraud_risk_score + Math.floor(Math.random() * 15), 100),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Purchase successful! 🎉", description: "Your order has been placed." });
      queryClient.invalidateQueries({ queryKey: ["buyer-orders"] });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const submitReview = useMutation({
    mutationFn: async () => {
      if (!user || !product) throw new Error("Missing data");
      const { error } = await supabase.from("reviews").insert({
        reviewer_id: user.id,
        product_id: product.id,
        seller_id: product.seller_id,
        rating,
        comment: review,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setReview("");
      queryClient.invalidateQueries({ queryKey: ["product-reviews"] });
      toast({ title: "Review submitted!" });
    },
  });

  if (!product) return <DashboardLayout><p className="text-center py-20 text-muted-foreground">Loading...</p></DashboardLayout>;

  const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : "N/A";

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <Button variant="ghost" onClick={() => navigate(-1)} className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="aspect-square bg-muted rounded-xl flex items-center justify-center overflow-hidden">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
                  ) : (
                    <ShoppingCart className="h-20 w-20 text-muted-foreground/30" />
                  )}
                </div>
                <div className="space-y-4">
                  <div>
                    <FraudBadge score={product.fraud_risk_score} className="mb-2" />
                    <h1 className="font-display text-3xl font-bold">{product.title}</h1>
                    <p className="text-muted-foreground capitalize mt-1">{product.category}</p>
                  </div>
                  <p className="text-4xl font-display font-bold text-primary">${Number(product.price).toFixed(2)}</p>
                  <p className="text-muted-foreground leading-relaxed">{product.description}</p>

                  {seller && (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                      <div className="p-2 rounded-full bg-primary/10"><User className="h-4 w-4 text-primary" /></div>
                      <div>
                        <p className="font-medium text-sm">{seller.full_name || "Seller"}</p>
                        <p className="text-xs text-muted-foreground">Trust Score: {seller.trust_score}/100</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-warning fill-warning" />
                    <span className="font-semibold">{avgRating}</span>
                    <span className="text-muted-foreground text-sm">({reviews.length} reviews)</span>
                  </div>

                  {role === "buyer" && (
                    <Button
                      className="w-full gradient-primary text-primary-foreground"
                      size="lg"
                      onClick={() => purchase.mutate()}
                      disabled={purchase.isPending || product.seller_id === user?.id}
                    >
                      <ShoppingCart className="mr-2 h-5 w-5" />
                      {purchase.isPending ? "Processing..." : "Buy Now"}
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Reviews */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <Star className="h-5 w-5 text-warning" /> Reviews ({reviews.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {role === "buyer" && (
              <div className="space-y-3 p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Rating:</span>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button key={s} onClick={() => setRating(s)}>
                      <Star className={`h-5 w-5 ${s <= rating ? "text-warning fill-warning" : "text-muted-foreground"}`} />
                    </button>
                  ))}
                </div>
                <Textarea value={review} onChange={(e) => setReview(e.target.value)} placeholder="Write your review..." rows={2} />
                <Button size="sm" onClick={() => submitReview.mutate()} disabled={submitReview.isPending || !review}>
                  Submit Review
                </Button>
              </div>
            )}
            {reviews.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No reviews yet.</p>
            ) : (
              reviews.map((r: any) => (
                <div key={r.id} className="p-4 rounded-lg border space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{r.profiles?.full_name || "Anonymous"}</span>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className={`h-3 w-3 ${s <= r.rating ? "text-warning fill-warning" : "text-muted-foreground"}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{r.comment}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default ProductDetail;
