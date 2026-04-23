import { Heart } from "lucide-react";
import { useWishlist } from "@/hooks/use-wishlist";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  productId: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function WishlistButton({
  productId,
  className,
  size = "md",
}: WishlistButtonProps) {
  const { has, toggle, isPending } = useWishlist();
  const { toast } = useToast();
  const active = has(productId);

  const sizes = {
    sm: { btn: "h-7 w-7", icon: "h-3.5 w-3.5" },
    md: { btn: "h-9 w-9", icon: "h-4 w-4" },
    lg: { btn: "h-11 w-11", icon: "h-5 w-5" },
  };

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isPending) return;
    try {
      await toggle(productId);
      toast({
        description: active
          ? "Removed from your wishlist"
          : "Added to your wishlist",
        duration: 2000,
      });
    } catch {
      toast({
        description: "Could not update wishlist",
        variant: "destructive",
      });
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      data-testid="button-wishlist"
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-white/90 backdrop-blur shadow-sm border border-border/40 transition-all hover:scale-105 hover:bg-white",
        sizes[size].btn,
        active ? "text-primary" : "text-foreground/60",
        className,
      )}
    >
      <Heart
        className={cn(
          sizes[size].icon,
          active && "fill-primary",
          "transition-all",
        )}
      />
    </button>
  );
}
