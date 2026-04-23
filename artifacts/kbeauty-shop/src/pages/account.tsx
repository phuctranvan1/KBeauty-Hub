import { Layout } from "@/components/layout/Layout";
import { useUser, useClerk } from "@clerk/react";
import { useListOrders, useGetLoyalty } from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { format } from "date-fns";
import { Package, User, MapPin, LogOut, Sparkles, Gift, TrendingUp } from "lucide-react";

export default function Account() {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const { data: orders, isLoading: isLoadingOrders } = useListOrders();
  const { data: loyalty } = useGetLoyalty();

  if (!isLoaded) {
    return <Layout><div className="min-h-[50vh]" /></Layout>;
  }

  return (
    <Layout>
      <div className="bg-muted/30 py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <h1 className="text-3xl md:text-4xl font-serif font-medium mb-2">My Account</h1>
          <p className="text-muted-foreground">Welcome back, {user?.firstName || 'Guest'}</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Tabs defaultValue="orders" className="w-full">
          <TabsList className="grid w-full md:w-[560px] grid-cols-4 mb-8 bg-muted/50 p-1">
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="loyalty" data-testid="tab-loyalty">Rewards</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="addresses">Addresses</TabsTrigger>
          </TabsList>
          
          <TabsContent value="orders" className="space-y-6">
            <h2 className="font-serif text-2xl mb-6">Order History</h2>
            
            {isLoadingOrders ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-32 bg-muted/50 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : orders && orders.length > 0 ? (
              <div className="space-y-6">
                {orders.map((order) => (
                  <div key={order.id} className="border border-border rounded-xl p-6 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="font-medium">Order #{order.orderNumber}</span>
                        <span className="px-2.5 py-0.5 bg-primary/10 text-primary rounded-full text-xs font-medium capitalize">
                          {order.status}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Placed on {format(new Date(order.createdAt), "MMM d, yyyy")}
                      </p>
                      <p className="text-sm">
                        {order.items.length} {order.items.length === 1 ? 'item' : 'items'} • ${order.total.toFixed(2)}
                      </p>
                    </div>
                    <Button asChild variant="outline">
                      <Link href={`/order/${order.orderNumber}/confirmation`}>View Details</Link>
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-muted/20 rounded-xl border border-border">
                <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="font-medium mb-2">No orders yet</h3>
                <p className="text-muted-foreground mb-6">When you place orders, they will appear here.</p>
                <Button asChild>
                  <Link href="/shop">Start Shopping</Link>
                </Button>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="loyalty" className="space-y-6">
            <div className="rounded-2xl overflow-hidden border border-border">
              <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-background p-8">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <span className="text-xs uppercase tracking-widest text-primary font-medium">
                    {loyalty?.tier ?? "Bloom"} Member
                  </span>
                </div>
                <h2 className="font-serif text-4xl mb-1">
                  {loyalty?.points ?? 0} <span className="text-lg text-muted-foreground font-sans">points</span>
                </h2>
                <p className="text-sm text-muted-foreground capitalize">
                  Lifetime: {loyalty?.lifetimePoints ?? 0} pts
                </p>

                {loyalty?.nextTier && (
                  <div className="mt-6">
                    <div className="flex justify-between text-xs text-muted-foreground mb-2">
                      <span>Progress to <span className="capitalize font-medium text-foreground">{loyalty.nextTier}</span></span>
                      <span>{loyalty.pointsToNextTier} pts to go</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{
                          width: `${Math.min(100, ((loyalty.lifetimePoints) / (loyalty.lifetimePoints + loyalty.pointsToNextTier)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 grid sm:grid-cols-3 gap-4 bg-background border-t">
                <div className="text-center p-4">
                  <Gift className="w-6 h-6 mx-auto text-primary mb-2" />
                  <p className="font-medium text-sm">Earn 10 pts / $1</p>
                  <p className="text-xs text-muted-foreground">on every order</p>
                </div>
                <div className="text-center p-4">
                  <TrendingUp className="w-6 h-6 mx-auto text-primary mb-2" />
                  <p className="font-medium text-sm">Tier rewards</p>
                  <p className="text-xs text-muted-foreground">Bloom → Glow → Radiant → Luminous</p>
                </div>
                <div className="text-center p-4">
                  <Sparkles className="w-6 h-6 mx-auto text-primary mb-2" />
                  <p className="font-medium text-sm">Member perks</p>
                  <p className="text-xs text-muted-foreground">Early access & exclusive sets</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-serif text-xl mb-4">Recent activity</h3>
              {loyalty && loyalty.events.length > 0 ? (
                <div className="border border-border rounded-xl divide-y">
                  {loyalty.events.map((ev) => (
                    <div key={ev.id} className="p-4 flex items-center justify-between text-sm">
                      <div>
                        <p className="font-medium capitalize">{ev.reason.replace(/[-_]/g, " ")}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(ev.createdAt), "MMM d, yyyy")}
                          {ev.orderNumber && ` • Order #${ev.orderNumber}`}
                        </p>
                      </div>
                      <span className={`font-medium ${ev.pointsDelta >= 0 ? "text-primary" : "text-destructive"}`}>
                        {ev.pointsDelta >= 0 ? "+" : ""}{ev.pointsDelta} pts
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-muted/20 rounded-xl border border-border">
                  <Gift className="w-10 h-10 text-muted-foreground/50 mx-auto mb-3" />
                  <p className="text-muted-foreground">Place your first order to start earning points.</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="profile" className="space-y-8">
            <h2 className="font-serif text-2xl mb-6">Profile Details</h2>
            
            <div className="bg-muted/20 rounded-xl p-6 md:p-8 border border-border space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xl font-medium">
                  {user?.firstName?.charAt(0) || user?.primaryEmailAddress?.emailAddress?.charAt(0) || 'U'}
                </div>
                <div>
                  <h3 className="font-medium text-lg">{user?.fullName || 'User'}</h3>
                  <p className="text-muted-foreground">{user?.primaryEmailAddress?.emailAddress}</p>
                </div>
              </div>
              
              <div className="pt-6 border-t border-border">
                <Button variant="destructive" onClick={() => signOut()} className="flex items-center gap-2">
                  <LogOut className="w-4 h-4" /> Sign Out
                </Button>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="addresses" className="space-y-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-2xl">Saved Addresses</h2>
              <Button variant="outline" size="sm">Add New</Button>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="border border-primary rounded-xl p-6 relative">
                <div className="absolute top-4 right-4 bg-primary/10 text-primary text-[10px] uppercase tracking-wider px-2 py-1 rounded">Default</div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium mb-1">{user?.fullName || 'User'}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      123 Main Street<br />
                      Apt 4B<br />
                      New York, NY 10001<br />
                      United States
                    </p>
                    <div className="mt-4 flex gap-3 text-sm font-medium">
                      <button className="text-primary hover:text-primary/80">Edit</button>
                      <button className="text-muted-foreground hover:text-destructive">Remove</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
