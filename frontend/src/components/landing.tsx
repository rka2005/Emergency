'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import {
    Clock, Truck, ShieldCheck, Headphones, RotateCcw,
    FileText, ArrowRight, CheckCircle2,
    Upload, Camera, PhoneCall,
    Check, ChevronDown, ChevronUp, X, Menu,
    ShoppingBag, Coins, BadgePercent,
    CheckCircle, MessageCircle, Mail, Building2
} from 'lucide-react';

export interface LandingProps {
    onNavigateLogin?: (mode?: 'signin' | 'signup') => void;
    onNavigateDashboard?: () => void;
}

const PRICE_COMPARISON = [
    { item: 'Dolo 650mg (Strip of 15)', chemistPrice: 36, sastaPrice: 24, savings: '33%' },
    { item: 'Augmentin 625 Duo (Strip of 10)', chemistPrice: 223, sastaPrice: 156, savings: '30%' },
    { item: 'Lantus Insulin Pen 3ml (Cold-Chain)', chemistPrice: 715, sastaPrice: 535, savings: '25%' },
    { item: 'Telma 40mg for BP (Strip of 30)', chemistPrice: 245, sastaPrice: 147, savings: '40%' },
    { item: 'Allegra 120mg Allergy (Strip of 10)', chemistPrice: 218, sastaPrice: 152, savings: '30%' },
    { item: 'Accu-Chek Active 50 Test Strips', chemistPrice: 1049, sastaPrice: 785, savings: '25%' },
];

const FAQ_ITEMS = [
    {
        question: 'How does Sasta Bazar deliver medicines in under 1 hour?',
        answer:
            'We operate automated micro-pharmacy dark stores within a 3–4 km radius across city zones. When an order is placed, a registered pharmacist packs and seals the medicine within 4 minutes, and our dedicated delivery fleet delivers it directly to your doorstep in 30–60 minutes.',
    },
    {
        question: 'How are Sasta Bazar prices so much lower than local chemists?',
        answer:
            'Local chemists mark up prices to pay high retail rentals and distributor commissions. Sasta Bazar procures directly in bulk from verified pharmaceutical manufacturers and passes the entire wholesale margin directly to patients at minimal, honest prices.',
    },
    {
        question: 'Are all medicines available on Sasta Bazar?',
        answer:
            'Yes! We stock over 50,000+ formulations across chronic care (Diabetes, Blood Pressure, Thyroid, Heart), daily acute relief, antibiotics, cold-chain insulin pens, vaccines, pediatric care, and surgical essentials.',
    },
    {
        question: 'How does the 3-Days Return Policy work?',
        answer:
            'We offer a 100% hassle-free, no-questions-asked 3-day return policy. If you ordered the wrong pack size or your doctor modified your prescription, request a return in 1 click. Our rider picks up the intact sealed product from your home with zero pickup fees, and your refund is credited immediately.',
    },
    {
        question: 'How do I upload my doctor prescription?',
        answer:
            'Tap "Upload Rx" anywhere on the site to upload a photo or PDF. Our certified pharmacists review the prescription in under 3 minutes, confirm exact dosages, and auto-generate your bill at minimal prices.',
    },
    {
        question: 'Is 24/7 pharmacist support always available?',
        answer:
            'Yes. Our toll-free emergency helpline (1800-890-SASTA) and WhatsApp assistance are operated 24 hours a day, 7 days a week by licensed pharmacists, including free doctor callbacks for prescription assistance.',
    },
];

export default function LandingPage({ onNavigateLogin, onNavigateDashboard }: LandingProps = {}) {
    const [isRxModalOpen, setIsRxModalOpen] = useState(false);
    const [rxSimulatedState, setRxSimulatedState] = useState<'idle' | 'uploading' | 'verified'>('idle');
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
    const [connectMessageSent, setConnectMessageSent] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleSimulateRxUpload = () => {
        setRxSimulatedState('uploading');
        setTimeout(() => {
            setRxSimulatedState('verified');
        }, 1200);
    };

    const handleResetRxModal = () => {
        setRxSimulatedState('idle');
        setIsRxModalOpen(false);
    };

    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-emerald-600 selection:text-white">

            {/* Top Professional Utility Bar */}
            <div className="bg-transparent text-slate-600 text-[11px] py-2 px-4 border-b border-slate-100">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            CDSCO Licensed Pharmacy • 100% Genuine Direct Sourcing
                        </span>
                        <span className="hidden md:inline text-slate-300">|</span>
                        <span className="hidden md:inline text-slate-600 font-medium">
                            1-Hour Express Dispatch Hub Active
                        </span>
                    </div>

                    <div className="flex items-center gap-4 text-slate-600 font-medium">
                        <a
                            href="tel:18008907278"
                            className="text-slate-900 hover:text-emerald-700 transition flex items-center gap-1 font-bold"
                        >
                            <PhoneCall className="w-3 h-3 text-emerald-600" /> 24/7 Helpline: 1800-890-SASTA
                        </a>
                        <a
                            href="#connect"
                            className="hidden sm:inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 transition"
                        >
                            <MessageCircle className="w-3 h-3 text-emerald-600" /> WhatsApp Support
                        </a>
                    </div>
                </div>
            </div>

            {/* Main Professional Navbar with Logo Colors */}
            <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-100/70 shadow-xs">
                <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-2 sm:gap-4">

                    {/* Logo with official sasta-bazar.png */}
                    <Link href="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0 group">
                        <img
                            src="/sasta-bazar.png"
                            alt="Sasta-Bazar Logo"
                            className="h-9 w-9 sm:h-11 sm:w-11 object-contain rounded-xl shadow-xs border border-emerald-100 group-hover:scale-105 transition transform"
                        />
                        <div>
                            <div className="flex items-center gap-1.5">
                                <span className="text-lg sm:text-2xl font-black tracking-tight text-emerald-950">
                                    Sasta<span className="text-emerald-600">Bazar</span>
                                </span>
                                <span className="hidden sm:inline-block text-[10px] bg-emerald-100 text-emerald-900 font-extrabold px-1.5 py-0.5 rounded-md border border-emerald-200 uppercase tracking-wider">
                                    Fast & Affordable
                                </span>
                            </div>
                            <p className="hidden xs:block text-[9px] sm:text-[10px] font-bold text-slate-400 -mt-0.5 tracking-wider uppercase">
                                India&apos;s Honest Pharmacy
                            </p>
                        </div>
                    </Link>

                    {/* Clean Streamlined Navigation Links */}
                    <nav className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-700">
                        <a href="#about" className="hover:text-emerald-600 transition">About</a>
                        <a href="#features" className="hover:text-emerald-600 transition">Features</a>
                        <a href="#faqs" className="hover:text-emerald-600 transition">FAQs</a>
                        <a href="#connect" className="hover:text-emerald-600 transition">Connect</a>
                    </nav>

                    {/* Action CTAs */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        <button
                            onClick={() => setIsRxModalOpen(true)}
                            id="upload-prescription-nav-btn"
                            className="btn-press inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold text-xs rounded-xl border border-emerald-200 transition cursor-pointer"
                        >
                            <Upload className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Upload Rx</span>
                        </button>

                        <Link
                            href="/dashboard"
                            onClick={(e) => {
                                if (onNavigateDashboard) {
                                    e.preventDefault();
                                    onNavigateDashboard();
                                }
                            }}
                            id="order-medicines-nav-btn"
                            className="btn-press hidden sm:inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition shadow-xs cursor-pointer"
                        >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Browse Store</span>
                        </Link>

                        {/* Sign In opens the beautiful popup modal */}
                        <button
                            type="button"
                            onClick={() => {
                                if (onNavigateLogin) {
                                    onNavigateLogin('signin');
                                }
                            }}
                            id="signin-nav-btn"
                            className="btn-press px-3.5 sm:px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-extrabold rounded-xl shadow-sm transition cursor-pointer"
                        >
                            Sign In
                        </button>

                        {/* Mobile Hamburger Menu Button */}
                        <button
                            type="button"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="btn-press md:hidden p-2 rounded-xl text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                            aria-label="Toggle navigation menu"
                        >
                            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>
                    </div>

                </div>

                {/* Mobile Dropdown Menu */}
                {isMobileMenuOpen && (
                    <div className="md:hidden border-t border-emerald-100/80 bg-white/98 backdrop-blur-xl px-4 py-4 space-y-3 shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
                        <nav className="flex flex-col space-y-2 text-sm font-bold text-slate-800">
                            <a
                                href="#about"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="px-3 py-2 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition"
                            >
                                About Sasta Bazar
                            </a>
                            <a
                                href="#features"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="px-3 py-2 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition"
                            >
                                6 Key Features
                            </a>
                            <a
                                href="#minimal-pricing"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="px-3 py-2 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition"
                            >
                                Minimal Prices Benchmark
                            </a>
                            <a
                                href="#faqs"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="px-3 py-2 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition"
                            >
                                FAQs
                            </a>
                            <a
                                href="#connect"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="px-3 py-2 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition"
                            >
                                Connect & Helpline
                            </a>
                        </nav>
                        <div className="pt-2 border-t border-slate-100 flex gap-2">
                            <Link
                                href="/dashboard"
                                onClick={(e) => {
                                    setIsMobileMenuOpen(false);
                                    if (onNavigateDashboard) {
                                        e.preventDefault();
                                        onNavigateDashboard();
                                    }
                                }}
                                className="btn-press flex-1 py-2.5 text-center bg-slate-900 text-white font-bold text-xs rounded-xl"
                            >
                                Browse All Medicines →
                            </Link>
                        </div>
                    </div>
                )}
            </header>

            {/* Hero Section */}
            <section className="relative overflow-hidden pt-8 pb-14 lg:pt-14 lg:pb-20 bg-gradient-to-b from-emerald-50/40 via-teal-50/20 to-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">

                        {/* Left Column: Value Prop */}
                        <div className="lg:col-span-7 space-y-6">

                            {/* Trust Badge with Red Cross Accent from logo */}
                            <div className="inline-flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100/90 text-emerald-900 text-xs font-bold border border-emerald-200 shadow-xs">
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                                    India&apos;s Most Affordable Medicine Service
                                </span>
                                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 text-red-700 text-xs font-bold border border-red-200">
                                    <Clock className="w-3.5 h-3.5 text-red-600" /> Doorstep Drop in ≤ 60 Mins
                                </span>
                            </div>

                            {/* Headline */}
                            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-950 leading-[1.14]">
                                Medicines at <span className="bg-gradient-to-r from-red-500 to-amber-500 bg-clip-text text-transparent underline decoration-yellow-300 decoration-wavy decoration-2">Minimal Price.</span>
                                <br />
                                Delivered in <span className="text-slate-900">Under 60 Minutes.</span>
                            </h1>

                            {/* Subtitle */}
                            <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                                Welcome to <strong>Sasta Bazar</strong>. We bypass retail chemist markups and store rents to deliver verified prescription medicines & daily healthcare essentials directly to your home in under 1 hour, backed by 24/7 pharmacist support and a 3-day return policy.
                            </p>

                            {/* 6 Key Highlights Pills */}
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 max-w-xl text-xs font-bold text-slate-700">
                                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-emerald-100 shadow-xs hover:scale-[1.02] transition-transform">
                                    <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>1. Fast 1-Hr Delivery</span>
                                </div>
                                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-emerald-100 shadow-xs hover:scale-[1.02] transition-transform">
                                    <Coins className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>2. Minimal Price</span>
                                </div>
                                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-emerald-100 shadow-xs hover:scale-[1.02] transition-transform">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>3. All Medicines</span>
                                </div>
                                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-emerald-100 shadow-xs hover:scale-[1.02] transition-transform">
                                    <Headphones className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>4. 24/7 Support</span>
                                </div>
                                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-emerald-100 shadow-xs hover:scale-[1.02] transition-transform">
                                    <RotateCcw className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>5. 3-Days Return</span>
                                </div>
                                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-emerald-100 shadow-xs hover:scale-[1.02] transition-transform">
                                    <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>6. Rx Upload</span>
                                </div>
                            </div>

                            {/* Primary Call to Actions */}
                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                <Link
                                    href="/dashboard"
                                    onClick={(e) => {
                                        if (onNavigateDashboard) {
                                            e.preventDefault();
                                            onNavigateDashboard();
                                        }
                                    }}
                                    id="hero-order-now-btn"
                                    className="btn-press inline-flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold rounded-xl shadow-md shadow-emerald-700/20 text-xs sm:text-sm cursor-pointer"
                                >
                                    <ShoppingBag className="w-4 h-4" />
                                    <span>Order Medicines (1-Hr Delivery)</span>
                                    <ArrowRight className="w-4 h-4 ml-1" />
                                </Link>

                                <button
                                    type="button"
                                    onClick={() => setIsRxModalOpen(true)}
                                    id="hero-upload-rx-btn"
                                    className="btn-press inline-flex items-center gap-2 px-6 py-3.5 bg-white hover:bg-emerald-50/50 text-slate-800 font-bold rounded-xl border border-slate-200 shadow-xs text-xs sm:text-sm cursor-pointer"
                                >
                                    <Camera className="w-4 h-4 text-emerald-600" />
                                    <span>Upload Doctor Prescription</span>
                                </button>
                            </div>

                            {/* Trust Metrics Strip */}
                            <div className="pt-4 grid grid-cols-3 gap-3 sm:gap-4 border-t border-slate-200/70 max-w-xl">
                                <div>
                                    <p className="text-xl sm:text-2xl font-black text-slate-900">41 Mins</p>
                                    <p className="text-[11px] sm:text-xs text-slate-500 font-medium">Avg Doorstep SLA</p>
                                </div>
                                <div>
                                    <p className="text-xl sm:text-2xl font-black text-emerald-600">20% - 70%</p>
                                    <p className="text-[11px] sm:text-xs text-slate-500 font-medium">Minimal Price Savings</p>
                                </div>
                                <div>
                                    <p className="text-xl sm:text-2xl font-black text-slate-900">100%</p>
                                    <p className="text-[11px] sm:text-xs text-slate-500 font-medium">Batch Verified Genuine</p>
                                </div>
                            </div>

                        </div>

                        {/* Right Column: Dynamic Delivery Lottie Animation */}
                        <div className="lg:col-span-5 flex flex-col items-center justify-center">
                            <div className="w-full max-w-[480px] sm:max-w-[560px] lg:max-w-[620px] flex items-center justify-center">
                                <DotLottieReact
                                    src="https://lottie.host/d050666e-c51e-4b45-938b-8cda5403cbeb/vnYXza3fBB.lottie"
                                    loop
                                    autoplay
                                    style={{
                                        width: "100%",
                                        height: "100%",
                                        transform: "scale(1.4)",
                                        transformOrigin: "center",
                                        marginBottom: "20px",
                                    }}
                                />
                            </div>

                            {/* Micro-badge under animation */}
                            <div className="mt-3 mb-4 lg:mb-2 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/95 border border-emerald-200/80 text-xs font-extrabold text-emerald-950 shadow-xs">
                                <span className="relative flex h-2.5 w-2.5">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                                </span>
                                <span>1-Hour Express Dispatch Hub Active</span>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* About Section */}
            <section id="about" className="py-20 bg-white border-t border-slate-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-12 gap-12 items-center">

                        <div className="lg:col-span-6 space-y-5">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-900 text-xs font-bold uppercase tracking-wider border border-emerald-200">
                                <Building2 className="w-3.5 h-3.5 text-emerald-700" /> About Sasta Bazar
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight leading-tight">
                                India&apos;s Honest, Patient-First Pharmacy Network
                            </h2>
                            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                                Sasta Bazar was founded on a simple principle: <strong>healthcare and life-saving medicines should be genuinely affordable and immediately accessible</strong>.
                            </p>
                            <p className="text-slate-600 text-sm leading-relaxed">
                                Traditional retail pharmacies add 20% to 50% markups to cover expensive commercial rents, middlemen, and distributor cuts. We changed that by building automated dark-store micro-pharmacies located within 3–4 km of residential neighborhoods. By procuring directly from pharmaceutical manufacturers in bulk, we pass 100% of the wholesale savings directly to you with guaranteed 1-hour doorstep delivery.
                            </p>

                            <div className="grid sm:grid-cols-3 gap-4 pt-2">
                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                                    <h4 className="text-lg font-black text-slate-900">0% Markups</h4>
                                    <p className="text-[11px] text-slate-500 mt-0.5">Wholesale factory rates</p>
                                </div>
                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                                    <h4 className="text-lg font-black text-emerald-700">≤ 60 Mins</h4>
                                    <p className="text-[11px] text-slate-500 mt-0.5">Average dispatch speed</p>
                                </div>
                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                                    <h4 className="text-lg font-black text-slate-900">100% Licensed</h4>
                                    <p className="text-[11px] text-slate-500 mt-0.5">CDSCO registered</p>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-6 bg-gradient-to-br from-emerald-50 via-teal-50 to-white rounded-3xl p-8 border border-emerald-100 shadow-sm space-y-6">
                            <div className="flex items-center gap-4">
                                <img
                                    src="/sasta-bazar.png"
                                    alt="Sasta-Bazar App"
                                    className="h-16 w-16 object-contain rounded-2xl shadow-md border border-white"
                                />
                                <div>
                                    <h3 className="text-xl font-black text-slate-900">Our Medical Promise</h3>
                                    <p className="text-xs text-slate-500">Fast. Affordable. Transparent.</p>
                                </div>
                            </div>

                            <div className="space-y-3.5 text-xs text-slate-700">
                                <div className="flex items-start gap-3 p-3 rounded-xl bg-white border border-emerald-100">
                                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                    <div>
                                        <strong className="block text-slate-900">Authentic Formulations Only</strong>
                                        Every medicine has printed batch numbers, manufacturing dates, and verified QR codes.
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3 rounded-xl bg-white border border-emerald-100">
                                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                    <div>
                                        <strong className="block text-slate-900">Certified Cold-Chain (2°C–8°C)</strong>
                                        Insulin pens and biologics travel in specialized IoT temperature-regulated boxes.
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3 rounded-xl bg-white border border-emerald-100">
                                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                    <div>
                                        <strong className="block text-slate-900">Registered Pharmacists on Duty</strong>
                                        Qualified D.Pharm & B.Pharm specialists inspect every prescription before courier handoff.
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* 6 Key Features Section */}
            <section id="features" className="py-20 bg-slate-50/70 border-y border-slate-200/70">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                            Core Superpowers
                        </span>
                        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                            6 Key Features Designed Around You
                        </h2>
                        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                            Fast delivery, minimal prices, complete inventory, round-the-clock help, risk-free returns, and seamless prescription upload.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">

                        {/* Feature 1: Fast Delivery */}
                        <div className="p-7 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all duration-200 flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center font-black">
                                    <Truck className="w-6 h-6" />
                                </div>
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-900 text-[10px] font-bold uppercase tracking-wider">
                                    Feature 1 • Hyper-Local Hubs
                                </div>
                                <h3 className="text-xl font-black text-slate-900">
                                    Fast Delivery (Within 1 Hr)
                                </h3>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                    Medical emergencies cannot wait. Our dark-store pharmacy hubs are situated within 3–4 km of your residence. As soon as your order is confirmed, a dedicated express courier delivers directly to your door in <strong>under 60 minutes</strong>.
                                </p>
                            </div>

                            <div className="pt-5 mt-5 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    <span>Insulated cold-box packing for insulin & biologics</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    <span>Single-order dedicated dispatch with zero multi-batch delays</span>
                                </div>
                            </div>
                        </div>

                        {/* Feature 2: Minimal Price */}
                        <div className="p-7 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all duration-200 flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center font-black">
                                    <Coins className="w-6 h-6" />
                                </div>
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-900 text-[10px] font-bold uppercase tracking-wider">
                                    Feature 2 • Honest Wholesale Rates
                                </div>
                                <h3 className="text-xl font-black text-slate-900">
                                    Guaranteed Minimal Price
                                </h3>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                    Healthcare should never be inflated with retail commissions. We eliminate middlemen, multiple distributors, and high shop rentals. By procuring directly from authorized pharmaceutical manufacturers, we provide medicines at <strong>20% to 70% below regular chemist MRP</strong>.
                                </p>
                            </div>

                            <div className="pt-5 mt-5 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    <span>Transparent flat discounts with no hidden convenience fees</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    <span>Permanent savings on chronic monthly prescriptions</span>
                                </div>
                            </div>
                        </div>

                        {/* Feature 3: All Medicine Available */}
                        <div className="p-7 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all duration-200 flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center font-black">
                                    <ShieldCheck className="w-6 h-6" />
                                </div>
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-900 text-[10px] font-bold uppercase tracking-wider">
                                    Feature 3 • 50,000+ Formulations
                                </div>
                                <h3 className="text-xl font-black text-slate-900">
                                    All Medicines Available
                                </h3>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                    Never hear &ldquo;Yeh medicine khatam ho gayi hai&rdquo; again. We stock an exhaustive inventory of over 50,000+ formulations: chronic care (Diabetes, Cardiac, Hypertension, Thyroid), acute relief, antibiotics, pediatric syrups, and approved generic substitutes.
                                </p>
                            </div>

                            <div className="pt-5 mt-5 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    <span>100% manufacturer batch number and expiry printed</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    <span>Automated hub inventory prevents unexpected stock-outs</span>
                                </div>
                            </div>
                        </div>

                        {/* Feature 4: 24/7 Support */}
                        <div className="p-7 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all duration-200 flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center font-black">
                                    <Headphones className="w-6 h-6" />
                                </div>
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-900 text-[10px] font-bold uppercase tracking-wider">
                                    Feature 4 • Round-The-Clock
                                </div>
                                <h3 className="text-xl font-black text-slate-900">
                                    24/7 Dedicated Support
                                </h3>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                    Medical emergencies happen at any hour. Our team of registered pharmacists is available <strong>24 hours a day, 7 days a week</strong> on our toll-free hotline and WhatsApp. Need help understanding a dosage, checking drug interactions, or placing a midnight order? We are always here.
                                </p>
                            </div>

                            <div className="pt-5 mt-5 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    <span>Toll-free 1800-890-SASTA & WhatsApp direct support</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    <span>Free 3-minute tele-consultation doctor callbacks</span>
                                </div>
                            </div>
                        </div>

                        {/* Feature 5: 3-Days Return */}
                        <div className="p-7 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all duration-200 flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center font-black">
                                    <RotateCcw className="w-6 h-6" />
                                </div>
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-900 text-[10px] font-bold uppercase tracking-wider">
                                    Feature 5 • 100% Risk Free
                                </div>
                                <h3 className="text-xl font-black text-slate-900">
                                    3-Days Easy Return Policy
                                </h3>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                    Doctor changed the dosage or prescribed an alternative? Local chemists flatly refuse returns, but at Sasta Bazar, we give you a <strong>3-Day Hassle-Free Return Policy</strong>. A courier rider will pick up intact sealed medicines from your home with zero pickup charges and immediate refund.
                                </p>
                            </div>

                            <div className="pt-5 mt-5 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    <span>Doorstep pickup with no questions asked</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    <span>Instant refund directly to your UPI or Bank Account</span>
                                </div>
                            </div>
                        </div>

                        {/* Feature 6: Prescription Upload */}
                        <div className="p-7 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all duration-200 flex flex-col justify-between">
                            <div className="space-y-4">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center font-black">
                                    <FileText className="w-6 h-6" />
                                </div>
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-900 text-[10px] font-bold uppercase tracking-wider">
                                    Feature 6 • 1-Click Verification
                                </div>
                                <h3 className="text-xl font-black text-slate-900">
                                    Prescription Upload Support
                                </h3>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                    Doctor handwriting confusing? Don&apos;t spend 15 minutes typing medicine names. Simply take a photo of your doctor prescription or upload a PDF. Our certified pharmacists read it, verify exact strengths and quantities, and create your order cart in <strong>under 3 minutes</strong>.
                                </p>
                            </div>

                            <div className="pt-5 mt-5 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    <span>Smart verification for all government & private clinic slips</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    <span>Auto-generates transparent bill before confirmation</span>
                                </div>
                            </div>
                        </div>

                    </div>

                </div>
            </section>

            {/* Transparent Price Match Comparison (Kept on Landing Page, removed from header) */}
            <section id="minimal-pricing" className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    <div className="grid lg:grid-cols-12 gap-12 items-center">

                        <div className="lg:col-span-5 space-y-5">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-900 text-xs font-bold uppercase tracking-wider border border-emerald-200">
                                <BadgePercent className="w-3.5 h-3.5 text-emerald-600" /> Minimal Price Guarantee
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 leading-tight">
                                Why Pay Full MRP at Offline Chemists?
                            </h2>
                            <p className="text-slate-600 text-sm leading-relaxed">
                                Offline medical shops charge full printed MRP to cover retail rent, distributor margins, and storefront overhead. Sasta Bazar works with certified direct pharmacy fulfillment hubs, bringing you honest minimal prices for everyday and chronic medication.
                            </p>

                            <div className="space-y-3 pt-2">
                                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                                    <div className="p-2 bg-emerald-100 text-emerald-900 rounded-xl font-bold">
                                        <ShieldCheck className="w-5 h-5 text-emerald-700" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-900">Zero Fake or Near-Expiry Products</h4>
                                        <p className="text-xs text-slate-500">Every strip has a minimum 12-month expiry warranty with genuine batch QR codes.</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                                    <div className="p-2 bg-emerald-100 text-emerald-900 rounded-xl font-bold">
                                        <RotateCcw className="w-5 h-5 text-emerald-700" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-900">3-Days Money-Back Return Protection</h4>
                                        <p className="text-xs text-slate-500">If you ever get an extra medicine by mistake, return it seamlessly within 3 days.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-2">
                                <Link
                                    href="/dashboard"
                                    onClick={(e) => {
                                        if (onNavigateDashboard) {
                                            e.preventDefault();
                                            onNavigateDashboard();
                                        }
                                    }}
                                    className="btn-press inline-flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl transition shadow-xs"
                                >
                                    <span>Explore All Prices in Catalog</span>
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </div>

                        {/* Comparison Table */}
                        <div className="lg:col-span-7">
                            <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-lg border border-slate-200/80 space-y-4">
                                <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                                    <div>
                                        <h3 className="text-base sm:text-lg font-black text-slate-900">Live Price Comparison</h3>
                                        <p className="text-xs text-slate-500">Benchmark across top prescribed Indian medications</p>
                                    </div>
                                    <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-full border border-emerald-200">
                                        Average 32% Savings
                                    </span>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead>
                                            <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                                                <th className="py-2.5 px-2">Popular Medicine</th>
                                                <th className="py-2.5 px-2 text-center text-slate-500">Regular Chemist MRP</th>
                                                <th className="py-2.5 px-2 text-center text-emerald-900 font-bold bg-emerald-50/70 rounded-t-lg">Sasta Bazar Price</th>
                                                <th className="py-2.5 px-2 text-right text-emerald-700 font-bold">Your Savings</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 font-medium">
                                            {PRICE_COMPARISON.map((row) => (
                                                <tr key={row.item} className="hover:bg-slate-50/70 transition">
                                                    <td className="py-3 px-2 font-bold text-slate-900">{row.item}</td>
                                                    <td className="py-3 px-2 text-center text-slate-400 line-through">₹{row.chemistPrice}</td>
                                                    <td className="py-3 px-2 text-center font-black text-emerald-900 bg-emerald-50/40">
                                                        ₹{row.sastaPrice}
                                                    </td>
                                                    <td className="py-3 px-2 text-right font-black text-emerald-700">
                                                        {row.savings} Saved
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="p-3 rounded-xl bg-slate-50 text-[11px] text-slate-500 flex items-center justify-between">
                                    <span>* Guaranteed minimal price. Free delivery on all orders above ₹199.</span>
                                </div>
                            </div>
                        </div>

                    </div>

                </div>
            </section>

            {/* Frequently Asked Questions (FAQ) Section */}
            <section id="faqs" className="py-20 bg-slate-50/70 border-t border-slate-200/70">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

                    <div className="text-center space-y-3 mb-12">
                        <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                            Got Questions?
                        </span>
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                            Frequently Asked Questions About Sasta Bazar
                        </h2>
                        <p className="text-slate-600 text-sm">
                            Clear answers on how we guarantee 1-hour delivery, minimal prices, and seamless returns.
                        </p>
                    </div>

                    <div className="space-y-3">
                        {FAQ_ITEMS.map((faq, index) => {
                            const isOpen = openFaqIndex === index;
                            return (
                                <div
                                    key={faq.question}
                                    className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden transition"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                                        className="btn-press w-full py-4 px-6 text-left flex items-center justify-between gap-4 font-bold text-slate-900 text-xs sm:text-sm hover:text-emerald-800 transition cursor-pointer"
                                    >
                                        <span>{faq.question}</span>
                                        <span className="p-1 rounded-lg bg-slate-50 text-slate-500 shrink-0 border border-slate-200/60 transition-transform duration-200">
                                            {isOpen ? <ChevronUp className="w-4 h-4 text-emerald-700" /> : <ChevronDown className="w-4 h-4" />}
                                        </span>
                                    </button>
                                    {isOpen && (
                                        <div className="px-6 pb-4.5 pt-0.5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/40 animate-in fade-in duration-150">
                                            {faq.answer}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                </div>
            </section>

            {/* Connect Section */}
            <section id="connect" className="py-20 bg-white border-t border-slate-200/70">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                            Always Here For You
                        </span>
                        <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
                            Connect with Sasta Bazar
                        </h2>
                        <p className="text-slate-600 text-sm">
                            Reach our licensed pharmacists, customer care, and emergency dispatch teams 24 hours a day, 7 days a week.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">

                        {/* Phone Card */}
                        <div className="p-7 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-4 hover:border-emerald-300 transition">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                                <PhoneCall className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-black text-slate-900">24/7 Emergency Helpline</h3>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                Connect directly with on-duty pharmacists for emergency dispatch, dosage advice, or prescription renewal callbacks.
                            </p>
                            <a
                                href="tel:18008907278"
                                className="inline-flex items-center gap-2 text-sm font-black text-emerald-700 hover:text-emerald-800 pt-1"
                            >
                                <span>1800-890-SASTA (Toll-Free)</span>
                                <ArrowRight className="w-4 h-4" />
                            </a>
                        </div>

                        {/* WhatsApp Card */}
                        <div className="p-7 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-4 hover:border-emerald-300 transition">
                            <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
                                <MessageCircle className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-black text-slate-900">Instant WhatsApp Support</h3>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                Send a quick WhatsApp message to upload prescriptions, inquire about rare formulations, or check live rider location.
                            </p>
                            <a
                                href="https://wa.me/919876543210"
                                target="_blank"
                                rel="noreferrer"
                                className="btn-press inline-flex items-center gap-2 text-sm font-black text-emerald-700 hover:text-emerald-800 pt-1"
                            >
                                <span>+91 98765 43210</span>
                                <ArrowRight className="w-4 h-4" />
                            </a>
                        </div>

                        {/* Email & Hub Card */}
                        <div className="p-7 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-4 hover:border-emerald-300 transition">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                                <Mail className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-black text-slate-900">Email & Central Hub</h3>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                For corporate bulk medicine supplies, partner queries, or official regulatory documentation.
                            </p>
                            <a
                                href="mailto:support@sastabazar.health"
                                className="btn-press inline-flex items-center gap-2 text-sm font-black text-emerald-700 hover:text-emerald-800 pt-1"
                            >
                                <span>support@sastabazar.health</span>
                                <ArrowRight className="w-4 h-4" />
                            </a>
                        </div>

                    </div>

                    {/* Quick Callback Box */}
                    <div className="mt-10 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-emerald-900 to-teal-950 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
                        <div className="space-y-1 text-center md:text-left">
                            <h4 className="text-lg font-black">Need a Pharmacist to Call You Back in 3 Minutes?</h4>
                            <p className="text-xs text-emerald-200">Leave your phone number and our registered medical team will reach out immediately.</p>
                        </div>
                        {connectMessageSent ? (
                            <div className="bg-emerald-800/90 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 animate-in fade-in">
                                <Check className="w-4 h-4" /> Callback requested! Our pharmacist will call you in 3 minutes.
                            </div>
                        ) : (
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    setConnectMessageSent(true);
                                }}
                                className="flex items-center gap-2 w-full md:w-auto"
                            >
                                <input
                                    type="tel"
                                    required
                                    placeholder="+91 Mobile Number"
                                    className="px-4 py-2.5 rounded-xl bg-white/10 text-white text-xs placeholder:text-emerald-200/60 border border-emerald-500/30 focus:outline-none focus:bg-white/20 w-full md:w-56"
                                />
                                <button
                                    type="submit"
                                    className="btn-press px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl transition shrink-0 cursor-pointer"
                                >
                                    Request Callback
                                </button>
                            </form>
                        )}
                    </div>

                </div>
            </section>

            {/* Prescription Upload Simulator Modal */}
            {isRxModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) handleResetRxModal();
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/65 backdrop-blur-md animate-backdrop-fade"
                >
                    <div className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-5 sm:p-8 shadow-2xl border border-emerald-100/60 space-y-5 relative animate-modal-pop">

                        <button
                            onClick={handleResetRxModal}
                            aria-label="Close prescription upload dialog"
                            className="btn-press absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 active:scale-90 transition-all cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-emerald-50 text-emerald-800 rounded-2xl border border-emerald-100">
                                <FileText className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-slate-900">Upload Doctor Prescription</h3>
                                <p className="text-xs text-slate-500">Key Feature 6 • Licensed Pharmacist Verification</p>
                            </div>
                        </div>

                        {rxSimulatedState === 'idle' && (
                            <div className="space-y-4">
                                <div className="border-2 border-dashed border-emerald-300 rounded-2xl p-6 text-center bg-emerald-50/20 hover:bg-emerald-50/50 transition space-y-3">
                                    <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center">
                                        <Camera className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">Snap a Photo or Drag Rx PDF/Image</p>
                                        <p className="text-xs text-slate-500 mt-1">Supports JPG, PNG, PDF up to 15MB</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleSimulateRxUpload}
                                        className="btn-press px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
                                    >
                                        Select File or Try Demo Slip
                                    </button>
                                </div>

                                <div className="bg-slate-50 p-3.5 rounded-xl text-xs text-slate-600 space-y-1.5 border border-slate-100">
                                    <p className="font-bold text-slate-800">What happens after you upload?</p>
                                    <p>1. Our registered pharmacist reviews medicine names & dosages in 3 mins.</p>
                                    <p>2. We apply Sasta Bazar minimal prices (saving you 20%–70%).</p>
                                    <p>3. Express rider is dispatched for 1-hour doorstep delivery.</p>
                                </div>
                            </div>
                        )}

                        {rxSimulatedState === 'uploading' && (
                            <div className="py-10 text-center space-y-4">
                                <div className="w-12 h-12 mx-auto rounded-full border-4 border-emerald-700 border-t-transparent animate-spin" />
                                <div>
                                    <h4 className="text-sm font-black text-slate-900">Scanning Formulations & Checking Drug Interactions...</h4>
                                    <p className="text-xs text-slate-500 mt-1">Pharmacist on duty: Dr. Neha Verma (Reg #PB-48192)</p>
                                </div>
                            </div>
                        )}

                        {rxSimulatedState === 'verified' && (
                            <div className="space-y-4 animate-in zoom-in-95 duration-200">
                                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1.5">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle className="w-5 h-5 text-emerald-700 shrink-0" />
                                        <h4 className="text-sm font-black">Prescription Verified Successfully!</h4>
                                    </div>
                                    <p className="text-xs text-emerald-800">
                                        3 prescribed items confirmed in stock at Sector 18 Express Dark Store Hub.
                                    </p>
                                </div>

                                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                                    <div className="flex justify-between font-semibold text-slate-700">
                                        <span>Augmentin 625 Duo (Strip of 10)</span>
                                        <span className="text-emerald-800 font-bold">₹156 (Save 30%)</span>
                                    </div>
                                    <div className="flex justify-between font-semibold text-slate-700">
                                        <span>Pan-D Capsule PR (Strip of 15)</span>
                                        <span className="text-emerald-800 font-bold">₹139 (Save 30%)</span>
                                    </div>
                                    <div className="flex justify-between font-semibold text-slate-700">
                                        <span>Allegra 120mg (Strip of 10)</span>
                                        <span className="text-emerald-800 font-bold">₹152 (Save 30%)</span>
                                    </div>
                                    <div className="pt-2 border-t border-slate-200 flex justify-between font-black text-slate-900 text-sm">
                                        <span>Total Sasta Bazar Bill</span>
                                        <span className="text-emerald-800">₹447 (Free 1-Hr Delivery)</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <Link
                                        href="/dashboard"
                                        onClick={(e) => {
                                            setIsRxModalOpen(false);
                                            if (onNavigateDashboard) {
                                                e.preventDefault();
                                                onNavigateDashboard();
                                            }
                                        }}
                                        className="btn-press flex-1 py-3 text-center bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold text-xs rounded-xl shadow-xs transition"
                                    >
                                        Proceed to 1-Hour Dispatch →
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={handleResetRxModal}
                                        className="btn-press py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
                                    >
                                        Done
                                    </button>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            )}

            {/* Clean Pharmacy Footer */}
            <footer className="bg-slate-950 text-slate-400 text-xs py-14 border-t border-slate-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
                        <div className="col-span-2 space-y-3">
                            <div className="flex items-center gap-2.5 text-white">
                                <img
                                    src="/sasta-bazar.png"
                                    alt="Sasta-Bazar"
                                    className="h-9 w-9 object-contain rounded-xl"
                                />
                                <span className="text-xl font-black tracking-tight text-white">
                                    Sasta<span className="text-emerald-400">Bazar</span>
                                </span>
                            </div>
                            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
                                India&apos;s trusted discount pharmacy network. Dedicated to making life-saving healthcare and chronic medicines accessible with minimal prices, 1-hour doorstep delivery, 24/7 pharmacist support, and 3-days return protection.
                            </p>
                            <p className="text-[11px] text-slate-500 font-medium">
                                Licensed Retail & Cold-Chain Pharmacy Network • Reg #DL-7849/2026 • CDSCO Compliant
                            </p>
                        </div>

                        <div>
                            <h4 className="text-white font-bold text-sm mb-3">Quick Navigation</h4>
                            <ul className="space-y-2 text-xs">
                                <li><a href="#about" className="hover:text-white transition">About Sasta Bazar</a></li>
                                <li><a href="#features" className="hover:text-white transition">6 Key Features</a></li>
                                <li><a href="#minimal-pricing" className="hover:text-white transition">Minimal Price Table</a></li>
                                <li><a href="#faqs" className="hover:text-white transition">Frequently Asked Questions</a></li>
                                <li><a href="#connect" className="hover:text-white transition">Connect & Helpline</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-white font-bold text-sm mb-3">Popular Categories</h4>
                            <ul className="space-y-2 text-xs">
                                <li><Link href="/dashboard" className="hover:text-white transition">Fever & Pain Relief</Link></li>
                                <li><Link href="/dashboard" className="hover:text-white transition">Diabetes & Insulin Pens</Link></li>
                                <li><Link href="/dashboard" className="hover:text-white transition">Cardiac & Hypertension</Link></li>
                                <li><Link href="/dashboard" className="hover:text-white transition">Cold, Cough & Immunity</Link></li>
                                <li><Link href="/dashboard" className="hover:text-white transition">First Aid & BP Monitors</Link></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-white font-bold text-sm mb-3">24/7 Emergency Support</h4>
                            <ul className="space-y-2 text-xs">
                                <li className="font-bold text-emerald-400">Toll-Free: 1800-890-SASTA</li>
                                <li>WhatsApp: +91 98765 43210</li>
                                <li>support@sastabazar.health</li>
                                <li>Sector 18 Automated Hub, NCR</li>
                            </ul>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
                        <p>© 2026 Sasta Bazar Health Technologies Pvt. Ltd. All rights reserved.</p>
                        <div className="flex gap-6">
                            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
                            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
                            <span className="hover:text-slate-400 cursor-pointer">3-Days Return & Refund Policy</span>
                            <span className="hover:text-slate-400 cursor-pointer">Drug Dispensation Guidelines</span>
                        </div>
                    </div>

                </div>
            </footer>
        </div>
    );
}