import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { useLookupOrder } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Search, Package, MapPin } from "lucide-react";
import { format } from "date-fns";

export default function Track() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  
  const lookupMutation = useLookupOrder();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim() || !email.trim()) return;
    
    setHasSearched(true);
    lookupMutation.mutate({
      data: {
        orderNumber: orderNumber.trim(),
        email: email.trim()
      }
    });
  };

  const order = lookupMutation.data;

  return (
    <Layout>
      <div className="bg-muted/30 py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-xl text-center">
          <h1 className="text-3xl md:text-5xl font-serif font-medium mb-4">Track Your Ritual</h1>
          <p className="text-muted-foreground mb-8">Enter your order number and email address to check the status of your order.</p>
          
          <form onSubmit={handleSearch} className="bg-background p-6 md:p-8 rounded-2xl shadow-sm border border-border text-left space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="orderNumber">Order Number</Label>
                <Input 
                  id="orderNumber" 
                  placeholder="e.g. ORD-12345" 
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="Used during checkout" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            
            <Button 
              type="submit" 
              className="w-full h-12 bg-foreground text-background hover:bg-foreground/90 uppercase tracking-widest"
              disabled={lookupMutation.isPending}
            >
              {lookupMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                <>
                  <Search className="w-4 h-4 mr-2" /> Find Order
                </>
              )}
            </Button>
          </form>
        </div>
      </div>

      {hasSearched && (
        <div className="container mx-auto px-4 py-12 max-w-3xl">
          {lookupMutation.isError ? (
            <div className="text-center py-12 bg-destructive/10 rounded-xl text-destructive">
              <p className="font-medium">Order not found.</p>
              <p className="text-sm mt-1">Please check your details and try again.</p>
            </div>
          ) : order ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border">
                <div>
                  <h2 className="font-serif text-2xl font-medium mb-1">Order #{order.orderNumber}</h2>
                  <p className="text-muted-foreground text-sm">Placed on {format(new Date(order.createdAt), "MMMM d, yyyy")}</p>
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full font-medium capitalize">
                  <Package className="w-4 h-4" />
                  {order.status}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="font-medium flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" /> Shipping To
                  </h3>
                  <div className="bg-muted/20 p-4 rounded-lg text-sm leading-relaxed">
                    {order.shippingName}<br />
                    {order.shippingAddress}<br />
                    {order.shippingCity}, {order.shippingZip}<br />
                    {order.shippingCountry}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-4">Items ({order.items.length})</h3>
                <div className="space-y-4">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-4 bg-muted/20 p-4 rounded-lg">
                      <div className="w-16 h-20 bg-muted rounded overflow-hidden shrink-0">
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{item.brand}</p>
                        <p className="font-medium text-sm truncate">{item.name}</p>
                        <p className="text-sm text-muted-foreground mt-1">Qty: {item.quantity}</p>
                      </div>
                      <div className="font-medium">
                        ${(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-border pt-6 flex flex-col items-end gap-2 text-sm">
                <div className="w-full max-w-xs flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>${order.subtotal.toFixed(2)}</span>
                </div>
                <div className="w-full max-w-xs flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>{order.shipping === 0 ? 'Free' : `$${order.shipping.toFixed(2)}`}</span>
                </div>
                {order.discount > 0 && (
                  <div className="w-full max-w-xs flex justify-between text-primary">
                    <span>Discount</span>
                    <span>-${order.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="w-full max-w-xs flex justify-between font-medium text-base pt-2 border-t border-border mt-2">
                  <span>Total</span>
                  <span>${order.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </Layout>
  );
}
