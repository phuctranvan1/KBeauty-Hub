import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useListProducts, ListProductsSort } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product/ProductCard";
import { useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { X, Filter } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";

export default function Search() {
  const searchParams = new URLSearchParams(useSearch());
  const [, setLocation] = useLocation();

  const q = searchParams.get("q") || "";
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [skinType, setSkinType] = useState(searchParams.get("skinType") || "");
  const [concern, setConcern] = useState(searchParams.get("concern") || "");
  const [sort, setSort] = useState<ListProductsSort>(
    (searchParams.get("sort") as ListProductsSort) || ListProductsSort.popular
  );
  
  const [priceRange, setPriceRange] = useState([
    searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : 0,
    searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : 200,
  ]);
  const [tempPriceRange, setTempPriceRange] = useState(priceRange);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (skinType) params.set("skinType", skinType);
    if (concern) params.set("concern", concern);
    if (sort) params.set("sort", sort);
    if (priceRange[0] > 0) params.set("minPrice", priceRange[0].toString());
    if (priceRange[1] < 200) params.set("maxPrice", priceRange[1].toString());
    
    const newSearch = params.toString();
    setLocation(`/search${newSearch ? `?${newSearch}` : ""}`, { replace: true });
  }, [q, category, skinType, concern, sort, priceRange, setLocation]);

  const { data, isLoading } = useListProducts({
    q: q || undefined,
    category: category || undefined,
    skinType: skinType || undefined,
    concern: concern || undefined,
    sort: sort,
    minPrice: priceRange[0],
    maxPrice: priceRange[1],
  });

  const clearFilters = () => {
    setCategory("");
    setSkinType("");
    setConcern("");
    setPriceRange([0, 200]);
    setTempPriceRange([0, 200]);
  };

  const activeFiltersCount = [category, skinType, concern].filter(Boolean).length + 
    (priceRange[0] > 0 || priceRange[1] < 200 ? 1 : 0);

  const FilterContent = () => (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="font-serif font-medium text-lg">Filters</h3>
        {activeFiltersCount > 0 && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs h-auto p-0">
            Clear all
          </Button>
        )}
      </div>

      <div className="space-y-4">
        <h4 className="font-medium text-sm uppercase tracking-widest text-muted-foreground">Category</h4>
        <div className="space-y-2">
          {["Skincare", "Makeup", "Body", "Sets"].map(cat => (
            <div key={cat} className="flex items-center space-x-2">
              <Checkbox 
                id={`cat-${cat}`} 
                checked={category === cat.toLowerCase()}
                onCheckedChange={(checked) => setCategory(checked ? cat.toLowerCase() : "")}
              />
              <Label htmlFor={`cat-${cat}`} className="text-sm font-normal cursor-pointer">{cat}</Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="font-medium text-sm uppercase tracking-widest text-muted-foreground">Skin Type</h4>
        <div className="space-y-2">
          {["Dry", "Oily", "Combination", "Sensitive", "Normal"].map(type => (
            <div key={type} className="flex items-center space-x-2">
              <Checkbox 
                id={`type-${type}`} 
                checked={skinType === type.toLowerCase()}
                onCheckedChange={(checked) => setSkinType(checked ? type.toLowerCase() : "")}
              />
              <Label htmlFor={`type-${type}`} className="text-sm font-normal cursor-pointer">{type}</Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="font-medium text-sm uppercase tracking-widest text-muted-foreground">Concern</h4>
        <div className="space-y-2">
          {["Acne", "Aging", "Dryness", "Dullness", "Redness"].map(c => (
            <div key={c} className="flex items-center space-x-2">
              <Checkbox 
                id={`concern-${c}`} 
                checked={concern === c.toLowerCase()}
                onCheckedChange={(checked) => setConcern(checked ? c.toLowerCase() : "")}
              />
              <Label htmlFor={`concern-${c}`} className="text-sm font-normal cursor-pointer">{c}</Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-sm uppercase tracking-widest text-muted-foreground">Price Range</h4>
          <span className="text-xs font-medium">${tempPriceRange[0]} - ${tempPriceRange[1] === 200 ? '200+' : tempPriceRange[1]}</span>
        </div>
        <Slider
          value={tempPriceRange}
          min={0}
          max={200}
          step={10}
          onValueChange={setTempPriceRange}
          onValueCommit={setPriceRange}
          className="mt-6"
        />
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="bg-muted/30 py-12 md:py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-serif font-medium mb-4">Search Results</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            {q ? `Showing results for "${q}"` : "Search our collection"}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          <aside className="hidden md:block w-64 shrink-0">
            <div className="sticky top-24">
              <FilterContent />
            </div>
          </aside>

          <div className="flex-1">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-2">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="md:hidden flex items-center gap-2">
                      <Filter className="w-4 h-4" /> Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[300px] overflow-y-auto">
                    <SheetTitle className="sr-only">Filters</SheetTitle>
                    <div className="mt-6">
                      <FilterContent />
                    </div>
                  </SheetContent>
                </Sheet>

                <p className="text-sm text-muted-foreground hidden sm:block">
                  Showing {data?.total || 0} products
                </p>
              </div>

              <div className="flex items-center gap-4">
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
            </div>

            {activeFiltersCount > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {category && (
                  <Badge variant="secondary" className="capitalize flex items-center gap-1 font-normal bg-muted/50">
                    {category} <X className="w-3 h-3 cursor-pointer" onClick={() => setCategory("")} />
                  </Badge>
                )}
                {skinType && (
                  <Badge variant="secondary" className="capitalize flex items-center gap-1 font-normal bg-muted/50">
                    {skinType} <X className="w-3 h-3 cursor-pointer" onClick={() => setSkinType("")} />
                  </Badge>
                )}
                {concern && (
                  <Badge variant="secondary" className="capitalize flex items-center gap-1 font-normal bg-muted/50">
                    {concern} <X className="w-3 h-3 cursor-pointer" onClick={() => setConcern("")} />
                  </Badge>
                )}
                {(priceRange[0] > 0 || priceRange[1] < 200) && (
                  <Badge variant="secondary" className="flex items-center gap-1 font-normal bg-muted/50">
                    ${priceRange[0]} - ${priceRange[1]} <X className="w-3 h-3 cursor-pointer" onClick={() => { setPriceRange([0, 200]); setTempPriceRange([0, 200]); }} />
                  </Badge>
                )}
              </div>
            )}

            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-muted aspect-[3/4] rounded-md mb-4" />
                    <div className="bg-muted h-3 w-1/3 rounded mb-2" />
                    <div className="bg-muted h-4 w-3/4 rounded mb-2" />
                    <div className="bg-muted h-4 w-1/4 rounded" />
                  </div>
                ))}
              </div>
            ) : data?.items && data.items.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10">
                {data.items.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
            ) : (
              <div className="text-center py-24 bg-muted/20 rounded-lg">
                <p className="text-muted-foreground mb-4">No products found matching your search.</p>
                <Button onClick={clearFilters} variant="outline" className="rounded-none border-foreground text-foreground">
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
