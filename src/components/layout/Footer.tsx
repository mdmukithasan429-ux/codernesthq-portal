import Link from "next/link";
import { Rocket, Mail, Phone, MapPin } from "lucide-react";
import { prisma } from '@/lib/prisma';
import PlatformIcon from "@/components/common/PlatformIcon";
import { getPublicSocialLinks } from "@/lib/actions/social-links.actions";

const footerLinks = {
    quickLinks: [
        { name: "About Us", href: "/about" },
        { name: "Services", href: "/services" },
        { name: "Portfolio", href: "/portfolio" },
        { name: "Blog", href: "/blog" },
        { name: "Contact", href: "/contact" },
    ],
    legal: [
        { name: "Privacy Policy", href: "/privacy-policy" },
        { name: "Terms of Service", href: "/terms-and-conditions" },
    ],
};

export default async function Footer() {
    let settings = null;
    try {
        settings = await prisma.systemSettings.findUnique({ where: { id: 'global_settings' } });
    } catch {
        // ignore
    }

    const siteName = "ClippingBD";
    const primaryEmail = "info@clippingbd.com";
    const phone = "+8801749616724";

    let socialLinks: any[] = [];
    try {
        const res = await getPublicSocialLinks();
        if (res.success && res.data) {
            socialLinks = res.data;
        }
    } catch (e) {
        console.error("Failed to load social links in footer", e);
    }

    return (
        <footer className="bg-background border-t border-border pt-20 pb-10 transition-colors duration-300">
            <div className="container mx-auto px-4 md:px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                    <div className="space-y-6 lg:col-span-1">
                        <Link href="/" className="flex items-center gap-2 group">
                            {settings?.logoUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={settings.logoUrl} alt={siteName} className="h-8 w-auto object-contain" />
                            ) : (
                                <>
                                    <div className="p-2 bg-primary rounded-lg">
                                        <Rocket className="w-5 h-5 text-primary-foreground" />
                                    </div>
                                    <span className="text-xl font-bold tracking-tighter text-foreground">
                                        {siteName}
                                    </span>
                                </>
                            )}
                        </Link>
                        <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
                            ClippingBD — Your 24/7 global partner for high-volume image production and robust web solutions.
                        </p>
                        <div className="space-y-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <Mail className="w-4 h-4 text-primary" />
                                <a href={`mailto:${primaryEmail}`} className="hover:text-primary transition-colors">{primaryEmail}</a>
                            </div>
                            <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4 text-primary" />
                                <a href={`tel:${phone}`} className="hover:text-primary transition-colors">{phone}</a>
                            </div>
                        </div>
                        <div className="flex gap-3 flex-wrap pt-2">
                            {socialLinks.length > 0 ? (
                                socialLinks.map((link) => (
                                    <a
                                        key={link.id}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={link.label || link.platform}
                                        className="p-2.5 rounded-lg bg-secondary hover:bg-muted text-muted-foreground hover:text-foreground transition-all border border-border"
                                        title={link.label}
                                    >
                                        <PlatformIcon platform={link.platform} className="w-5 h-5 transition-colors duration-200" />
                                    </a>
                                ))
                            ) : (
                                <>
                                    <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-lg bg-secondary hover:bg-muted text-muted-foreground hover:text-foreground transition-all border border-border">
                                        <PlatformIcon platform="TWITTER_X" className="w-5 h-5 transition-colors duration-200" />
                                    </a>
                                    <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-lg bg-secondary hover:bg-muted text-muted-foreground hover:text-foreground transition-all border border-border">
                                        <PlatformIcon platform="LINKEDIN" className="w-5 h-5 transition-colors duration-200" />
                                    </a>
                                </>
                            )}
                        </div>
                    </div>

                    <div>
                        <h4 className="text-foreground font-semibold mb-6">Quick Links</h4>
                        <ul className="space-y-4">
                            {footerLinks.quickLinks.map((link) => (
                                <li key={link.name}>
                                    <Link href={link.href} className="text-muted-foreground hover:text-foreground transition-colors text-sm">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-foreground font-semibold mb-6">Legal</h4>
                        <ul className="space-y-4">
                            {footerLinks.legal.map((link) => (
                                <li key={link.name}>
                                    <Link href={link.href} className="text-muted-foreground hover:text-foreground transition-colors text-sm">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-foreground font-semibold mb-6">Newsletter</h4>
                        <p className="text-muted-foreground text-sm mb-6">Subscribe for the latest updates in design and tech.</p>
                        <form className="relative">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="w-full bg-background border border-border rounded-xl py-3 px-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-muted-foreground"
                            />
                            <button className="absolute right-2 top-2 p-1.5 bg-primary rounded-lg hover:brightness-110 transition-all">
                                <Mail className="w-4 h-4 text-primary-foreground" />
                            </button>
                        </form>
                    </div>
                </div>

                <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-muted-foreground text-xs text-center md:text-left">
                        © 2009-2026 {siteName}. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}
