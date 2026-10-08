import { Metadata } from 'next';
import Link from 'next/link';
import { 
  Scissors, 
  Image as ImageIcon, 
  Sparkles, 
  Layers, 
  Code, 
  CheckCircle2, 
  Clock, 
  UploadCloud, 
  Headphones, 
  ShieldCheck, 
  MonitorPlay,
  ArrowRight,
  Upload
} from 'lucide-react';
import { MotionDiv, MotionH1, MotionP } from '@/components/ui/motion';
import LeadForm from '@/components/forms/LeadForm';

export const metadata: Metadata = {
  title: 'Premium Clipping Path & Photo Editing Services | ClippingBD',
  description: 'Elevate your brand with pixel-perfect image editing, background removal, and high-end retouching.',
};

export const revalidate = 86400;

export default function Page() {
  return (
    <main className="relative min-h-screen bg-background text-foreground transition-colors duration-300">
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 max-w-7xl mx-auto flex flex-col items-center text-center overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] md:w-[800px] h-[400px] md:h-[600px] bg-primary/20 blur-[100px] rounded-full pointer-events-none -z-10" />
        
        <div className="mb-6 bg-primary/10 text-primary border-primary/20 font-medium px-4 py-1.5 rounded-full border inline-flex items-center text-sm">
          Top-Rated Editing Studio
        </div>

        <MotionH1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8"
        >
          Premium Clipping Path & <br className="hidden md:block" />
          <span className="text-primary">
            Professional Photo Editing Services
          </span>
        </MotionH1>

        <MotionP 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-lg md:text-xl text-muted-foreground max-w-3xl mb-12 leading-relaxed"
        >
          Elevate your brand with pixel-perfect image editing, background removal, and high-end retouching. Trusted by global e-commerce businesses and agencies.
        </MotionP>

        <MotionDiv 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
        >
          <Link href="#contact" className="w-full sm:w-auto">
            <button className="w-full sm:w-auto px-8 py-4 rounded-xl bg-primary text-primary-foreground font-bold shadow-lg hover:brightness-110 transition-all flex items-center justify-center gap-2">
              Get Your Free Quote
              <ArrowRight className="w-5 h-5" />
            </button>
          </Link>
          <Link href="#contact" className="w-full sm:w-auto">
            <button className="w-full sm:w-auto px-8 py-4 rounded-xl bg-secondary text-secondary-foreground font-bold hover:bg-muted border border-border transition-all flex items-center justify-center gap-2">
              Upload Images
              <Upload className="w-5 h-5" />
            </button>
          </Link>
        </MotionDiv>
      </section>

      {/* Our Core Services */}
      <section className="py-24 px-4 max-w-7xl mx-auto">
        <MotionDiv 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Our Core Services</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Industry-leading precision for all your image editing needs.
          </p>
        </MotionDiv>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Card 1 */}
          <MotionDiv initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="bg-card text-card-foreground border border-border rounded-2xl p-8 hover:shadow-lg transition-all hover:border-primary/50 group flex flex-col">
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Scissors className="w-7 h-7 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-3">Hand-Drawn Clipping Path & Image Cutout</h3>
            <p className="text-muted-foreground leading-relaxed flex-grow">
              We use the Photoshop Pen Tool for 100% manual, precision-driven clipping paths. Achieve crisp, flawless edges for complex products.
            </p>
          </MotionDiv>
          
          {/* Card 2 */}
          <MotionDiv initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="bg-card text-card-foreground border border-border rounded-2xl p-8 hover:shadow-lg transition-all hover:border-primary/50 group flex flex-col">
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <ImageIcon className="w-7 h-7 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-3">Background Removal for eCommerce</h3>
            <p className="text-muted-foreground leading-relaxed flex-grow">
              Get pure white or transparent backgrounds optimized for Amazon, eBay, and Shopify standards. Ensure your subjects stand out clearly.
            </p>
          </MotionDiv>

          {/* Card 3 */}
          <MotionDiv initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }} className="bg-card text-card-foreground border border-border rounded-2xl p-8 hover:shadow-lg transition-all hover:border-primary/50 group flex flex-col">
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Sparkles className="w-7 h-7 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-3">High-End Photo Retouching</h3>
            <p className="text-muted-foreground leading-relaxed flex-grow">
              From fashion skin retouching to product color correction and dust removal, our experts polish every detail for a flawless look.
            </p>
          </MotionDiv>

          {/* Card 4 */}
          <MotionDiv initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.4 }} className="bg-card text-card-foreground border border-border rounded-2xl p-8 hover:shadow-lg transition-all hover:border-primary/50 group flex flex-col">
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Layers className="w-7 h-7 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-3">Shadow Creation & Ghost Mannequin</h3>
            <p className="text-muted-foreground leading-relaxed flex-grow">
              Add depth and realism to your products with natural drop shadows, reflection shadows, and the invisible mannequin effect.
            </p>
          </MotionDiv>

          {/* Card 5 (Tech Highlight) */}
          <MotionDiv initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.5 }} className="lg:col-span-2 bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20 rounded-2xl p-8 hover:shadow-lg transition-all group flex flex-col md:flex-row gap-6 items-center">
            <div className="w-16 h-16 shrink-0 rounded-2xl bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Code className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-3">Custom Web & Software Solutions</h3>
              <p className="text-muted-foreground leading-relaxed text-lg">
                Beyond image production, we engineer custom SaaS platforms, Next.js web applications, and AI automations to scale your digital business infrastructure.
              </p>
            </div>
          </MotionDiv>
        </div>
      </section>

      {/* Why Choose ClippingBD? */}
      <section className="py-24 px-4 bg-muted/50 border-t border-b border-border">
        <div className="max-w-7xl mx-auto">
          <MotionDiv 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Why Choose ClippingBD?</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              We combine human expertise with robust operational infrastructure.
            </p>
          </MotionDiv>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {[
              { title: "Uncompromised Quality", desc: "100% manual editing by experts.", icon: CheckCircle2 },
              { title: "Fast Turnaround", desc: "12 to 24-hour rapid delivery.", icon: Clock },
              { title: "Affordable Pricing", desc: "Transparent and highly competitive.", icon: ShieldCheck },
              { title: "Secure File Sharing", desc: "FTP, Nextcloud, and Dropbox sync.", icon: UploadCloud },
              { title: "24/7 Dedicated Support", desc: "Always online to assist you.", icon: Headphones },
            ].map((feature, i) => (
              <MotionDiv
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="bg-card text-card-foreground border border-border rounded-xl p-6 text-center hover:border-primary/50 transition-colors shadow-sm"
              >
                <div className="w-12 h-12 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-bold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </MotionDiv>
            ))}
          </div>
        </div>
      </section>

      {/* Before & After Gallery */}
      <section className="py-24 px-4 max-w-7xl mx-auto">
        <MotionDiv 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4">See The ClippingBD Difference</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Witness how our precision editing transforms raw shots into studio-grade visual masterpieces.
          </p>
        </MotionDiv>
        <div className="flex justify-center">
            <div className="w-full max-w-4xl h-64 md:h-96 bg-muted rounded-3xl flex flex-col items-center justify-center border border-border">
                <MonitorPlay className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
                <span className="text-muted-foreground font-medium text-lg">Interactive Gallery Placeholder</span>
            </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section className="py-24 px-4 bg-muted/30 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <MotionDiv 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Pricing Plans</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Transparent pricing designed to scale with your business.
            </p>
          </MotionDiv>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
              {/* Card 1 */}
              <div className="bg-card text-card-foreground border border-border rounded-3xl p-8 shadow-sm flex flex-col hover:border-primary/50 transition-colors h-full">
                  <h3 className="text-2xl font-bold mb-2">Clipping Path</h3>
                  <div className="text-4xl font-extrabold text-primary mb-6">$0.20 <span className="text-lg text-muted-foreground font-normal">/ Image</span></div>
                  <ul className="space-y-4 mb-8 flex-grow">
                      <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-primary shrink-0" /><span className="text-muted-foreground">Hand-drawn paths</span></li>
                      <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-primary shrink-0" /><span className="text-muted-foreground">Simple shapes</span></li>
                      <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-primary shrink-0" /><span className="text-muted-foreground">24h delivery</span></li>
                  </ul>
                  <Link href="#contact" className="w-full py-4 rounded-xl bg-secondary text-secondary-foreground font-bold hover:bg-muted border border-border transition-colors text-center block">
                      Get Started
                  </Link>
              </div>
              {/* Card 2 (Highlighted) */}
              <div className="bg-primary text-primary-foreground rounded-3xl p-8 shadow-xl flex flex-col transform md:-translate-y-4 relative h-full">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background text-foreground border border-border px-4 py-1 rounded-full text-sm font-bold tracking-wider uppercase shadow-md">Popular</div>
                  <h3 className="text-2xl font-bold mb-2">Multi Layer Clipping</h3>
                  <div className="text-4xl font-extrabold mb-6">$1 - $3 <span className="text-lg opacity-80 font-normal">/ Image</span></div>
                  <ul className="space-y-4 mb-8 flex-grow">
                      <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 opacity-90 shrink-0" /><span>Advanced color separation</span></li>
                      <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 opacity-90 shrink-0" /><span>Complex masking</span></li>
                      <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 opacity-90 shrink-0" /><span>Perfect for fashion & furniture</span></li>
                  </ul>
                  <Link href="#contact" className="w-full py-4 rounded-xl bg-background text-foreground font-bold hover:bg-muted transition-colors text-center block shadow-md">
                      Request Quote
                  </Link>
              </div>
              {/* Card 3 */}
              <div className="bg-card text-card-foreground border border-border rounded-3xl p-8 shadow-sm flex flex-col hover:border-primary/50 transition-colors h-full">
                  <h3 className="text-2xl font-bold mb-2">Monthly Packages</h3>
                  <div className="text-3xl font-extrabold mb-6 mt-1 text-primary">Fixed Price</div>
                  <ul className="space-y-4 mb-8 flex-grow">
                      <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-primary shrink-0" /><span className="text-muted-foreground">From $1 / image equivalent</span></li>
                      <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-primary shrink-0" /><span className="text-muted-foreground">Unlimited revisions</span></li>
                      <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-primary shrink-0" /><span className="text-muted-foreground">Priority support</span></li>
                  </ul>
                  <Link href="#contact" className="w-full py-4 rounded-xl bg-secondary text-secondary-foreground font-bold hover:bg-muted border border-border transition-colors text-center block">
                      Chat with Sales
                  </Link>
              </div>
          </div>
        </div>
      </section>

      {/* Contact & Secure Transfer Section */}
      <section id="contact" className="py-24 px-4 max-w-7xl mx-auto">
        <MotionDiv 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-card text-card-foreground border border-border rounded-3xl overflow-hidden shadow-xl"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Left Column: File Transfer */}
            <div className="bg-muted/50 p-10 lg:p-16 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-border">
              <h2 className="text-3xl font-bold mb-6">Secure File Transfer</h2>
              <p className="text-muted-foreground text-lg mb-10">
                  Upload your test images securely and get a free quote within 1 hour. We support massive bulk uploads through enterprise-grade protocols.
              </p>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-background border border-border flex items-center justify-center shrink-0 shadow-sm">
                    <UploadCloud className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">Nextcloud Sync</h4>
                    <p className="text-muted-foreground">Secure, dedicated cloud storage for agency partners.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-background border border-border flex items-center justify-center shrink-0 shadow-sm">
                    <Code className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">SFTP / FTP Access</h4>
                    <p className="text-muted-foreground">Automated bulk transfers for high-volume pipelines.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-background border border-border flex items-center justify-center shrink-0 shadow-sm">
                    <ShieldCheck className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">Quick Share Links</h4>
                    <p className="text-muted-foreground">Paste your Dropbox, Google Drive, or WeTransfer links directly.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Contact Form */}
            <div className="p-10 lg:p-16 bg-background">
              <h2 className="text-3xl font-bold mb-6">Get a Free Quote</h2>
              <LeadForm />
            </div>
          </div>
        </MotionDiv>
      </section>
    </main>
  );
}
