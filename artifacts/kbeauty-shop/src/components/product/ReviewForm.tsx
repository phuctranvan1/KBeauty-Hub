import { useState } from "react";
import { useUser } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateReview,
  getListReviewsQueryKey,
  getGetProductQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Star, Loader2, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ReviewFormProps {
  productId: number;
  productSlug: string;
  onClose?: () => void;
}

export function ReviewForm({
  productId,
  productSlug,
  onClose,
}: ReviewFormProps) {
  const { user } = useUser();
  const { toast } = useToast();
  const qc = useQueryClient();
  const createReview = useCreateReview();

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [author, setAuthor] = useState(user?.fullName || "");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [skinType, setSkinType] = useState<string | undefined>(undefined);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [imageInput, setImageInput] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !title.trim() || !body.trim()) {
      toast({ description: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    try {
      await createReview.mutateAsync({
        productId,
        data: {
          author: author.trim(),
          rating,
          title: title.trim(),
          body: body.trim(),
          skinType: skinType,
          imageUrls,
        },
      });
      await qc.invalidateQueries({
        queryKey: getListReviewsQueryKey(productId),
      });
      await qc.invalidateQueries({
        queryKey: getGetProductQueryKey(productSlug),
      });
      toast({ description: "Thanks for your review!" });
      onClose?.();
    } catch {
      toast({
        description: "Could not submit review",
        variant: "destructive",
      });
    }
  };

  const addImage = () => {
    const url = imageInput.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      toast({ description: "Image URL must start with http(s)://", variant: "destructive" });
      return;
    }
    setImageUrls([...imageUrls, url]);
    setImageInput("");
  };

  return (
    <form onSubmit={submit} className="space-y-5 bg-muted/20 border border-border rounded-lg p-6">
      <h3 className="font-serif text-2xl">Write a review</h3>

      <div>
        <Label className="mb-2 block">Your Rating</Label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setRating(s)}
              onMouseEnter={() => setHoverRating(s)}
              onMouseLeave={() => setHoverRating(0)}
              data-testid={`button-rating-${s}`}
              className="p-1"
            >
              <Star
                className={`w-7 h-7 transition-colors ${
                  s <= (hoverRating || rating)
                    ? "fill-primary text-primary"
                    : "text-muted-foreground/40"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="r-author">Your Name *</Label>
          <Input
            id="r-author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            data-testid="input-review-author"
            required
          />
        </div>
        <div>
          <Label htmlFor="r-skin">Skin Type</Label>
          <Select value={skinType} onValueChange={setSkinType}>
            <SelectTrigger id="r-skin" data-testid="select-review-skintype">
              <SelectValue placeholder="Optional" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dry">Dry</SelectItem>
              <SelectItem value="oily">Oily</SelectItem>
              <SelectItem value="combination">Combination</SelectItem>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="sensitive">Sensitive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="r-title">Title *</Label>
        <Input
          id="r-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. My new holy grail"
          data-testid="input-review-title"
          maxLength={120}
          required
        />
      </div>

      <div>
        <Label htmlFor="r-body">Your Review *</Label>
        <Textarea
          id="r-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Tell others how it worked for you..."
          rows={5}
          data-testid="textarea-review-body"
          maxLength={2000}
          required
        />
      </div>

      <div>
        <Label htmlFor="r-img">Photo URLs (optional)</Label>
        <div className="flex gap-2">
          <Input
            id="r-img"
            value={imageInput}
            onChange={(e) => setImageInput(e.target.value)}
            placeholder="https://..."
            data-testid="input-review-image"
          />
          <Button type="button" variant="outline" onClick={addImage}>
            Add
          </Button>
        </div>
        {imageUrls.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {imageUrls.map((url, i) => (
              <div key={i} className="relative w-16 h-16 rounded overflow-hidden border">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() =>
                    setImageUrls(imageUrls.filter((_, idx) => idx !== i))
                  }
                  className="absolute top-0 right-0 bg-black/60 text-white rounded-bl p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-3 justify-end">
        {onClose && (
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          disabled={createReview.isPending}
          className="rounded-none uppercase tracking-widest text-xs"
          data-testid="button-submit-review"
        >
          {createReview.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            "Submit Review"
          )}
        </Button>
      </div>
    </form>
  );
}
