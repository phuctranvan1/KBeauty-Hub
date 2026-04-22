import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useChatMessage } from "@workspace/api-client-react";
import { Link } from "wouter";

type Message = {
  role: "user" | "assistant" | "system";
  content: string;
  recommendations?: any[];
};

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hello, I'm Sora. How can I help you find the perfect skincare ritual today?" }
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const chatMutation = useChatMessage();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || chatMutation.isPending) return;

    const userMsg: Message = { role: "user", content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");

    try {
      const response = await chatMutation.mutateAsync({
        data: { messages: newMessages.map(({ role, content }) => ({ role, content })) }
      });
      
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: response.reply,
        recommendations: response.recommendations
      }]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "I'm sorry, I'm having trouble connecting right now. Please try again later." 
      }]);
    }
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg transition-transform duration-300 z-50 ${isOpen ? "scale-0" : "scale-100"}`}
        size="icon"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>

      <div 
        className={`fixed bottom-6 right-6 w-[350px] max-w-[calc(100vw-3rem)] bg-background border rounded-2xl shadow-xl z-50 flex flex-col overflow-hidden transition-all duration-300 origin-bottom-right ${
          isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0 pointer-events-none"
        }`}
        style={{ height: "500px", maxHeight: "calc(100vh - 6rem)" }}
      >
        <div className="bg-primary text-primary-foreground px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-white/20 p-1.5 rounded-full">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-medium text-sm">Sora</h3>
              <p className="text-[10px] opacity-80">Soomu Beauty Advisor</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-8 w-8 rounded-full hover:bg-white/20 text-white">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/30" ref={scrollRef}>
          {messages.map((msg, i) => (
            <div key={i} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
              <div 
                className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm ${
                  msg.role === "user" 
                    ? "bg-primary text-primary-foreground rounded-tr-sm" 
                    : "bg-white border text-foreground rounded-tl-sm"
                }`}
              >
                {msg.content}
              </div>
              
              {msg.recommendations && msg.recommendations.length > 0 && (
                <div className="mt-2 flex gap-2 overflow-x-auto w-full pb-2 snap-x">
                  {msg.recommendations.map(product => (
                    <Link key={product.id} href={`/shop/${product.slug}`} className="snap-start flex-none w-32">
                      <Card className="h-full overflow-hidden hover-elevate border-muted cursor-pointer transition-colors hover:border-primary/50">
                        <div className="aspect-square bg-muted/20 relative">
                          <img src={product.imageUrl} alt={product.name} className="object-cover w-full h-full" />
                        </div>
                        <CardContent className="p-2">
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{product.brand}</p>
                          <p className="text-xs font-medium line-clamp-1 mt-0.5">{product.name}</p>
                          <p className="text-xs font-medium mt-1">${product.price}</p>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          {chatMutation.isPending && (
            <div className="flex items-start">
              <div className="bg-white border text-foreground rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1">
                <span className="animate-bounce w-1.5 h-1.5 bg-muted-foreground rounded-full"></span>
                <span className="animate-bounce w-1.5 h-1.5 bg-muted-foreground rounded-full" style={{ animationDelay: "0.2s" }}></span>
                <span className="animate-bounce w-1.5 h-1.5 bg-muted-foreground rounded-full" style={{ animationDelay: "0.4s" }}></span>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="p-3 bg-white border-t flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about routines, ingredients..."
            className="flex-1 rounded-full bg-muted/50 border-transparent focus-visible:ring-1"
          />
          <Button type="submit" size="icon" disabled={!input.trim() || chatMutation.isPending} className="rounded-full shrink-0">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </>
  );
}
