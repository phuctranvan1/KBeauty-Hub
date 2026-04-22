import { Layout } from "@/components/layout/Layout";
import { useRoute, Link } from "wouter";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Package, ArrowRight, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function Confirmation() {
  const [, params] = useRoute("/order/:orderNumber/confirmation");
  const orderNumber = params?.orderNumber || "";

  const { data: order, isLoading } = useGetOrder(orderNumber, {
    query: { enabled: !!orderNumber, queryKey: getGetOrderQueryKey(orderNumber) }
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!order) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-32 text-center">
          <h1 className="text-2xl font-serif mb-4">Order not found</h1>
          <Button asChild variant="outline">
            <Link href="/">Return to Home</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-muted/30 py-16 md:py-24 border-b border-border">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <div className="mx-auto w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-medium mb-4">Thank you for your order</h1>
          <p className="text-muted-foreground text-lg mb-2">
            Your ritual is being prepared. We've sent a confirmation email to {order.email}.
          </p>
          <p className="font-medium">Order #{order.orderNumber}</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <div className="grid md:grid-cols-2 gap-12">
          {/* Order Details */}
          <div className="space-y-8">
            <div>
              <h2 className="font-serif text-xl font-medium mb-6 flex items-center gap-2">
                <Package className="w-5 h-5 text-muted-foreground" />
                Shipping Details
              </h2>
              <div className="bg-muted/20 p-6 rounded-xl space-y-4 text-sm">
                <div>
                  <p className="text-muted-foreground mb-1">Name</p>
                  <p className="font-medium">{order.shippingName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">Address</p>
                  <p className="font-medium">
                    {order.shippingAddress}<br />
                    {order.shippingCity}, {order.shippingZip}<br />
                    {order.shippingCountry}
                  </p>
                </div>
                {order.phone && (
                  <div>
                    <p className="text-muted-foreground mb-1">Phone</p>
                    <p className="font-medium">{order.phone}</p>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h2 className="font-serif text-xl font-medium mb-6">Payment</h2>
              <div className="bg-muted/20 p-6 rounded-xl space-y-4 text-sm">
                <div>
                  <p className="text-muted-foreground mb-1">Method</p>
                  <p className="font-medium capitalize">{order.paymentMethod}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">Date</p>
                  <p className="font-medium">{format(new Date(order.createdAt), "MMMM d, yyyy")}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <h2 className="font-serif text-xl font-medium mb-6">Order Summary</h2>
            <div className="bg-muted/20 p-6 rounded-xl border border-border">
              <div className="space-y-4 mb-6 pb-6 border-b border-border max-h-[40vh] overflow-y-auto pr-2">
                {order.items.map((item, i) => (
                  <div key={i} className="flex gap-4">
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
                  <span>${order.subtotal.toFixed(2)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-primary">
                    <span>Discount {order.promoCode && `(${order.promoCode})`}</span>
                    <span>-${order.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  {order.shipping === 0 ? (
                    <span className="text-green-600 uppercase tracking-wider text-[10px] font-medium">Free</span>
                  ) : (
                    <span>${order.shipping.toFixed(2)}</span>
                  )}
                </div>
              </div>
              
              <div className="flex justify-between items-end border-t border-border pt-4">
                <span className="font-medium text-base">Total</span>
                <span className="text-2xl font-serif font-medium">${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 text-center">
          <Button asChild variant="outline" className="rounded-none border-foreground text-foreground px-8 h-12 uppercase tracking-widest text-sm">
            <Link href="/shop">Continue Shopping <ArrowRight className="ml-2 w-4 h-4" /></Link>
          </Button>
        </div>
      </div>
    </Layout>
  );
}
