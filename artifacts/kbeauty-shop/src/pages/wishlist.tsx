import { Layout } from "@/components/layout/Layout";
import { ProductCard } from "@/components/product/ProductCard";
import { useListWishlist } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Heart } from "lucide-react";

export default function Wishlist() {
  const { data, isLoading } = useListWishlist();

  return (
    <Layout>
      <div className="bg-muted/30 py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex items-center gap-3 mb-2">
            <Heart className="h-6 w-6 text-primary" />
            <h1 className="text-3xl md:text-4xl font-serif font-medium">
              Your Wishlist
            </h1>
          </div>
          <p className="text-muted-foreground">
            Save the products that catch your eye and come back when you're ready.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-6xl">
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] bg-muted/50 rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : data && data.items.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
            {data.items.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24">
            <Heart className="w-12 h-12 text-muted-foreground/40 mx-auto mb-6" />
            <h2 className="font-serif text-2xl mb-2">Nothing saved yet</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Tap the heart on any product to save it here for later.
            </p>
            <Button asChild size="lg" className="rounded-none uppercase tracking-widest text-xs">
              <Link href="/shop">Discover Products</Link>
            </Button>
          </div>
        )}
      </div>
    </Layout>
  );
}
