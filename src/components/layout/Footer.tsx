import Link from "next/link";
import { Rocket, Mail } from "lucide-react";
import { prisma } from '@/lib/prisma';
import PlatformIcon from "@/components/common/PlatformIcon";
import { getPublicSocialLinks } from "@/lib/actions/social-links.actions";
import { PlatformType } from "@prisma/client";

const footerLinks = {
    company: [
        { name: "About Us", href: "/about" },
        { name: "Portfolio", href: "/portfolio" },
        { name: "Blog", href: "/blog" },
        { name: "Contact", href: "/contact" },
    ],
    services: [
        { name: "Web Development", href: "/services" },
        { name: "SaaS Solutions", href: "/services" },
        { name: "AI Integration", href: "/services" },
        { name: "UI/UX Design", href: "/services" },
    ],
    legal: [
        { name: "Privacy Policy", href: "/privacy-policy" },
        { name: "Terms of Service", href: "/terms-and-conditions" },
        { name: "About", href: "/about" },
        { name: "Contact", href: "/contact" },
    ],
};

interface SocialLink {
  id: string;
  platform: PlatformType;
  label: string;
  url: string;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export default async function Footer() {
    let settings = null;
    try {
        settings = await prisma.systemSettings.findUnique({ where: { id: 'global_settings' } });
    } catch {
        // ignore
    }

    const siteName = settings?.siteName || "CoderNestHQ";
    const primaryEmail = settings?.primaryEmail || "contact@codernesthq.online";

    let socialLinks: SocialLink[] = [];
    try {
        const res = await getPublicSocialLinks();
        if (res.success && res.data) {
            socialLinks = res.data;
        }
    } catch (e) {
        console.error("Failed to load social links in footer", e);
    }

    return (
        <footer className="bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-white/5 pt-20 pb-10 transition-colors duration-300" role="contentinfo">
            <div className="container mx-auto px-4 md:px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                    <div className="space-y-6">
                        <Link href="/" className="flex items-center gap-2 group" aria-label={`${siteName} Home`}>
                            {settings?.logoUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={settings.logoUrl} alt="" className="h-8 w-auto object-contain" aria-hidden="true" />
                            ) : (
                                <>
                                    <div className="p-2 bg-blue-600 rounded-lg" aria-hidden="true">
                                        <Rocket className="w-5 h-5 text-white" />
                                    </div>
                                    <span className="text-xl font-bold tracking-tighter text-slate-900 dark:text-white">
                                        {siteName}
                                    </span>
                                </>
                            )}
                        </Link>
                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed max-w-xs">
                            We build modern, scalable digital products for forward-thinking companies. Transforming ideas into powerful realities.
                        </p>
                        <nav aria-label="Social media links">
                            <ul className="flex gap-3 flex-wrap" role="list">
                                {socialLinks.length > 0 ? (
                                    socialLinks.map((link) => (
                                        <li key={link.id}>
                                            <a
                                                href={link.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={link.label || link.platform}
                                                className="p-2.5 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-white/5 dark:hover:bg-white/10 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-all border border-transparent dark:border-white/5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                                            >
                                                <PlatformIcon platform={link.platform} className="w-5 h-5 transition-colors duration-200" aria-hidden="true" />
                                            </a>
                                        </li>
                                    ))
                                ) : (
                                    <li>
                                        <span className="text-slate-400 dark:text-slate-500 text-xs">
                                            Connect with us via contact form
                                        </span>
                                    </li>
                                )}
                            </ul>
                        </nav>
                    </div>

                    <nav aria-label="Company links">
                        <h4 className="text-slate-900 dark:text-white font-semibold mb-6">Company</h4>
                        <ul className="space-y-4" role="list">
                            {footerLinks.company.map((link) => (
                                <li key={link.name}>
                                    <Link href={link.href} className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-sm">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <nav aria-label="Services links">
                        <h4 className="text-slate-900 dark:text-white font-semibold mb-6">Services</h4>
                        <ul className="space-y-4" role="list">
                            {footerLinks.services.map((link) => (
                                <li key={link.name}>
                                    <Link href={link.href} className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-sm">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <section aria-labelledby="newsletter-heading">
                        <h4 id="newsletter-heading" className="text-slate-900 dark:text-white font-semibold mb-6">Newsletter</h4>
                        <p className="text-slate-600 dark:text-slate-400 text-sm mb-6">Subscribe for the latest updates in tech and design.</p>
                        <form className="relative" aria-label="Newsletter subscription">
                            <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                            <input
                                type="email"
                                id="newsletter-email"
                                placeholder="Enter your email"
                                className="w-full bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl py-3 px-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                            />
                            <button type="submit" className="absolute right-2 top-2 p-1.5 bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2" aria-label="Subscribe">
                                <Mail className="w-4 h-4 text-white" aria-hidden="true" />
                            </button>
                        </form>
                    </section>
                </div>

                <div className="pt-8 border-t border-slate-200 dark:border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-slate-500 text-xs text-center md:text-left">
                        © {new Date().getFullYear()} {siteName}. All rights reserved. <br/>
                        <span className="mt-1 inline-block">Contact: <a href={`mailto:${primaryEmail}`} className="hover:text-blue-500 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-sm">{primaryEmail}</a></span>
                    </p>
                    <nav aria-label="Legal links">
                        <ul className="flex gap-6" role="list">
                            {footerLinks.legal.map((link) => (
                                <li key={link.name}>
                                    <Link href={link.href} className="text-slate-500 hover:text-slate-700 dark:hover:text-white text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-sm">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>
            </div>
        </footer>
    );
}
