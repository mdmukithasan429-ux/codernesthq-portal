"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Menu, X, Rocket } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useAuth } from "@/components/providers/AuthProvider";
import toast from "react-hot-toast";

const navLinks = [
    { name: "Services", href: "/services", priority: "essential" as const },
    { name: "Portfolio", href: "/portfolio", priority: "essential" as const },
    { name: "Pricing", href: "/pricing", priority: "essential" as const },
    { name: "Blog", href: "/blog", priority: "secondary" as const },
    { name: "Estimator", href: "/estimator", priority: "secondary" as const },
    { name: "Tools", href: "/tools/image-editor", priority: "tertiary" as const },
    { name: "Job Hunter", href: "/admin/job-hunter", priority: "admin" as const },
    { name: "Contact", href: "/contact", priority: "essential" as const },
];

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const pathname = usePathname();
    const router = useRouter();
    const { appUser, loading, logOut } = useAuth();
    const mobileMenuRef = useRef<HTMLDivElement>(null);
    const lastFocusedRef = useRef<HTMLElement | null>(null);

    // Handle scroll effect
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Focus management for mobile menu
    useEffect(() => {
        if (isOpen) {
            lastFocusedRef.current = document.activeElement as HTMLElement;
            // Focus first focusable element in mobile menu
            setTimeout(() => {
                mobileMenuRef.current?.querySelector<HTMLElement>('a, button')?.focus();
            }, 0);
        } else if (lastFocusedRef.current) {
            lastFocusedRef.current.focus();
        }
    }, [isOpen]);

    // Trap focus in mobile menu
    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        if (!isOpen || e.key !== 'Tab') return;

        const focusableElements = mobileMenuRef.current?.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

        if (!focusableElements || focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
        }
    }, [isOpen]);

    // Close mobile menu on Escape key
    const handleEscape = useCallback((e: KeyboardEvent) => {
        if (e.key === 'Escape' && isOpen) {
            setIsOpen(false);
        }
    }, [isOpen]);

    useEffect(() => {
        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [handleEscape]);

    const handleSignOut = async () => {
        await logOut();
        toast.success('Successfully logged out');
    };

    const toggleMenu = () => setIsOpen(prev => !prev);

    return (
        <nav
            className={cn(
                "sticky top-0 z-[100] w-full bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-all duration-300",
                scrolled ? "py-3 shadow-sm" : "py-5"
            )}
            role="navigation"
            aria-label="Main navigation"
        >
            <div className="container mx-auto px-4 md:px-6">
                <div className="flex items-center justify-between gap-4">
                    <Link href="/" className="flex items-center gap-2 group shrink-0" aria-label="CoderNestHQ Home">
                        <div className="p-2 bg-blue-600 rounded-lg group-hover:rotate-12 transition-transform" aria-hidden="true">
                            <Rocket className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tighter text-foreground whitespace-nowrap">
                            CoderNest<span className="text-primary">HQ</span>
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center justify-end flex-1 gap-2 lg:gap-4 xl:gap-6 2xl:gap-8" role="menubar">
                        <div className="flex items-center gap-2 lg:gap-4 xl:gap-6">
                            {navLinks.map((link) => {
                                // Show essential links from md, secondary from lg, tertiary from xl, admin from 2xl
                                const showAt = {
                                    essential: 'md:flex',
                                    secondary: 'lg:flex',
                                    tertiary: 'xl:flex',
                                    admin: '2xl:flex',
                                }[link.priority];

                                return (
                                    <Link
                                        key={link.name}
                                        href={link.href}
                                        role="menuitem"
                                        aria-current={pathname === link.href ? 'page' : undefined}
                                        className={cn(
                                            "text-sm font-medium transition-colors hover:text-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md whitespace-nowrap",
                                            pathname === link.href ? "text-blue-500" : "text-slate-600 dark:text-slate-400",
                                            showAt
                                        )}
                                    >
                                        {link.name}
                                    </Link>
                                );
                            })}
                        </div>
                        <div className="flex items-center gap-2 lg:gap-4 border-l border-slate-200 dark:border-slate-800 pl-2 lg:pl-4 ml-1 lg:ml-2">
                            <ThemeToggle />

                            {!loading && (
                                appUser ? (
                                    <div className="flex items-center gap-2 lg:gap-3">
                                        <Link
                                            href={(appUser.role === 'SUPER_ADMIN' || appUser.role === 'EMPLOYEE') ? '/admin' : '/dashboard'}
                                            className="px-4 py-2 rounded-full bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-all shadow-md hover:shadow-blue-500/20 active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 whitespace-nowrap"
                                        >
                                            Dashboard
                                        </Link>
                                        <button
                                            onClick={handleSignOut}
                                            className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 rounded-md px-2 py-1"
                                        >
                                            Sign Out
                                        </button>
                                    </div>
                                ) : (
                                    <Link
                                        href="/auth/login"
                                        className="px-6 py-2.5 rounded-full bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 whitespace-nowrap"
                                    >
                                        Get Started
                                    </Link>
                                )
                            )}
                        </div>
                    </div>

                    {/* Mobile Menu Button & Theme Toggle */}
                    <div className="md:hidden flex items-center gap-4">
                        <ThemeToggle />
                        <button
                            type="button"
                            className="text-slate-600 dark:text-slate-300 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                            onClick={toggleMenu}
                            aria-expanded={isOpen}
                            aria-controls="mobile-menu"
                            aria-label={isOpen ? 'Close menu' : 'Open menu'}
                        >
                            {isOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Nav */}
            {isOpen && (
                <motion.div
                    ref={mobileMenuRef}
                    id="mobile-menu"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    onKeyDown={handleKeyDown}
                    className="md:hidden glass absolute top-full left-0 w-full border-b border-slate-200 dark:border-white/10 py-6 px-4 space-y-4 shadow-xl dark:shadow-none"
                    role="menu"
                    aria-orientation="vertical"
                >
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            role="menuitem"
                            className="block text-lg font-medium text-slate-700 dark:text-slate-300 hover:text-blue-500 transition-colors py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md -mx-4 px-4"
                            onClick={() => setIsOpen(false)}
                        >
                            {link.name}
                        </Link>
                    ))}
                    {!loading && (
                        appUser ? (
                            <div className="space-y-3 pt-2">
                                <Link
                                    href={(appUser.role === 'SUPER_ADMIN' || appUser.role === 'EMPLOYEE') ? '/admin' : '/dashboard'}
                                    role="menuitem"
                                    className="block w-full py-3 rounded-xl bg-blue-600 text-white text-center font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 hover:bg-blue-700 transition-colors"
                                    onClick={() => setIsOpen(false)}
                                >
                                    Dashboard
                                </Link>
                                <button
                                    onClick={() => { handleSignOut(); setIsOpen(false); }}
                                    className="block w-full py-3 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white text-center font-bold focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                                >
                                    Sign Out
                                </button>
                            </div>
                        ) : (
                            <Link
                                href="/auth/login"
                                role="menuitem"
                                className="block w-full py-3 rounded-xl bg-blue-600 text-white text-center font-bold mt-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20"
                                onClick={() => setIsOpen(false)}
                            >
                                Get Started
                            </Link>
                        )
                    )}
                </motion.div>
            )}
        </nav>
    );
}
