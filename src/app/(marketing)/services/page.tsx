import { Metadata } from 'next';
import Link from 'next/link'
import { Code2, Globe, LayoutDashboard, BrainCircuit, Palette, Sparkles, ArrowRight, Scissors, Image as ImageIcon } from 'lucide-react'
import { MotionDiv, MotionH1, MotionP } from '@/components/ui/motion'

export const metadata: Metadata = {
  title: 'Our Services | ClippingBD',
  description: 'Explore our core offerings including premium image production and enterprise web development.',
  openGraph: {
    title: 'Our Services | ClippingBD',
    description: 'Explore our core offerings including premium image production and enterprise web development.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Our Services | ClippingBD',
    description: 'Explore our core offerings including premium image production and enterprise web development.',
  }
};

// Incremental Static Regeneration (ISR) - Cache on global Edge CDN for 24h (stale-while-revalidate)
export const revalidate = 86400;

export default function ServicesPage() {
  return (
    <main className="relative min-h-screen bg-background text-foreground overflow-hidden pt-28 pb-24 transition-colors duration-300">
      {/* Background ambient glows */}
      <div className="absolute top-20 right-0 w-[600px] h-[600px] bg-primary/10 blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-20 left-0 w-[600px] h-[600px] bg-secondary/10 blur-[120px] pointer-events-none -z-10" />

      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 text-center mb-24">
        <MotionH1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6"
        >
          Our <span className="text-primary">Core Offerings</span>
        </MotionH1>
        <MotionP
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-lg text-muted-foreground max-w-2xl mx-auto"
        >
          Two distinct disciplines, one standard of excellence. We deliver breathtaking visual production and world-class software engineering.
        </MotionP>
      </div>

      {/* SECTION A: Professional Image Production */}
      <section id="image" className="max-w-7xl mx-auto px-4 mb-32">
        <MotionDiv
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-4">
            <Sparkles className="w-4 h-4" /> Section A
          </div>
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-foreground">Professional Image Production</h2>
          <p className="text-muted-foreground text-lg max-w-3xl">
            A dual-engine approach to visual perfection. Choose between high-volume eCommerce processing or hire our pro retouchers for high-end campaigns.
          </p>
        </MotionDiv>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: "Clipping Path & Cutout",
              desc: "100% hand-drawn paths by expert designers ensuring pixel-perfect edges for complex products.",
              icon: Scissors,
            },
            {
              title: "High-End Retouching",
              desc: "From fashion skin retouching to product color correction, our experts polish every detail for a flawless look.",
              icon: Palette,
            },
            {
              title: "eCommerce Background Removal",
              desc: "Pure white or transparent backgrounds optimized for Amazon, eBay, and Shopify standards.",
              icon: ImageIcon,
            }
          ].map((item, i) => (
            <MotionDiv
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-card text-card-foreground border border-border backdrop-blur-md rounded-2xl p-8 hover:border-primary/50 transition-colors shadow-sm"
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center mb-6">
                <item.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">{item.title}</h3>
              <p className="text-muted-foreground">{item.desc}</p>
            </MotionDiv>
          ))}
        </div>
      </section>

      {/* SECTION B: Enterprise Web Development */}
      <section id="web" className="max-w-7xl mx-auto px-4">
        <MotionDiv
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/30 border border-secondary/50 text-secondary-foreground text-sm font-semibold mb-4">
            <Code2 className="w-4 h-4" /> Section B
          </div>
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-foreground">Enterprise Web Development</h2>
          <p className="text-muted-foreground text-lg max-w-3xl">
            We architect and build scalable, secure, and blazing-fast web applications. From internal tools to complex multi-tenant SaaS products, our engineering team handles it all.
          </p>
        </MotionDiv>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: "Custom SaaS Platforms",
              desc: "Multi-tenant architectures built with Next.js and Supabase. Scalable, secure, and ready for global audiences.",
              icon: Globe,
            },
            {
              title: "Internal Admin Panels",
              desc: "Streamline your operations with complex, data-heavy dashboards tailored to your exact business logic.",
              icon: LayoutDashboard,
            },
            {
              title: "Headless CMS Integrations",
              desc: "Omnichannel content delivery systems that give marketing teams absolute freedom without compromising performance.",
              icon: Code2,
            }
          ].map((item, i) => (
            <MotionDiv
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-card text-card-foreground border border-border backdrop-blur-md rounded-2xl p-8 hover:border-primary/50 transition-colors shadow-sm"
            >
              <div className="w-12 h-12 rounded-lg bg-secondary/50 border border-secondary/50 flex items-center justify-center mb-6">
                <item.icon className="w-6 h-6 text-secondary-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">{item.title}</h3>
              <p className="text-muted-foreground">{item.desc}</p>
            </MotionDiv>
          ))}
        </div>
      </section>
    </main>
  )
}
