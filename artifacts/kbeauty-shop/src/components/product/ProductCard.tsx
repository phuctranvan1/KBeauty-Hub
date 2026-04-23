import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { motion } from "framer-motion";
import { WishlistButton } from "@/components/product/WishlistButton";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link href={`/shop/${product.slug}`}>
        <Card className="h-full border-none shadow-none bg-transparent group cursor-pointer flex flex-col">
          <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-white mb-4 border border-muted/30">
            <img 
              src={product.imageUrl} 
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {product.badge && (
              <Badge className="absolute top-2 left-2 bg-white text-black hover:bg-white/90 rounded-sm font-normal text-xs uppercase tracking-wider px-2">
                {product.badge}
              </Badge>
            )}
            {product.isBestseller && !product.badge && (
              <Badge className="absolute top-2 left-2 bg-white text-black hover:bg-white/90 rounded-sm font-normal text-xs uppercase tracking-wider px-2">
                Bestseller
              </Badge>
            )}
            {product.isNew && !product.badge && !product.isBestseller && (
              <Badge className="absolute top-2 left-2 bg-white text-black hover:bg-white/90 rounded-sm font-normal text-xs uppercase tracking-wider px-2">
                New
              </Badge>
            )}
            
            <WishlistButton
              productId={product.id}
              className="absolute top-2 right-2"
              size="md"
            />

            <div className="absolute inset-x-0 bottom-0 p-4 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
              <div className="bg-white/90 backdrop-blur text-black text-center py-2 text-sm font-medium rounded-sm uppercase tracking-widest">
                Quick View
              </div>
            </div>
          </div>
          <CardContent className="p-0 flex flex-col flex-1">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1.5">{product.brand}</p>
            <h3 className="font-medium text-sm line-clamp-2 leading-snug group-hover:text-primary transition-colors flex-1">{product.name}</h3>
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">${product.price}</span>
                {product.compareAtPrice && (
                  <span className="text-xs text-muted-foreground line-through">${product.compareAtPrice}</span>
                )}
              </div>
              <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <Star className="w-3 h-3 fill-primary text-primary" />
                <span>{product.rating}</span>
                <span>({product.reviewCount})</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
