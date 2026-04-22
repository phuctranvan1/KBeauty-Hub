import { Layout } from "@/components/layout/Layout";
import { useListBanners, useListCategories, useTrendingProducts, useListProducts } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Star } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { useRef } from "react";
import { motion } from "framer-motion";

export default function Home() {
  const { data: banners } = useListBanners();
  const { data: categories } = useListCategories();
  const { data: trending } = useTrendingProducts();
  const { data: bestsellers } = useListProducts({ bestseller: true });

  const plugin = useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  );

  return (
    <Layout>
      {/* Hero Banners */}
      <section className="w-full relative bg-muted/20">
        <Carousel
          plugins={[plugin.current]}
          className="w-full"
          opts={{ loop: true }}
        >
          <CarouselContent>
            {banners?.map((banner) => (
              <CarouselItem key={banner.id}>
                <div className="relative w-full aspect-[21/9] md:aspect-[2.5/1] min-h-[500px] flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0">
                    <img 
                      src={banner.imageUrl} 
                      alt={banner.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20" />
                  </div>
                  <div className="relative z-10 text-center text-white px-4 max-w-3xl mx-auto space-y-6">
                    <motion.p 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6 }}
                      className="font-medium tracking-widest uppercase text-sm md:text-base opacity-90"
                    >
                      {banner.subtitle}
                    </motion.p>
                    <motion.h1 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                      className="text-4xl md:text-6xl lg:text-7xl font-serif font-medium leading-tight"
                    >
                      {banner.title}
                    </motion.h1>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.4 }}
                      className="pt-4"
                    >
                      <Button asChild size="lg" className="bg-white text-black hover:bg-white/90 rounded-none px-8 py-6 text-base tracking-wide">
                        <Link href={banner.ctaHref}>{banner.ctaLabel}</Link>
                      </Button>
                    </motion.div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4">
            <CarouselPrevious className="relative inset-0 translate-y-0 h-10 w-10 bg-white/20 border-white/40 hover:bg-white text-white hover:text-black" />
            <CarouselNext className="relative inset-0 translate-y-0 h-10 w-10 bg-white/20 border-white/40 hover:bg-white text-white hover:text-black" />
          </div>
        </Carousel>
      </section>

      {/* Brand Strip */}
      <section className="py-12 bg-primary/5 text-center px-4">
        <p className="font-serif text-xl md:text-2xl text-foreground/80 max-w-3xl mx-auto leading-relaxed italic">
          "Soomu (숨) means breath. We believe skincare should feel like a deep, restoring breath for your skin."
        </p>
      </section>

      {/* Featured Categories */}
      <section className="py-20 container mx-auto px-4">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-3xl font-serif font-medium">Curated by Category</h2>
          <Link href="/shop" className="text-sm font-medium hover:text-primary flex items-center gap-1 group">
            Shop All <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {categories?.map((category, i) => (
            <Link key={category.id} href={`/category/${category.slug}`}>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="group relative aspect-[4/5] overflow-hidden rounded-lg bg-muted cursor-pointer"
              >
                <img 
                  src={category.imageUrl || "/images/category-skincare.png"} 
                  alt={category.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-6">
                  <h3 className="text-white font-serif text-xl font-medium">{category.name}</h3>
                  <p className="text-white/80 text-sm">{category.productCount} products</p>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Products */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-3xl font-serif font-medium">Trending Now</h2>
          </div>
          
          <Carousel
            opts={{ align: "start", dragFree: true }}
            className="w-full"
          >
            <CarouselContent className="-ml-2 md:-ml-4">
              {trending?.map((product, i) => (
                <CarouselItem key={product.id} className="pl-2 md:pl-4 basis-[70%] sm:basis-[45%] md:basis-[30%] lg:basis-[22%]">
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.1 }}
                  >
                    <Link href={`/shop/${product.slug}`}>
                      <Card className="h-full border-none shadow-none bg-transparent group cursor-pointer">
                        <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-white mb-4">
                          <img 
                            src={product.imageUrl} 
                            alt={product.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          {product.badge && (
                            <Badge className="absolute top-2 left-2 bg-white text-black hover:bg-white/90 rounded-sm font-normal text-xs uppercase tracking-wider px-2">
                              {product.badge}
                            </Badge>
                          )}
                        </div>
                        <CardContent className="p-0">
                          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{product.brand}</p>
                          <h3 className="font-medium line-clamp-1 group-hover:text-primary transition-colors">{product.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="font-medium">${product.price}</span>
                            {product.compareAtPrice && (
                              <span className="text-sm text-muted-foreground line-through">${product.compareAtPrice}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                            <Star className="w-3 h-3 fill-primary text-primary" />
                            <span>{product.rating}</span>
                            <span>({product.reviewCount})</span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </div>
      </section>

      {/* Editor's Note / About */}
      <section className="py-24 container mx-auto px-4">
        <div className="flex flex-col md:flex-row gap-12 items-center">
          <div className="flex-1 w-full relative">
            <div className="aspect-[4/5] md:aspect-square overflow-hidden rounded-xl bg-muted">
              <img src="/images/hero-boutique.png" alt="Soomu Boutique" className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="flex-1 max-w-xl">
            <h2 className="text-4xl md:text-5xl font-serif font-medium mb-6">The Seoul Standard</h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-8">
              We travel to Seoul to curate only the most effective, gentle formulas. 
              No harsh actives, no empty promises. Just the essentials for a glass-skin finish 
              and a healthy, resilient barrier.
            </p>
            <Button asChild variant="outline" size="lg" className="rounded-none border-foreground text-foreground hover:bg-foreground hover:text-background transition-colors">
              <Link href="/about">Read Our Story</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Bestsellers Grid */}
      <section className="py-20 container mx-auto px-4 border-t border-muted/50">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-serif font-medium mb-4">Cult Favorites</h2>
          <p className="text-muted-foreground">The essentials our community can't live without.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10">
          {bestsellers?.items.slice(0, 8).map((product, i) => (
             <Link key={product.id} href={`/shop/${product.slug}`}>
              <Card className="h-full border-none shadow-none bg-transparent group cursor-pointer">
                <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-white mb-4 border border-muted/30">
                  <img 
                    src={product.imageUrl} 
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <CardContent className="p-0">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1.5">{product.brand}</p>
                  <h3 className="font-medium text-sm line-clamp-2 leading-snug group-hover:text-primary transition-colors">{product.name}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="font-medium text-sm">${product.price}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Button asChild className="rounded-full px-8 bg-foreground text-background hover:bg-foreground/90">
            <Link href="/shop?bestseller=true">View All Bestsellers</Link>
          </Button>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-24 bg-accent text-accent-foreground text-center px-4">
        <div className="max-w-xl mx-auto space-y-6">
          <h2 className="text-3xl font-serif font-medium">Join the Ritual</h2>
          <p className="opacity-80">Subscribe to receive 10% off your first order, plus early access to new curations.</p>
          <form className="flex gap-2 max-w-md mx-auto pt-4" onSubmit={(e) => e.preventDefault()}>
            <input 
              type="email" 
              placeholder="Your email address" 
              className="flex-1 bg-white border border-transparent px-4 py-3 rounded-none focus:outline-none focus:ring-1 focus:ring-foreground"
              required
            />
            <Button type="submit" className="rounded-none bg-foreground text-background hover:bg-foreground/90 px-8 py-3 h-auto">
              Subscribe
            </Button>
          </form>
        </div>
      </section>
    </Layout>
  );
}
