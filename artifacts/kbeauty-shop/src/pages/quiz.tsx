import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProductCard } from "@/components/product/ProductCard";
import { useQuizRecommend } from "@workspace/api-client-react";
import { Sparkles, Check, ArrowRight, ArrowLeft, RotateCcw, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";

const SKIN_TYPES = [
  { value: "dry", label: "Dry", desc: "Tight, flaky, sometimes itchy" },
  { value: "oily", label: "Oily", desc: "Shiny T-zone, visible pores" },
  { value: "combination", label: "Combination", desc: "Oily T-zone, dry cheeks" },
  { value: "normal", label: "Normal", desc: "Balanced, rare flare-ups" },
  { value: "sensitive", label: "Sensitive", desc: "Reactive, easily irritated" },
];

const CONCERNS = [
  { value: "hydration", label: "Hydration" },
  { value: "anti-aging", label: "Fine Lines" },
  { value: "brightening", label: "Dull Skin" },
  { value: "acne", label: "Breakouts" },
  { value: "redness", label: "Redness" },
  { value: "pores", label: "Pores" },
  { value: "dark-spots", label: "Dark Spots" },
  { value: "texture", label: "Texture" },
];

const GOALS = [
  "Glass-skin glow",
  "A simple daily ritual",
  "Soothe & calm",
  "Anti-aging defense",
];

export default function Quiz() {
  const [step, setStep] = useState(0);
  const [skinType, setSkinType] = useState<string>("");
  const [concerns, setConcerns] = useState<string[]>([]);
  const [goal, setGoal] = useState<string>("");
  const recommend = useQuizRecommend();

  const handleSubmit = () => {
    recommend.mutate({
      data: { skinType: skinType as any, concerns, goal: goal || undefined },
    });
    setStep(3);
  };

  const reset = () => {
    setStep(0);
    setSkinType("");
    setConcerns([]);
    setGoal("");
    recommend.reset();
  };

  const toggleConcern = (c: string) => {
    setConcerns((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
    );
  };

  return (
    <Layout>
      <div className="bg-gradient-to-b from-primary/5 to-background py-16">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <Sparkles className="w-8 h-8 text-primary mx-auto mb-4" />
          <h1 className="font-serif text-4xl md:text-5xl font-medium mb-3">
            Find Your Ritual
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Answer three quick questions and we'll craft a personalized K-beauty routine just for you.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-3xl">
        {/* Progress */}
        {step < 3 && (
          <div className="flex items-center gap-2 mb-10">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i <= step ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step-0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <h2 className="font-serif text-2xl md:text-3xl mb-8">
                What's your skin type?
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {SKIN_TYPES.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => setSkinType(s.value)}
                    data-testid={`option-skintype-${s.value}`}
                    className={`text-left p-5 border-2 rounded-lg transition-all hover:border-primary ${
                      skinType === s.value
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-medium text-lg">{s.label}</h3>
                      {skinType === s.value && (
                        <Check className="w-5 h-5 text-primary" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{s.desc}</p>
                  </button>
                ))}
              </div>
              <div className="flex justify-end mt-8">
                <Button
                  size="lg"
                  disabled={!skinType}
                  onClick={() => setStep(1)}
                  className="rounded-none uppercase tracking-widest text-xs"
                  data-testid="button-next-quiz"
                >
                  Next <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <h2 className="font-serif text-2xl md:text-3xl mb-3">
                What are your top concerns?
              </h2>
              <p className="text-muted-foreground mb-8">Pick up to 3.</p>
              <div className="flex flex-wrap gap-3">
                {CONCERNS.map((c) => {
                  const active = concerns.includes(c.value);
                  return (
                    <button
                      key={c.value}
                      onClick={() => toggleConcern(c.value)}
                      data-testid={`option-concern-${c.value}`}
                      className={`px-5 py-3 rounded-full border-2 text-sm font-medium transition-all ${
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:border-primary"
                      }`}
                    >
                      {active && <Check className="inline w-4 h-4 mr-1.5" />}
                      {c.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-between mt-8">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setStep(0)}
                  className="rounded-none uppercase tracking-widest text-xs"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button
                  size="lg"
                  disabled={concerns.length === 0}
                  onClick={() => setStep(2)}
                  className="rounded-none uppercase tracking-widest text-xs"
                >
                  Next <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <h2 className="font-serif text-2xl md:text-3xl mb-8">
                What's your routine goal?
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {GOALS.map((g) => (
                  <button
                    key={g}
                    onClick={() => setGoal(g)}
                    className={`p-5 border-2 rounded-lg transition-all hover:border-primary text-center ${
                      goal === g
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                  >
                    <p className="font-medium">{g}</p>
                  </button>
                ))}
              </div>
              <div className="flex justify-between mt-8">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setStep(1)}
                  className="rounded-none uppercase tracking-widest text-xs"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button
                  size="lg"
                  onClick={handleSubmit}
                  className="rounded-none uppercase tracking-widest text-xs"
                  data-testid="button-submit-quiz"
                >
                  See My Ritual <Sparkles className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {recommend.isPending && (
                <div className="text-center py-24">
                  <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Curating your perfect ritual...
                  </p>
                </div>
              )}
              {recommend.error && (
                <div className="text-center py-12">
                  <p className="text-destructive mb-4">
                    Something went wrong. Please try again.
                  </p>
                  <Button onClick={reset}>Restart</Button>
                </div>
              )}
              {recommend.data && (
                <div className="space-y-12">
                  <div className="text-center">
                    <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-xs uppercase tracking-widest mb-4">
                      <Sparkles className="w-3 h-3" /> Your Ritual
                    </div>
                    <h2 className="font-serif text-3xl md:text-4xl mb-3">
                      {recommend.data.routine.length}-Step Ritual for{" "}
                      <span className="capitalize">{recommend.data.skinType}</span> Skin
                    </h2>
                    <p className="text-muted-foreground">
                      Tailored for{" "}
                      {recommend.data.concerns
                        .map((c) => c.replace(/-/g, " "))
                        .join(", ")}
                      .
                    </p>
                  </div>

                  {recommend.data.routine.length > 0 && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                      {recommend.data.routine.map((r, idx) => (
                        <Card
                          key={r.product.id}
                          className="p-4 border-border/60"
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium">
                              {idx + 1}
                            </div>
                            <span className="text-xs uppercase tracking-widest text-muted-foreground">
                              {r.step}
                            </span>
                          </div>
                          <Link href={`/shop/${r.product.slug}`}>
                            <div className="aspect-square bg-muted/30 rounded mb-3 overflow-hidden">
                              <img
                                src={r.product.imageUrl}
                                alt={r.product.name}
                                className="w-full h-full object-cover hover:scale-105 transition-transform"
                              />
                            </div>
                            <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
                              {r.product.brand}
                            </p>
                            <p className="text-sm font-medium line-clamp-2 mb-2">
                              {r.product.name}
                            </p>
                            <p className="text-sm font-medium">
                              ${r.product.price}
                            </p>
                          </Link>
                        </Card>
                      ))}
                    </div>
                  )}

                  {recommend.data.recommendations.length > 0 && (
                    <div>
                      <h3 className="font-serif text-2xl mb-6">
                        You might also love
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
                        {recommend.data.recommendations
                          .slice(0, 4)
                          .map((p, i) => (
                            <ProductCard key={p.id} product={p} index={i} />
                          ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-3 justify-center pt-8 border-t">
                    <Button
                      variant="outline"
                      onClick={reset}
                      size="lg"
                      className="rounded-none uppercase tracking-widest text-xs"
                    >
                      <RotateCcw className="w-4 h-4 mr-2" /> Retake Quiz
                    </Button>
                    <Button
                      asChild
                      size="lg"
                      className="rounded-none uppercase tracking-widest text-xs"
                    >
                      <Link href="/build-routine">
                        Build a Bundle <ArrowRight className="w-4 h-4 ml-2" />
                      </Link>
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
