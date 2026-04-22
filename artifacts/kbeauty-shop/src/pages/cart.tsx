import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Link } from "wouter";
import { 
  useGetCart, 
  useUpdateCartItem, 
  useRemoveCartItem, 
  useApplyPromoCode,
  getGetCartQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Minus, Plus, X, ArrowRight, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Cart() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [promoCode, setPromoCode] = useState("");
  
  const { data: cart, isLoading } = useGetCart();
  const updateCartItem = useUpdateCartItem();
  const removeCartItem = useRemoveCartItem();
  const applyPromo = useApplyPromoCode();

  const handleUpdateQuantity = (itemId: number, quantity: number) => {
    if (quantity < 1) return;
    updateCartItem.mutate(
      { itemId, data: { quantity } },
      {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() })
      }
    );
  };

  const handleRemove = (itemId: number) => {
    removeCartItem.mutate(
      { itemId },
      {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() })
      }
    );
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim()) return;
    
    applyPromo.mutate(
      { data: { code: promoCode } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({ title: "Promo code applied" });
          setPromoCode("");
        },
        onError: () => {
          toast({ title: "Invalid promo code", variant: "destructive" });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 md:py-24 max-w-4xl flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 md:py-32 max-w-4xl text-center">
          <h1 className="text-3xl md:text-5xl font-serif font-medium mb-6">Your Ritual is Empty</h1>
          <p className="text-muted-foreground mb-10 text-lg">Let's find the perfect additions to your skincare routine.</p>
          <Button asChild size="lg" className="rounded-none bg-foreground text-background px-8 hover:bg-foreground/90 uppercase tracking-widest text-sm">
            <Link href="/shop">Explore Skincare</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-muted/20 py-8 md:py-12 border-b border-muted">
        <div className="container mx-auto px-4 max-w-5xl">
          <h1 className="text-3xl md:text-4xl font-serif font-medium">Your Cart ({cart.itemCount})</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Line Items */}
          <div className="flex-1 space-y-8">
            {cart.items.map((item) => (
              <div key={item.id} className="flex gap-4 md:gap-6 pb-8 border-b border-muted">
                <Link href={`/shop/${item.slug}`} className="w-24 md:w-32 aspect-[3/4] bg-muted rounded-md overflow-hidden shrink-0">
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                </Link>
                
                <div className="flex-1 flex flex-col">
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">{item.brand}</p>
                      <Link href={`/shop/${item.slug}`} className="font-medium text-sm md:text-base hover:text-primary transition-colors line-clamp-2">
                        {item.name}
                      </Link>
                    </div>
                    <p className="font-medium whitespace-nowrap">${item.price}</p>
                  </div>
                  
                  <div className="mt-auto flex items-end justify-between">
                    <div className="flex items-center border border-input rounded-md h-10 w-28">
                      <button 
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        disabled={updateCartItem.isPending}
                        className="flex-1 h-full flex items-center justify-center hover:bg-muted/50 transition-colors disabled:opacity-50"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <button 
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        disabled={updateCartItem.isPending}
                        className="flex-1 h-full flex items-center justify-center hover:bg-muted/50 transition-colors disabled:opacity-50"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    
                    <button 
                      onClick={() => handleRemove(item.id)}
                      disabled={removeCartItem.isPending}
                      className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 uppercase tracking-wider disabled:opacity-50"
                    >
                      <X className="w-3 h-3" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-96 shrink-0">
            <div className="bg-muted/30 rounded-xl p-6 md:p-8 sticky top-24">
              <h2 className="font-serif text-xl font-medium mb-6">Order Summary</h2>
              
              <div className="space-y-4 text-sm mb-6 pb-6 border-b border-border">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">${cart.subtotal.toFixed(2)}</span>
                </div>
                {cart.discount > 0 && (
                  <div className="flex justify-between text-primary">
                    <span>Discount {cart.promoCode && `(${cart.promoCode})`}</span>
                    <span className="font-medium">-${cart.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  {cart.shipping === 0 ? (
                    <span className="font-medium text-green-600 uppercase tracking-wider text-[10px]">Free</span>
                  ) : (
                    <span className="font-medium">${cart.shipping.toFixed(2)}</span>
                  )}
                </div>
              </div>
              
              <div className="flex justify-between mb-8 items-end">
                <span className="font-medium">Total</span>
                <span className="text-2xl font-serif font-medium">${cart.total.toFixed(2)}</span>
              </div>

              <Button asChild className="w-full h-12 rounded-none uppercase tracking-widest text-sm bg-foreground text-background hover:bg-foreground/90 mb-6">
                <Link href="/checkout">Proceed to Checkout <ArrowRight className="ml-2 w-4 h-4" /></Link>
              </Button>

              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <Input 
                  placeholder="Promo code" 
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="rounded-none bg-white"
                />
                <Button type="submit" variant="outline" className="rounded-none px-6" disabled={!promoCode.trim() || applyPromo.isPending}>
                  Apply
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
