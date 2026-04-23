import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetCart, 
  getGetCartQueryKey, 
  useListCategories,
  useListWishlist,
  getGetCartQueryOptions 
} from "@workspace/api-client-react";
import { ShoppingBag, Search, Menu, User, X, Heart, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Sheet, 
  SheetContent, 
  SheetTrigger, 
  SheetTitle 
} from "@/components/ui/sheet";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { SignInButton, useUser, useClerk } from "@clerk/react";

export function Header() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: cart } = useGetCart();
  const { data: categories } = useListCategories();
  const { data: wishlist } = useListWishlist();
  const { isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <header className={`sticky top-0 z-50 w-full transition-all duration-300 ${isScrolled ? "bg-background/90 backdrop-blur-md border-b" : "bg-background"}`}>
      {/* Announcement Bar */}
      <div className="bg-primary text-primary-foreground text-xs py-2 text-center font-medium tracking-wide">
        Complimentary shipping on all orders over $50. <span className="opacity-80">Discover your glow.</span>
      </div>

      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Mobile Menu & Logo */}
          <div className="flex items-center gap-4 lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <nav className="flex flex-col gap-6 mt-8">
                  <Link href="/" className="text-lg font-medium">Home</Link>
                  <Link href="/shop" className="text-lg font-medium">Shop All</Link>
                  <div className="flex flex-col gap-3 pl-4 border-l-2 border-muted mt-2">
                    {categories?.map((c) => (
                      <Link key={c.id} href={`/category/${c.slug}`} className="text-muted-foreground hover:text-foreground">
                        {c.name}
                      </Link>
                    ))}
                  </div>
                  <Link href="/quiz" className="text-lg font-medium flex items-center gap-2">
                    <Sparkles className="h-4 w-4" /> Skin Quiz
                  </Link>
                  <Link href="/build-routine" className="text-lg font-medium">Build Routine</Link>
                  <Link href="/wishlist" className="text-lg font-medium flex items-center gap-2">
                    <Heart className="h-4 w-4" /> Wishlist
                  </Link>
                  <Link href="/about" className="text-lg font-medium">Brand Story</Link>
                  <Link href="/support" className="text-lg font-medium">Support</Link>
                </nav>
              </SheetContent>
            </Sheet>
            
            <Link href="/" className="flex items-center">
              <img src="/logo.svg" alt="Soomu" className="h-8 object-contain" />
            </Link>
          </div>

          {/* Desktop Logo & Nav */}
          <div className="hidden lg:flex lg:items-center lg:gap-8 flex-1">
            <Link href="/" className="flex items-center">
              <img src="/logo.svg" alt="Soomu" className="h-10 object-contain" />
            </Link>
            
            <nav className="flex items-center gap-6 text-sm font-medium">
              <Link href="/shop" className="hover:text-primary transition-colors">Shop</Link>
              
              <DropdownMenu>
                <DropdownMenuTrigger className="hover:text-primary transition-colors outline-none cursor-pointer flex items-center gap-1">
                  Categories
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  {categories?.map((c) => (
                    <DropdownMenuItem key={c.id} asChild>
                      <Link href={`/category/${c.slug}`} className="cursor-pointer w-full">
                        {c.name}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <Link href="/quiz" className="hover:text-primary transition-colors flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5" />
                Skin Quiz
              </Link>
              <Link href="/build-routine" className="hover:text-primary transition-colors">Build Routine</Link>
              <Link href="/about" className="hover:text-primary transition-colors">Story</Link>
              <Link href="/support" className="hover:text-primary transition-colors">Support</Link>
            </nav>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-4 flex-1 justify-end">
            <form onSubmit={handleSearch} className="hidden sm:flex relative group max-w-[200px] lg:max-w-[240px] w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input 
                type="search" 
                placeholder="Search..." 
                className="pl-9 bg-muted/50 border-transparent focus-visible:bg-background focus-visible:ring-1 focus-visible:ring-primary rounded-full h-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>

            {isSignedIn ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <div className="px-2 py-1.5 text-sm font-medium text-muted-foreground">
                    {user?.primaryEmailAddress?.emailAddress}
                  </div>
                  <DropdownMenuItem asChild>
                    <Link href="/account" className="cursor-pointer">My Account</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => signOut()} className="cursor-pointer text-destructive focus:text-destructive">
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <SignInButton mode="modal">
                <Button variant="ghost" size="icon" className="rounded-full">
                  <User className="h-5 w-5" />
                </Button>
              </SignInButton>
            )}

            <Link href="/wishlist" className="relative hidden sm:block" data-testid="link-wishlist">
              <Button variant="ghost" size="icon" className="rounded-full">
                <Heart className="h-5 w-5" />
                {wishlist && wishlist.items.length > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 rounded-full text-[10px]">
                    {wishlist.items.length}
                  </Badge>
                )}
                <span className="sr-only">Wishlist</span>
              </Button>
            </Link>

            <Link href="/cart" className="relative">
              <Button variant="ghost" size="icon" className="rounded-full">
                <ShoppingBag className="h-5 w-5" />
                {cart && cart.itemCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 rounded-full text-[10px]">
                    {cart.itemCount}
                  </Badge>
                )}
                <span className="sr-only">Cart</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
