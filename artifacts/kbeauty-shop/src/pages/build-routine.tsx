import { useMemo, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import {
  useListProducts,
  useAddCartItem,
  getGetCartQueryKey,
  Product,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Check, Plus, Sparkles, ShoppingBag, Loader2, X } from "lucide-react";
import { Link, useLocation } from "wouter";

const ROUTINE_STEPS = [
  { key: "cleansers", label: "Cleanse", desc: "Wash away the day" },
  { key: "toners-essences", label: "Tone", desc: "Prep & balance" },
  { key: "serums", label: "Treat", desc: "Target your concerns" },
  { key: "moisturizers", label: "Moisturize", desc: "Lock in hydration" },
  { key: "sunscreens", label: "Protect", desc: "Daily SPF" },
];

export default function BuildRoutine() {
  const { data: productsData } = useListProducts();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const addItem = useAddCartItem();

  // selectedByStep[stepKey] = productId | undefined
  const [selected, setSelected] = useState<Record<string, number | undefined>>(
    {},
  );

  const productMap = useMemo(() => {
    const m = new Map<number, Product>();
    (productsData?.items ?? []).forEach((p) => m.set(p.id, p));
    return m;
  }, [productsData]);

  const productsByCategory = useMemo(() => {
    const map: Record<string, Product[]> = {};
    for (const step of ROUTINE_STEPS) {
      map[step.key] = (productsData?.items ?? []).filter(
        (p) => p.categorySlug === step.key,
      );
    }
    return map;
  }, [productsData]);

  const selectedItems = ROUTINE_STEPS.map((s) => ({
    step: s,
    product: selected[s.key] ? productMap.get(selected[s.key]!) : undefined,
  })).filter((x) => x.product);

  const subtotal = selectedItems.reduce(
    (s, i) => s + (i.product?.price ?? 0),
    0,
  );
  const count = selectedItems.length;
  const discountPct = count >= 5 ? 0.15 : count >= 3 ? 0.1 : 0;
  const discount = +(subtotal * discountPct).toFixed(2);
  const total = +(subtotal - discount).toFixed(2);
  const nextStepBenefit =
    count < 3
      ? `Add ${3 - count} more to unlock 10% off`
      : count < 5
        ? `Add ${5 - count} more to unlock 15% off`
        : "Maximum bundle savings unlocked!";

  const select = (stepKey: string, productId: number) => {
    setSelected((prev) => ({
      ...prev,
      [stepKey]: prev[stepKey] === productId ? undefined : productId,
    }));
  };

  const addAllToCart = async () => {
    if (selectedItems.length === 0) return;
    try {
      for (const item of selectedItems) {
        await addItem.mutateAsync({
          data: { productId: item.product!.id, quantity: 1 },
        });
      }
      await queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      toast({
        description: `Added ${selectedItems.length} items to your cart`,
      });
      setLocation("/cart");
    } catch {
      toast({
        description: "Could not add bundle to cart",
        variant: "destructive",
      });
    }
  };

  return (
    <Layout>
      <div className="bg-gradient-to-b from-primary/5 to-background py-16">
        <div className="container mx-auto px-4 max-w-5xl text-center">
          <Sparkles className="w-8 h-8 text-primary mx-auto mb-4" />
          <h1 className="font-serif text-4xl md:text-5xl font-medium mb-3">
            Build Your Routine
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Pick a product for each step. Bundle 3 for 10% off, 5 for 15% off — applied automatically at checkout.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="grid lg:grid-cols-[1fr_360px] gap-10">
          <div className="space-y-12">
            {ROUTINE_STEPS.map((step, idx) => {
              const items = productsByCategory[step.key] ?? [];
              const sel = selected[step.key];
              return (
                <section key={step.key} data-testid={`section-step-${step.key}`}>
                  <div className="flex items-center gap-3 mb-1">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 ${
                        sel
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-muted-foreground border-border"
                      }`}
                    >
                      {sel ? <Check className="w-4 h-4" /> : idx + 1}
                    </div>
                    <h2 className="font-serif text-2xl">{step.label}</h2>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4 ml-11">
                    {step.desc}
                  </p>
                  {items.length === 0 ? (
                    <div className="ml-11 text-sm text-muted-foreground italic">
                      No products in this step yet.
                    </div>
                  ) : (
                    <div className="ml-11 grid grid-cols-2 md:grid-cols-3 gap-4">
                      {items.slice(0, 3).map((p) => {
                        const active = sel === p.id;
                        return (
                          <button
                            key={p.id}
                            onClick={() => select(step.key, p.id)}
                            data-testid={`button-select-${p.id}`}
                            className={`text-left border-2 rounded-lg p-3 transition-all hover:border-primary ${
                              active
                                ? "border-primary bg-primary/5"
                                : "border-border"
                            }`}
                          >
                            <div className="aspect-square bg-muted/30 rounded overflow-hidden mb-3 relative">
                              <img
                                src={p.imageUrl}
                                alt={p.name}
                                className="w-full h-full object-cover"
                              />
                              {active && (
                                <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                                  <div className="bg-primary rounded-full p-1.5">
                                    <Check className="w-4 h-4 text-primary-foreground" />
                                  </div>
                                </div>
                              )}
                            </div>
                            <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
                              {p.brand}
                            </p>
                            <p className="text-sm font-medium line-clamp-2 mb-2 leading-snug">
                              {p.name}
                            </p>
                            <p className="text-sm font-medium">${p.price}</p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          {/* Summary */}
          <div>
            <Card className="p-6 sticky top-24 border-border/60">
              <h3 className="font-serif text-xl mb-4">Your Bundle</h3>
              {selectedItems.length === 0 ? (
                <p className="text-sm text-muted-foreground py-6 text-center border border-dashed rounded">
                  Select products to start building.
                </p>
              ) : (
                <div className="space-y-3 mb-5">
                  {selectedItems.map(({ step, product }) => (
                    <div
                      key={step.key}
                      className="flex items-center gap-3 text-sm"
                    >
                      <div className="w-12 h-12 bg-muted/30 rounded overflow-hidden shrink-0">
                        <img
                          src={product!.imageUrl}
                          alt={product!.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                          {step.label}
                        </p>
                        <p className="line-clamp-1 font-medium">
                          {product!.name}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">${product!.price}</span>
                        <button
                          onClick={() => select(step.key, product!.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-primary">
                    <span>Bundle discount ({Math.round(discountPct * 100)}%)</span>
                    <span>−${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-medium text-base pt-2 border-t">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <p className="text-xs text-muted-foreground italic pt-2">
                  {nextStepBenefit}
                </p>
              </div>

              <Button
                size="lg"
                className="w-full mt-5 rounded-none uppercase tracking-widest text-xs"
                disabled={selectedItems.length === 0 || addItem.isPending}
                onClick={addAllToCart}
                data-testid="button-add-bundle-cart"
              >
                {addItem.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    Add Bundle to Cart
                  </>
                )}
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
