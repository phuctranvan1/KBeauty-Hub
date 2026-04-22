import { Layout } from "@/components/layout/Layout";
import { useRoute, useSearch, useLocation } from "wouter";
import { useListProducts, useListCategories, ListProductsSort } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product/ProductCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useEffect } from "react";

export default function CategoryLanding() {
  const [, params] = useRoute("/category/:slug");
  const slug = params?.slug || "";
  const searchParams = new URLSearchParams(useSearch());
  const [, setLocation] = useLocation();

  const { data: categories } = useListCategories();
  const category = categories?.find(c => c.slug === slug);

  const [sort, setSort] = useState<ListProductsSort>(
    (searchParams.get("sort") as ListProductsSort) || ListProductsSort.popular
  );

  useEffect(() => {
    const params = new URLSearchParams();
    if (sort) params.set("sort", sort);
    const newSearch = params.toString();
    setLocation(`/category/${slug}${newSearch ? `?${newSearch}` : ""}`, { replace: true });
  }, [sort, slug, setLocation]);

  const { data, isLoading } = useListProducts({
    category: slug,
    sort: sort,
  });

  return (
    <Layout>
      <div className="bg-muted/30 py-16 md:py-24 relative overflow-hidden">
        {category?.imageUrl && (
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <img src={category.imageUrl} alt="" className="w-full h-full object-cover" />
          </div>
        )}
        <div className="container mx-auto px-4 text-center relative z-10">
          <h1 className="text-4xl md:text-6xl font-serif font-medium mb-4">{category?.name || slug}</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            {category?.description || "Explore our curation of gentle, effective essentials."}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <p className="text-sm text-muted-foreground">
            Showing {data?.total || 0} products
          </p>

          <Select value={sort} onValueChange={(val) => setSort(val as ListProductsSort)}>
            <SelectTrigger className="w-[180px] bg-transparent border-transparent hover:bg-muted/50 font-medium">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ListProductsSort.popular}>Most Popular</SelectItem>
              <SelectItem value={ListProductsSort.newest}>Newest Arrivals</SelectItem>
              <SelectItem value={ListProductsSort.priceAsc}>Price: Low to High</SelectItem>
              <SelectItem value={ListProductsSort.priceDesc}>Price: High to Low</SelectItem>
              <SelectItem value={ListProductsSort.rating}>Highest Rated</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-muted aspect-[3/4] rounded-md mb-4" />
                <div className="bg-muted h-3 w-1/3 rounded mb-2" />
                <div className="bg-muted h-4 w-3/4 rounded mb-2" />
              </div>
            ))}
          </div>
        ) : data?.items && data.items.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10">
            {data.items.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-muted/20 rounded-lg">
            <p className="text-muted-foreground mb-4">No products found in this category.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
