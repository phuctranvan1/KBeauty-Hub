import { Layout } from "@/components/layout/Layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Policy() {
  return (
    <Layout>
      <div className="bg-muted/30 py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h1 className="text-3xl md:text-5xl font-serif font-medium mb-4">Policies & Terms</h1>
          <p className="text-muted-foreground">Everything you need to know about shopping with Soomu.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Tabs defaultValue="shipping" className="w-full">
          <TabsList className="grid w-full md:w-auto grid-cols-2 md:grid-cols-4 mb-8 bg-muted/50 p-1">
            <TabsTrigger value="shipping">Shipping</TabsTrigger>
            <TabsTrigger value="returns">Returns</TabsTrigger>
            <TabsTrigger value="privacy">Privacy</TabsTrigger>
            <TabsTrigger value="terms">Terms</TabsTrigger>
          </TabsList>
          
          <div className="prose prose-sm md:prose-base max-w-none prose-headings:font-serif prose-headings:font-medium prose-p:text-muted-foreground">
            <TabsContent value="shipping" className="space-y-6 animate-in fade-in duration-500">
              <h2>Shipping Policy</h2>
              <p>We process and ship orders Monday through Friday, excluding holidays. Orders placed after 2 PM EST will be processed the following business day.</p>
              
              <h3>Domestic Shipping (US)</h3>
              <ul>
                <li><strong>Standard Shipping:</strong> $5.95 (Free on orders over $50). Delivery in 3-5 business days.</li>
                <li><strong>Express Shipping:</strong> $12.95. Delivery in 2 business days.</li>
              </ul>

              <h3>International Shipping</h3>
              <p>We currently ship to select international destinations. Shipping rates and delivery times vary by location and will be calculated at checkout. Please note that international customers are responsible for any applicable customs duties and taxes.</p>
              
              <h3>Order Tracking</h3>
              <p>Once your order ships, you will receive a confirmation email with a tracking link. You can also track your order directly on our website using your order number and email address.</p>
            </TabsContent>

            <TabsContent value="returns" className="space-y-6 animate-in fade-in duration-500">
              <h2>Returns & Exchanges</h2>
              <p>We want you to love your Soomu ritual. If you are not completely satisfied with your purchase, we accept returns within 30 days of delivery.</p>

              <h3>Eligibility</h3>
              <ul>
                <li>Products must be gently used (no more than 20% empty) or unopened.</li>
                <li>Original packaging should be included if possible.</li>
                <li>Sets and bundles must be returned complete.</li>
              </ul>

              <h3>How to Return</h3>
              <p>Please contact our support team with your order number to initiate a return. We will provide you with a prepaid return shipping label (a $5.00 deduction will be taken from your refund to cover return shipping costs).</p>

              <h3>Refunds</h3>
              <p>Once we receive and inspect your return, refunds will be processed to the original form of payment within 5-7 business days.</p>
            </TabsContent>

            <TabsContent value="privacy" className="space-y-6 animate-in fade-in duration-500">
              <h2>Privacy Policy</h2>
              <p>At Soomu, we respect your privacy and are committed to protecting your personal data. This policy outlines how we collect, use, and safeguard your information.</p>

              <h3>Information We Collect</h3>
              <p>We collect information you provide directly to us when making a purchase, creating an account, or contacting customer support. This may include your name, email address, shipping address, and payment information.</p>

              <h3>How We Use Your Information</h3>
              <ul>
                <li>To process and fulfill your orders</li>
                <li>To communicate with you about your orders, products, and services</li>
                <li>To improve our website and customer experience</li>
                <li>To prevent fraud and enhance security</li>
              </ul>

              <h3>Data Sharing</h3>
              <p>We do not sell your personal information to third parties. We only share data with trusted service providers who assist us in operating our website, conducting our business, or serving our users (e.g., payment processors, shipping partners).</p>
            </TabsContent>

            <TabsContent value="terms" className="space-y-6 animate-in fade-in duration-500">
              <h2>Terms of Service</h2>
              <p>Welcome to Soomu. By accessing or using our website, you agree to be bound by these Terms of Service.</p>

              <h3>Use of Website</h3>
              <p>You may use our website for lawful purposes only. You must not use our site in any way that violates applicable local or international laws or regulations.</p>

              <h3>Product Information</h3>
              <p>We make every effort to display the colors, textures, and details of our products accurately. However, we cannot guarantee that your device's display will accurately reflect the actual product. Formulations may change, and you should always refer to the physical product packaging for the most up-to-date ingredient list.</p>

              <h3>Intellectual Property</h3>
              <p>All content on this website, including text, graphics, logos, images, and software, is the property of Soomu and is protected by intellectual property laws.</p>
              
              <h3>Limitation of Liability</h3>
              <p>Soomu shall not be liable for any direct, indirect, incidental, or consequential damages arising out of your use of our website or products.</p>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </Layout>
  );
}
