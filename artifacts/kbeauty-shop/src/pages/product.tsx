import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useLocation, useRoute } from "wouter";
import { 
  useGetProduct, 
  useListReviews, 
  useAddCartItem,
  getGetProductQueryKey,
  getListReviewsQueryKey,
  getGetCartQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Minus, Plus, Star, ShoppingBag, Check, ShieldCheck, ImageIcon, PenLine } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { WishlistButton } from "@/components/product/WishlistButton";
import { ReviewForm } from "@/components/product/ReviewForm";
import { format } from "date-fns";

export default function ProductDetail() {
  const [, params] = useRoute("/shop/:slug");
  const slug = params?.slug || "";
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: product, isLoading: isLoadingProduct } = useGetProduct(slug, {
    query: { enabled: !!slug, queryKey: getGetProductQueryKey(slug) }
  });

  const productId = product?.id || 0;

  const { data: reviews } = useListReviews(productId, {
    query: { enabled: !!productId, queryKey: getListReviewsQueryKey(productId) }
  });

  const addCartItem = useAddCartItem();

  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(false);
  
  useEffect(() => {
    if (product?.imageUrl) {
      setActiveImage(product.imageUrl);
    }
  }, [product]);

  const handleAddToCart = () => {
    if (!product) return;
    
    addCartItem.mutate({ data: { productId: product.id, quantity } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({
          title: "Added to Cart",
          description: `${quantity}x ${product.name} has been added to your cart.`,
          action: (
            <div className="h-8 w-8 bg-green-500/20 text-green-600 rounded-full flex items-center justify-center">
              <Check className="h-4 w-4" />
            </div>
          ),
        });
      }
    });
  };

  if (isLoadingProduct) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12 animate-pulse">
          <div className="flex flex-col md:flex-row gap-12">
            <div className="flex-1 bg-muted aspect-square rounded-lg" />
            <div className="flex-1 space-y-6 pt-8">
              <div className="h-4 w-24 bg-muted rounded" />
              <div className="h-10 w-3/4 bg-muted rounded" />
              <div className="h-6 w-32 bg-muted rounded" />
              <div className="h-32 w-full bg-muted rounded" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-32 text-center">
          <h1 className="text-2xl font-serif mb-4">Product not found</h1>
        </div>
      </Layout>
    );
  }

  const images = [product.imageUrl, ...(product.gallery || [])];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-20">
          {/* Image Gallery */}
          <div className="flex-1 flex flex-col-reverse md:flex-row gap-4">
            <div className="flex md:flex-col gap-4 overflow-x-auto md:overflow-visible shrink-0">
              {images.map((img, i) => (
                <button 
                  key={i} 
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-24 shrink-0 rounded bg-muted overflow-hidden border-2 transition-colors ${activeImage === img ? 'border-primary' : 'border-transparent hover:border-border'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <div className="flex-1 aspect-[4/5] bg-muted rounded-lg overflow-hidden border border-muted/50">
              <img src={activeImage} alt={product.name} className="w-full h-full object-cover" />
            </div>
          </div>

          {/* Product Info */}
          <div className="flex-1">
            <div className="sticky top-24">
              <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-3">
                {product.brand}
              </p>
              <h1 className="text-3xl md:text-4xl font-serif font-medium leading-tight mb-2">
                {product.name}
              </h1>
              {product.koreanName && (
                <p className="text-xl text-muted-foreground font-serif mb-4">{product.koreanName}</p>
              )}

              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-primary text-primary" />
                  <span className="font-medium text-sm">{product.rating}</span>
                  <span className="text-muted-foreground text-sm">({product.reviewCount} reviews)</span>
                </div>
                {product.volume && (
                  <>
                    <span className="text-muted-foreground">•</span>
                    <span className="text-sm text-muted-foreground">{product.volume}</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-3 mb-8 text-2xl font-medium">
                <span>${product.price}</span>
                {product.compareAtPrice && (
                  <span className="text-lg text-muted-foreground line-through">${product.compareAtPrice}</span>
                )}
              </div>

              <p className="text-muted-foreground leading-relaxed mb-8">
                {product.description}
              </p>

              <div className="flex items-center gap-4 mb-10">
                <div className="flex items-center border border-input rounded-md h-12 w-32">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="flex-1 h-full flex items-center justify-center hover:bg-muted/50 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-medium">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="flex-1 h-full flex items-center justify-center hover:bg-muted/50 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                
                <Button 
                  onClick={handleAddToCart}
                  disabled={addCartItem.isPending}
                  className="flex-1 h-12 bg-foreground text-background hover:bg-foreground/90 rounded-none uppercase tracking-widest text-sm"
                >
                  {addCartItem.isPending ? (
                    "Adding..."
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4 mr-2" /> Add to Ritual
                    </>
                  )}
                </Button>

                <WishlistButton productId={product.id} size="lg" />
              </div>

              <Accordion type="single" collapsible className="w-full border-t border-muted">
                <AccordionItem value="how-to-use" className="border-b border-muted">
                  <AccordionTrigger className="font-serif text-lg hover:no-underline hover:text-primary">How to Use</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    {product.howToUse || "Apply a proper amount evenly to skin and pat gently for better absorption."}
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="ingredients" className="border-b border-muted">
                  <AccordionTrigger className="font-serif text-lg hover:no-underline hover:text-primary">Ingredients</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed text-sm">
                    {product.ingredients || "Water, Glycerin, Butylene Glycol, Niacinamide..."}
                  </AccordionContent>
                </AccordionItem>
                {(product.skinTypes && product.skinTypes.length > 0) && (
                  <AccordionItem value="details" className="border-b border-muted">
                    <AccordionTrigger className="font-serif text-lg hover:no-underline hover:text-primary">Skin Types & Concerns</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4 pt-2 text-sm">
                        <div>
                          <strong className="block font-medium mb-1">Recommended for:</strong>
                          <p className="text-muted-foreground">{product.skinTypes.join(", ")}</p>
                        </div>
                        {product.concerns && product.concerns.length > 0 && (
                          <div>
                            <strong className="block font-medium mb-1">Targets:</strong>
                            <p className="text-muted-foreground">{product.concerns.join(", ")}</p>
                          </div>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                )}
              </Accordion>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-32 border-t border-muted pt-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <h2 className="text-3xl font-serif font-medium">Community Reviews</h2>
              <p className="text-muted-foreground mt-2">
                {product.reviewCount} {product.reviewCount === 1 ? "review" : "reviews"} • Average {product.rating?.toFixed(1) ?? "—"} / 5
              </p>
            </div>
            <Button
              onClick={() => setShowReviewForm((s) => !s)}
              variant={showReviewForm ? "outline" : "default"}
              className="rounded-none uppercase tracking-widest text-xs"
              data-testid="button-toggle-review-form"
            >
              <PenLine className="w-4 h-4 mr-2" />
              {showReviewForm ? "Close form" : "Write a review"}
            </Button>
          </div>

          {showReviewForm && (
            <div className="mb-12">
              <ReviewForm
                productId={product.id}
                productSlug={slug}
                onClose={() => setShowReviewForm(false)}
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {reviews?.map((review) => (
              <div key={review.id} className="bg-muted/30 p-6 rounded-2xl flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < review.rating ? "fill-primary text-primary" : "fill-muted text-muted-foreground/30"}`} />
                    ))}
                  </div>
                  {review.isVerified && (
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest text-primary">
                      <ShieldCheck className="w-3 h-3" /> Verified
                    </span>
                  )}
                </div>
                <h4 className="font-medium mb-2">{review.title}</h4>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed flex-1">{review.body}</p>
                {review.imageUrls && review.imageUrls.length > 0 && (
                  <div className="flex gap-2 mb-4">
                    {review.imageUrls.slice(0, 4).map((url, i) => (
                      <a
                        key={i}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-14 h-14 rounded overflow-hidden border bg-background"
                      >
                        <img src={url} alt="" className="w-full h-full object-cover" />
                      </a>
                    ))}
                  </div>
                )}
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t border-border">
                  <span className="font-medium text-foreground">{review.author}</span>
                  {review.skinType && <span>Skin: {review.skinType}</span>}
                </div>
              </div>
            ))}

            {(!reviews || reviews.length === 0) && (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-foreground">No reviews yet. Be the first to share your ritual.</p>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {product.relatedProducts && product.relatedProducts.length > 0 && (
          <div className="mt-32">
            <h2 className="text-3xl font-serif font-medium mb-10 text-center">You May Also Love</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {product.relatedProducts.map((related, i) => (
                <ProductCard key={related.id} product={related} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
