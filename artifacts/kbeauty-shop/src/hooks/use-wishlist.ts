import { useQueryClient } from "@tanstack/react-query";
import {
  useListWishlist,
  useAddWishlistItem,
  useRemoveWishlistItem,
  getListWishlistQueryKey,
} from "@workspace/api-client-react";

export function useWishlist() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useListWishlist();
  const productIds = new Set<number>(data?.productIds ?? []);

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: getListWishlistQueryKey() });

  const add = useAddWishlistItem({
    mutation: { onSuccess: invalidate },
  });
  const remove = useRemoveWishlistItem({
    mutation: { onSuccess: invalidate },
  });

  return {
    wishlist: data,
    isLoading,
    has: (productId: number) => productIds.has(productId),
    toggle: async (productId: number) => {
      if (productIds.has(productId)) {
        await remove.mutateAsync({ productId });
      } else {
        await add.mutateAsync({ data: { productId } });
      }
    },
    isPending: add.isPending || remove.isPending,
  };
}
