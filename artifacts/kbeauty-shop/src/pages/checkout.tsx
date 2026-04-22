import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useLocation } from "wouter";
import { 
  useGetCart, 
  useCheckout, 
  CheckoutBodyPaymentMethod,
  getGetCartQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2, CreditCard, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const checkoutSchema = z.object({
  email: z.string().email("Invalid email address"),
  shippingName: z.string().min(2, "Name is required"),
  shippingAddress: z.string().min(5, "Address is required"),
  shippingCity: z.string().min(2, "City is required"),
  shippingZip: z.string().min(3, "Zip code is required"),
  shippingCountry: z.string().min(2, "Country is required"),
  phone: z.string().optional(),
  paymentMethod: z.nativeEnum(CheckoutBodyPaymentMethod),
  cardNumber: z.string().optional(),
  cardExp: z.string().optional(),
  cardCvc: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.paymentMethod === CheckoutBodyPaymentMethod.card) {
    if (!data.cardNumber || data.cardNumber.length < 15) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Valid card number required", path: ["cardNumber"] });
    }
    if (!data.cardExp || !/^\d{2}\/\d{2}$/.test(data.cardExp)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "MM/YY format required", path: ["cardExp"] });
    }
    if (!data.cardCvc || data.cardCvc.length < 3) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "CVC required", path: ["cardCvc"] });
    }
  }
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

export default function Checkout() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: cart, isLoading: isLoadingCart } = useGetCart();
  const checkoutMutation = useCheckout();

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      email: "",
      shippingName: "",
      shippingAddress: "",
      shippingCity: "",
      shippingZip: "",
      shippingCountry: "",
      phone: "",
      paymentMethod: CheckoutBodyPaymentMethod.card,
      cardNumber: "",
      cardExp: "",
      cardCvc: "",
    }
  });

  const paymentMethod = form.watch("paymentMethod");

  const cartIsEmpty = !cart || cart.items.length === 0;

  useEffect(() => {
    if (cartIsEmpty && !isLoadingCart) {
      setLocation("/cart");
    }
  }, [cartIsEmpty, isLoadingCart, setLocation]);

  if (isLoadingCart) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (cartIsEmpty) {
    return null;
  }

  const onSubmit = (data: CheckoutValues) => {
    checkoutMutation.mutate(
      {
        data: {
          email: data.email,
          shippingName: data.shippingName,
          shippingAddress: data.shippingAddress,
          shippingCity: data.shippingCity,
          shippingZip: data.shippingZip,
          shippingCountry: data.shippingCountry,
          phone: data.phone || undefined,
          paymentMethod: data.paymentMethod,
          cardLast4: data.paymentMethod === "card" && data.cardNumber ? data.cardNumber.slice(-4) : undefined,
        }
      },
      {
        onSuccess: (order) => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          setLocation(`/order/${order.orderNumber}/confirmation`);
        },
        onError: () => {
          toast({ title: "Checkout failed", description: "Please try again later.", variant: "destructive" });
        }
      }
    );
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <h1 className="text-3xl md:text-4xl font-serif font-medium mb-12">Checkout</h1>
        
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-20">
          <div className="flex-1">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
                
                {/* Contact Info */}
                <div className="space-y-6">
                  <h2 className="font-serif text-xl border-b border-border pb-2">Contact Information</h2>
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input placeholder="you@example.com" type="email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Shipping Info */}
                <div className="space-y-6">
                  <h2 className="font-serif text-xl border-b border-border pb-2">Shipping Address</h2>
                  
                  <FormField
                    control={form.control}
                    name="shippingName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Jane Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="shippingAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address</FormLabel>
                        <FormControl>
                          <Input placeholder="123 Main St" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="shippingCity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl>
                            <Input placeholder="New York" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="shippingZip"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ZIP / Postal Code</FormLabel>
                          <FormControl>
                            <Input placeholder="10001" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="shippingCountry"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Country</FormLabel>
                          <FormControl>
                            <Input placeholder="United States" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="+1 (555) 000-0000" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Payment Info */}
                <div className="space-y-6">
                  <h2 className="font-serif text-xl border-b border-border pb-2">Payment</h2>
                  
                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex flex-col space-y-2"
                          >
                            <FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 hover:bg-muted/50 transition-colors">
                              <FormControl>
                                <RadioGroupItem value="card" />
                              </FormControl>
                              <FormLabel className="font-normal flex flex-1 items-center justify-between cursor-pointer">
                                <span>Credit / Debit Card</span>
                                <CreditCard className="h-4 w-4 text-muted-foreground" />
                              </FormLabel>
                            </FormItem>
                            
                            <FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 hover:bg-muted/50 transition-colors">
                              <FormControl>
                                <RadioGroupItem value="paypal" />
                              </FormControl>
                              <FormLabel className="font-normal flex-1 cursor-pointer">PayPal</FormLabel>
                            </FormItem>
                            
                            <FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 hover:bg-muted/50 transition-colors">
                              <FormControl>
                                <RadioGroupItem value="kakaopay" />
                              </FormControl>
                              <FormLabel className="font-normal flex-1 cursor-pointer">KakaoPay</FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {paymentMethod === "card" && (
                    <div className="bg-muted/30 p-4 rounded-md space-y-4 border border-border">
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                        <span className="flex items-center gap-1"><Lock className="w-3 h-3" /> Secure encrypted payment</span>
                      </div>
                      <FormField
                        control={form.control}
                        name="cardNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input placeholder="Card Number" {...field} className="bg-white" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="cardExp"
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Input placeholder="MM/YY" {...field} className="bg-white" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="cardCvc"
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Input placeholder="CVC" {...field} className="bg-white" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-14 text-base rounded-none uppercase tracking-widest bg-foreground text-background hover:bg-foreground/90"
                  disabled={checkoutMutation.isPending}
                >
                  {checkoutMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : `Pay $${cart.total.toFixed(2)}`}
                </Button>
              </form>
            </Form>
          </div>

          <div className="w-full lg:w-96 shrink-0">
            <div className="bg-muted/30 rounded-xl p-6 sticky top-24 border border-border">
              <h3 className="font-serif text-lg font-medium mb-6">Order Summary</h3>
              
              <div className="space-y-4 mb-6 pb-6 border-b border-border max-h-[40vh] overflow-y-auto pr-2">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="relative w-16 h-20 bg-muted rounded overflow-hidden shrink-0">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                      <span className="absolute -top-1 -right-1 bg-foreground text-background text-[10px] w-4 h-4 flex items-center justify-center rounded-full">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">{item.brand}</p>
                      <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                      <p className="text-sm mt-1">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 text-sm mb-6">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${cart.subtotal.toFixed(2)}</span>
                </div>
                {cart.discount > 0 && (
                  <div className="flex justify-between text-primary">
                    <span>Discount {cart.promoCode && `(${cart.promoCode})`}</span>
                    <span>-${cart.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  {cart.shipping === 0 ? (
                    <span className="text-green-600 uppercase tracking-wider text-[10px] font-medium">Free</span>
                  ) : (
                    <span>${cart.shipping.toFixed(2)}</span>
                  )}
                </div>
              </div>
              
              <div className="flex justify-between items-end border-t border-border pt-4">
                <span className="font-medium text-base">Total</span>
                <span className="text-2xl font-serif font-medium">${cart.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
