type ProductRow = {
  id: number;
  slug: string;
  name: string;
  koreanName: string | null;
  brand: string;
  categorySlug: string;
  price: string;
  compareAtPrice: string | null;
  imageUrl: string;
  gallery: string[];
  description: string;
  ingredients: string;
  howToUse: string;
  volume: string | null;
  skinTypes: string[];
  concerns: string[];
  rating: string;
  reviewCount: number;
  badge: string | null;
  isBestseller: boolean;
  isNew: boolean;
  isFeatured: boolean;
};

export function serializeProduct(p: ProductRow) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    koreanName: p.koreanName ?? undefined,
    brand: p.brand,
    price: Number(p.price),
    compareAtPrice: p.compareAtPrice == null ? undefined : Number(p.compareAtPrice),
    imageUrl: p.imageUrl,
    categorySlug: p.categorySlug,
    skinTypes: p.skinTypes ?? [],
    concerns: p.concerns ?? [],
    rating: Number(p.rating),
    reviewCount: p.reviewCount,
    badge: p.badge ?? undefined,
    isBestseller: p.isBestseller,
    isNew: p.isNew,
  };
}

export function serializeProductDetail(p: ProductRow, related: ProductRow[]) {
  return {
    ...serializeProduct(p),
    description: p.description,
    ingredients: p.ingredients,
    howToUse: p.howToUse,
    volume: p.volume ?? undefined,
    gallery: p.gallery ?? [],
    relatedProducts: related.map(serializeProduct),
  };
}
