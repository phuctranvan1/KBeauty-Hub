import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-white border-t border-muted py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 lg:gap-8">
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <img src="/logo.svg" alt="Soomu" className="h-8 object-contain opacity-80" />
            </Link>
            <p className="text-muted-foreground text-sm max-w-xs leading-relaxed">
              Curated Korean skincare and makeup. Gentle formulas, glass-skin essentials, and poetic minimalism for your daily ritual.
            </p>
          </div>
          
          <div>
            <h4 className="font-serif text-lg font-medium mb-6">Shop</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/shop" className="hover:text-primary transition-colors">All Products</Link></li>
              <li><Link href="/category/skincare" className="hover:text-primary transition-colors">Skincare</Link></li>
              <li><Link href="/category/makeup" className="hover:text-primary transition-colors">Makeup</Link></li>
              <li><Link href="/shop?bestseller=true" className="hover:text-primary transition-colors">Bestsellers</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-serif text-lg font-medium mb-6">Help</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/support" className="hover:text-primary transition-colors">FAQ & Support</Link></li>
              <li><Link href="/track" className="hover:text-primary transition-colors">Track Order</Link></li>
              <li><Link href="/policy" className="hover:text-primary transition-colors">Shipping & Returns</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-serif text-lg font-medium mb-6">Company</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-primary transition-colors">Our Story</Link></li>
              <li><Link href="/policy" className="hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><Link href="/policy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-16 pt-8 border-t border-muted flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Soomu. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>English (US)</span>
            <span>$ USD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
