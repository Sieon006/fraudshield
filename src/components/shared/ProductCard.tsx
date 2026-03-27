import { Card, CardContent } from "@/components/ui/card";
import { FraudBadge } from "./FraudBadge";
import { Star, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import type { Tables } from "@/integrations/supabase/types";

interface ProductCardProps {
  product: Tables<"products">;
  index?: number;
  showBuyButton?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, index = 0, showBuyButton = true }) => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
    >
      <Card
        className="glass-card overflow-hidden group cursor-pointer hover:shadow-xl transition-all duration-300"
        onClick={() => navigate(`/product/${product.id}`)}
      >
        <div className="aspect-video bg-muted relative overflow-hidden">
          {product.image_url ? (
            <img src={product.image_url} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <ShoppingCart className="h-12 w-12 opacity-30" />
            </div>
          )}
          <div className="absolute top-3 right-3">
            <FraudBadge score={product.fraud_risk_score} />
          </div>
        </div>
        <CardContent className="p-4">
          <div className="flex justify-between items-start gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-display font-semibold text-base truncate">{product.title}</h3>
              <p className="text-xs text-muted-foreground mt-1 capitalize">{product.category}</p>
            </div>
            <p className="text-lg font-display font-bold text-primary">${Number(product.price).toFixed(2)}</p>
          </div>
          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{product.description}</p>
          {showBuyButton && (
            <Button className="w-full mt-4 gradient-primary text-primary-foreground" size="sm" onClick={(e) => { e.stopPropagation(); navigate(`/product/${product.id}`); }}>
              View Details
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};
