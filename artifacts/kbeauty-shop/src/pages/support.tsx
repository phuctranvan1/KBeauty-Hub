import { Layout } from "@/components/layout/Layout";
import { useListFaqs } from "@workspace/api-client-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Search, MessageCircle, Package, ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";

export default function Support() {
  const { data: faqs, isLoading } = useListFaqs();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredFaqs = faqs?.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categories = Array.from(new Set(faqs?.map(f => f.category) || []));

  return (
    <Layout>
      <div className="bg-muted/30 py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h1 className="text-3xl md:text-5xl font-serif font-medium mb-6">How can we help?</h1>
          <div className="max-w-xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Search for answers..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-14 rounded-full bg-background border-border text-lg"
            />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16 max-w-6xl">
        <div className="grid md:grid-cols-3 gap-8 mb-20">
          <div className="bg-muted/20 p-8 rounded-2xl text-center border border-border">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl mb-2">Track Order</h3>
            <p className="text-muted-foreground mb-6 text-sm leading-relaxed">Check the status of your recent skincare delivery.</p>
            <Button asChild variant="outline" className="rounded-none w-full border-foreground text-foreground">
              <Link href="/track">Track Now</Link>
            </Button>
          </div>

          <div className="bg-muted/20 p-8 rounded-2xl text-center border border-border">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl mb-2">Contact Us</h3>
            <p className="text-muted-foreground mb-6 text-sm leading-relaxed">Need specific advice? Our beauty advisors are here.</p>
            <Button asChild variant="outline" className="rounded-none w-full border-foreground text-foreground">
              <Link href="/contact">Send a Message</Link>
            </Button>
          </div>

          <div className="bg-muted/20 p-8 rounded-2xl text-center border border-border">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <ArrowRight className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-xl mb-2">Returns</h3>
            <p className="text-muted-foreground mb-6 text-sm leading-relaxed">Learn about our 30-day return and exchange policy.</p>
            <Button asChild variant="outline" className="rounded-none w-full border-foreground text-foreground">
              <Link href="/policy">Read Policy</Link>
            </Button>
          </div>
        </div>

        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-serif font-medium mb-10 text-center">Frequently Asked Questions</h2>
          
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : searchQuery ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground mb-6">Showing results for "{searchQuery}"</p>
              <Accordion type="multiple" className="w-full">
                {filteredFaqs?.map((faq) => (
                  <AccordionItem key={faq.id} value={`faq-${faq.id}`} className="border-border">
                    <AccordionTrigger className="text-left font-serif text-lg hover:text-primary hover:no-underline">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground leading-relaxed">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
                {filteredFaqs?.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    No answers found for your search. Please try a different term or contact us.
                  </div>
                )}
              </Accordion>
            </div>
          ) : (
            <div className="space-y-12">
              {categories.map(category => (
                <div key={category}>
                  <h3 className="text-sm font-medium uppercase tracking-widest text-muted-foreground mb-4 border-b border-border pb-2">
                    {category}
                  </h3>
                  <Accordion type="multiple" className="w-full">
                    {faqs?.filter(f => f.category === category).map((faq) => (
                      <AccordionItem key={faq.id} value={`faq-${faq.id}`} className="border-border">
                        <AccordionTrigger className="text-left font-serif text-lg hover:text-primary hover:no-underline">
                          {faq.question}
                        </AccordionTrigger>
                        <AccordionContent className="text-muted-foreground leading-relaxed">
                          {faq.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
