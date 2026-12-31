'use client';

import React, { useEffect, useRef, useState } from 'react';

/* What the rider says in each section. The key matches the section's id. */
const LINES: Record<string, string> = {
    hero: "Namaste! I'm your express delivery partner. Scroll down and ride with me.",
    about: 'First stop: who we are, and the clinical promise behind every order.',
    features: 'Six operational pillars built for 1-hour doorstep medicine delivery.',
    'minimal-pricing': 'Compare our direct wholesale rates against offline chemist MRP.',
    faqs: 'Have a question about returns or prescriptions? Tap any item to read.',
    connect: 'Last stop! Reach our 24/7 licensed pharmacists anytime.',
};

const SECTION_LABELS: Record<string, string> = {
    hero: 'Express Dispatch',
    about: 'About Us',
    features: '6 Key Features',
    'minimal-pricing': 'Price Benchmark',
    faqs: 'FAQs',
    connect: '24/7 Support',
};

const reducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Types text out when it scrolls into view. The untyped part stays invisible, so layout never shifts. */
export function Typed({
    parts,
    speed = 35,
}: {
    parts: { text: string; className?: string }[];
    speed?: number;
}) {
    const ref = useRef<HTMLSpanElement>(null);
    const full = parts.map((p) => p.text).join('');
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (reducedMotion()) {
            setCount(full.length);
            return;
        }
        let timer: ReturnType<typeof setInterval> | undefined;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            timer = setInterval(() => {
                setCount((c) => {
                    if (c + 1 >= full.length) clearInterval(timer);
                    return c + 1;
                });
            }, speed);
        });
        if (ref.current) observer.observe(ref.current);
        return () => {
            observer.disconnect();
            clearInterval(timer);
        };
    }, [full, speed]);

    let start = 0;
    return (
        <span ref={ref}>
            <span className="sr-only">{full}</span>
            <span aria-hidden="true" className="whitespace-pre-line">
                {parts.map((part, i) => {
                    const shown = Math.max(0, Math.min(part.text.length, count - start));
                    start += part.text.length;
                    return (
                        <span key={i} className={part.className}>
                            {part.text.slice(0, shown)}
                            <span className="invisible">{part.text.slice(shown)}</span>
                        </span>
                    );
                })}
            </span>
        </span>
    );
}

export default function DeliveryGuide() {
    const riderRef = useRef<HTMLDivElement>(null);
    const flipRef = useRef<HTMLDivElement>(null);
    const chassisRef = useRef<SVGGElement>(null);
    const shadowRef = useRef<SVGEllipseElement>(null);
    const rearWheelRef = useRef<SVGGElement>(null);
    const frontWheelRef = useRef<SVGGElement>(null);
    const bubbleRef = useRef<HTMLDivElement>(null);
    const caretRef = useRef<HTMLDivElement>(null);
    const progressRef = useRef<HTMLDivElement>(null);

    const [section, setSection] = useState('hero');
    const [typed, setTyped] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [moving, setMoving] = useState(false);
    const [braking, setBraking] = useState(false);
    const [hidden, setHidden] = useState(false);
    const [talking, setTalking] = useState(true);

    /* Smoothly reveal page sections as they enter the viewport. */
    useEffect(() => {
        if (reducedMotion()) return;
        const els = Array.from(
            document.querySelectorAll<HTMLElement>(
                'section .grid > *, section .text-center > *, section tbody tr, #faqs .space-y-3 > div'
            )
        );
        els.forEach((el) => {
            if (el.getBoundingClientRect().top > window.innerHeight * 0.95) {
                el.style.opacity = '0';
            }
        });
        const observer = new IntersectionObserver(
            (entries) => {
                entries
                    .filter((e) => e.isIntersecting)
                    .forEach((e, i) => {
                        const el = e.target as HTMLElement;
                        observer.unobserve(el);
                        el.style.opacity = '';
                        el.animate?.(
                            [
                                { opacity: 0, transform: 'translateY(22px) scale(0.985)' },
                                { opacity: 1, transform: 'none' },
                            ],
                            {
                                duration: 550,
                                delay: Math.min(i * 75, 300),
                                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                                fill: 'backwards',
                            }
                        );
                    });
            },
            { threshold: 0.08 }
        );
        els.forEach((el) => observer.observe(el));
        return () => {
            observer.disconnect();
            els.forEach((el) => (el.style.opacity = ''));
        };
    }, []);

    /* Physics-based scooter movement: spring inertia, exact wheel rotation, pitch lean, and brake lights. */
    useEffect(() => {
        if (hidden) return;

        let rafId = 0;
        let currentX = 12;
        let targetX = 12;
        let velocity = 0;
        let prevVelocity = 0;
        let wheelAngle = 0;
        let direction = 1;
        let bouncePhase = 0;
        let lastSection = 'hero';
        let wasMoving = false;
        let wasBraking = false;
        let brakeTimer: ReturnType<typeof setTimeout> | undefined;

        const getTargetMetrics = () => {
            const rider = riderRef.current;
            const width = document.documentElement.clientWidth;
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            const y = window.scrollY;
            const progress = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
            const riderW = rider ? rider.offsetWidth : 144;
            const x = 12 + progress * Math.max(0, width - riderW - 24);
            return { x, progress, width, riderW };
        };

        const detectSection = (progress: number) => {
            let current = 'hero';
            Object.keys(LINES).forEach((id) => {
                const el = document.getElementById(id);
                if (el && el.getBoundingClientRect().top < window.innerHeight * 0.55) {
                    current = id;
                }
            });
            if (progress > 0.97) current = 'connect';
            if (current !== lastSection) {
                lastSection = current;
                setSection(current);
            }
        };

        const applyTransforms = (x: number, progress: number, width: number, riderW: number, speed: number, accel: number) => {
            if (riderRef.current) {
                riderRef.current.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
            }

            if (flipRef.current) {
                flipRef.current.style.transform = `scaleX(${direction})`;
            }

            if (progressRef.current) {
                const centerRatio = width > 0 ? Math.min(100, Math.max(0, ((x + riderW * 0.5) / width) * 100)) : progress * 100;
                progressRef.current.style.width = `${centerRatio.toFixed(2)}%`;
            }

            /* Wheel rotation synced to true pixel travel distance */
            const travelInLocalDir = speed * direction;
            wheelAngle = (wheelAngle + travelInLocalDir * 3.6) % 360;
            rearWheelRef.current?.setAttribute('transform', `rotate(${wheelAngle.toFixed(1)} 44 88)`);
            frontWheelRef.current?.setAttribute('transform', `rotate(${wheelAngle.toFixed(1)} 136 88)`);

            /* Subtle suspension bounce + acceleration/braking pitch */
            const absSpeed = Math.abs(speed);
            if (!reducedMotion()) {
                bouncePhase += Math.min(absSpeed * 0.14, 0.55);
                const suspensionY = absSpeed > 0.15 ? Math.sin(bouncePhase) * Math.min(1.6, absSpeed * 0.25) : 0;
                const localAccel = accel * direction;
                const pitchDeg = Math.max(-2.8, Math.min(2.8, -localAccel * 1.1));
                chassisRef.current?.setAttribute(
                    'transform',
                    `translate(0 ${suspensionY.toFixed(2)}) rotate(${pitchDeg.toFixed(2)} 90 82)`
                );
                if (shadowRef.current) {
                    const shadowScale = 1 - suspensionY * 0.015;
                    shadowRef.current.setAttribute('rx', (62 * shadowScale).toFixed(1));
                }
            }

            /* Keep speech bubble smoothly anchored above rider, clamped inside viewport */
            if (bubbleRef.current) {
                const bubbleW = bubbleRef.current.offsetWidth;
                const riderCenter = x + riderW / 2;
                const rawLeft = riderCenter - bubbleW / 2;
                const clampedLeft = Math.max(10, Math.min(rawLeft, width - bubbleW - 10));
                bubbleRef.current.style.transform = `translate3d(${clampedLeft.toFixed(2)}px, 0, 0)`;

                if (caretRef.current) {
                    const caretOffset = Math.max(20, Math.min(bubbleW - 20, riderCenter - clampedLeft));
                    caretRef.current.style.left = `${caretOffset.toFixed(1)}px`;
                }
            }
        };

        const tick = () => {
            rafId = 0;
            const { x, progress, width, riderW } = getTargetMetrics();
            targetX = x;

            if (reducedMotion()) {
                currentX = targetX;
                applyTransforms(currentX, progress, width, riderW, 0, 0);
                detectSection(progress);
                return;
            }

            const diff = targetX - currentX;
            prevVelocity = velocity;
            velocity = diff * 0.14;
            const accel = velocity - prevVelocity;

            if (Math.abs(velocity) > 0.35) {
                direction = velocity > 0 ? 1 : -1;
            }

            currentX += velocity;
            applyTransforms(currentX, progress, width, riderW, velocity, accel);
            detectSection(progress);

            const isNowMoving = Math.abs(diff) > 0.45;
            if (isNowMoving !== wasMoving) {
                wasMoving = isNowMoving;
                setMoving(isNowMoving);
            }

            /* Trigger rear LED brake light briefly when decelerating */
            const isDecelerating = Math.abs(velocity) < Math.abs(prevVelocity) && Math.abs(prevVelocity) > 0.8;
            if (isDecelerating && !wasBraking) {
                wasBraking = true;
                setBraking(true);
                clearTimeout(brakeTimer);
                brakeTimer = setTimeout(() => {
                    wasBraking = false;
                    setBraking(false);
                }, 420);
            }

            if (Math.abs(diff) > 0.15) {
                rafId = requestAnimationFrame(tick);
            } else {
                currentX = targetX;
                velocity = 0;
                applyTransforms(currentX, progress, width, riderW, 0, 0);
                if (wasMoving) {
                    wasMoving = false;
                    setMoving(false);
                }
            }
        };

        const schedule = () => {
            if (!rafId) rafId = requestAnimationFrame(tick);
        };

        /* Initial position sync */
        const init = getTargetMetrics();
        currentX = init.x;
        targetX = init.x;
        applyTransforms(currentX, init.progress, init.width, init.riderW, 0, 0);
        detectSection(init.progress);

        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        return () => {
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            if (rafId) cancelAnimationFrame(rafId);
            clearTimeout(brakeTimer);
        };
    }, [hidden]);

    /* Auto-fade the speech bubble after a few seconds so it stays unobtrusive. */
    useEffect(() => {
        setTalking(true);
        const timer = setTimeout(() => setTalking(false), 6500);
        return () => clearTimeout(timer);
    }, [section]);

    /* Typewriter effect for the rider's current line. */
    useEffect(() => {
        const line = LINES[section] ?? LINES.hero;
        if (reducedMotion()) {
            setTyped(line);
            setIsTyping(false);
            return;
        }
        setTyped('');
        setIsTyping(true);
        let i = 0;
        const timer = setInterval(() => {
            i += 1;
            setTyped(line.slice(0, i));
            if (i >= line.length) {
                clearInterval(timer);
                setIsTyping(false);
            }
        }, 24);
        return () => clearInterval(timer);
    }, [section]);

    if (hidden) return null;

    const renderAlloyWheel = (
        cx: number,
        ref: React.RefObject<SVGGElement | null>,
        caliperSide: 'left' | 'right'
    ) => (
        <g>
            {/* Outer Tire */}
            <circle cx={cx} cy="88" r="14.5" fill="#0f172a" />
            <circle cx={cx} cy="88" r="12.2" fill="none" stroke="#1e293b" strokeWidth="1.5" />
            {/* Metallic Alloy Rim */}
            <circle cx={cx} cy="88" r="9.2" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.2" />
            {/* Brake Rotor */}
            <circle cx={cx} cy="88" r="6" fill="#cbd5e1" stroke="#64748b" strokeWidth="0.8" />
            {/* Rotating 5-Spoke Alloy Assembly */}
            <g ref={ref}>
                {[0, 72, 144, 216, 288].map((deg) => (
                    <line
                        key={deg}
                        x1={cx}
                        y1="88"
                        x2={cx + Math.cos((deg * Math.PI) / 180) * 8.6}
                        y2={88 + Math.sin((deg * Math.PI) / 180) * 8.6}
                        stroke="#334155"
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                ))}
                {/* Tire valve indicator for visible motion */}
                <circle cx={cx} cy="76.5" r="1" fill="#64748b" />
            </g>
            {/* Stationary Brake Caliper */}
            <rect
                x={caliperSide === 'left' ? cx - 7.5 : cx + 3.5}
                y="84"
                width="4"
                height="6"
                rx="1.2"
                fill="#0f766e"
            />
            {/* Center Axle Hub */}
            <circle cx={cx} cy="88" r="2.8" fill="#0f172a" />
            <circle cx={cx} cy="88" r="1.1" fill="#cbd5e1" />
        </g>
    );

    return (
        <div className="fixed inset-x-0 bottom-0 z-30 pointer-events-none select-none">
            <style>{`
                @keyframes dg-wind {
                    0% { transform: translateX(0); opacity: 0.7; }
                    100% { transform: translateX(-18px); opacity: 0; }
                }
                @keyframes dg-cursor {
                    0%, 49% { opacity: 1; }
                    50%, 100% { opacity: 0; }
                }
                .dg-wind-1 { animation: dg-wind 0.45s linear infinite; }
                .dg-wind-2 { animation: dg-wind 0.45s linear 0.18s infinite; }
                .dg-cursor { animation: dg-cursor 0.8s steps(1) infinite; }
                @media (prefers-reduced-motion: reduce) {
                    .dg-wind-1, .dg-wind-2, .dg-cursor { animation: none; }
                }
            `}</style>

            {/* Speech Bubble */}
            <div
                ref={bubbleRef}
                className={`${
                    talking
                        ? 'pointer-events-auto opacity-100 translate-y-0'
                        : 'pointer-events-none opacity-0 translate-y-2'
                } transition-opacity duration-300 relative mb-1.5 w-64 sm:w-80 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md px-4 py-3 text-slate-800 shadow-lg shadow-slate-900/10`}
            >
                <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-600" />
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-800">
                            Express Rider • {SECTION_LABELS[section] ?? 'Live'}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={() => setHidden(true)}
                        aria-label="Hide delivery guide"
                        className="h-5 w-5 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 flex items-center justify-center text-[11px] transition cursor-pointer"
                    >
                        ✕
                    </button>
                </div>

                <p className="text-xs sm:text-[13px] font-medium leading-snug text-slate-700 min-h-[2.25rem]">
                    <span className="sr-only">{LINES[section]}</span>
                    <span aria-hidden="true">
                        {typed}
                        {isTyping && (
                            <span className="dg-cursor inline-block w-0.5 h-3.5 bg-teal-600 align-middle ml-0.5" />
                        )}
                    </span>
                </p>

                {/* Dynamic Caret Pointing to Rider */}
                <div
                    ref={caretRef}
                    className="absolute -bottom-1.5 -translate-x-1/2 w-3 h-3 rotate-45 bg-white border-r border-b border-slate-200/90"
                />
            </div>

            {/* Scooter & Rider Container */}
            <div ref={riderRef} className="w-32 sm:w-40 will-change-transform">
                <div
                    ref={flipRef}
                    onClick={() => setTalking((t) => !t)}
                    title="Toggle delivery guide tip"
                    className="pointer-events-auto cursor-pointer"
                >
                    <svg viewBox="0 0 185 110" className="w-full overflow-visible" aria-hidden="true">
                        <defs>
                            <radialGradient id="dg-shadow" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor="#0f172a" stopOpacity="0.34" />
                                <stop offset="70%" stopColor="#0f172a" stopOpacity="0.14" />
                                <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
                            </radialGradient>
                            <linearGradient id="dg-headlight" x1="0%" y1="50%" x2="100%" y2="50%">
                                <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.55" />
                                <stop offset="60%" stopColor="#ccfbf1" stopOpacity="0.18" />
                                <stop offset="100%" stopColor="#ccfbf1" stopOpacity="0" />
                            </linearGradient>
                            <radialGradient id="dg-brake-glow" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.85" />
                                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
                            </radialGradient>
                            <linearGradient id="dg-body-navy" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#334155" />
                                <stop offset="100%" stopColor="#0f172a" />
                            </linearGradient>
                            <linearGradient id="dg-jacket" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#14b8a6" />
                                <stop offset="55%" stopColor="#0f766e" />
                                <stop offset="100%" stopColor="#115e59" />
                            </linearGradient>
                            <linearGradient id="dg-box-white" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#ffffff" />
                                <stop offset="100%" stopColor="#e2e8f0" />
                            </linearGradient>
                            <linearGradient id="dg-visor" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
                                <stop offset="45%" stopColor="#0f172a" />
                                <stop offset="100%" stopColor="#1e293b" />
                            </linearGradient>
                        </defs>

                        {/* Ground Contact Shadow */}
                        <ellipse ref={shadowRef} cx="90" cy="103.5" rx="62" ry="4.5" fill="url(#dg-shadow)" />

                        {/* Wheels (grounded independently from chassis suspension) */}
                        {renderAlloyWheel(44, rearWheelRef, 'right')}
                        {renderAlloyWheel(136, frontWheelRef, 'left')}

                        {/* Suspended Chassis, Cold-Chain Box & Rider */}
                        <g ref={chassisRef}>
                            {/* Subtle Speed Wind Lines When Riding */}
                            {moving && (
                                <g stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" opacity="0.7">
                                    <line x1="6" y1="38" x2="-10" y2="38" className="dg-wind-1" />
                                    <line x1="10" y1="54" x2="-4" y2="54" className="dg-wind-2" />
                                    <line x1="14" y1="74" x2="2" y2="74" className="dg-wind-1" />
                                </g>
                            )}

                            {/* Soft LED Headlight Beam */}
                            <polygon
                                points="141,49 184,38 184,74 140,57"
                                fill="url(#dg-headlight)"
                                opacity={moving ? 0.9 : 0.4}
                            />

                            {/* Rear Brake Light Glow */}
                            {braking && <circle cx="24" cy="68" r="11" fill="url(#dg-brake-glow)" />}

                            {/* Rear Swingarm & Suspension Spring */}
                            <path d="M44 88 L68 78" stroke="#475569" strokeWidth="4.5" strokeLinecap="round" />
                            <line x1="48" y1="84" x2="54" y2="66" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
                            <path d="M47 79 l5 -2 m-4 -3 l5 -2 m-4 -3 l5 -2" stroke="#0f766e" strokeWidth="1.6" />

                            {/* Front Telescopic Fork & Mudguard */}
                            <line x1="120" y1="49" x2="136" y2="88" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
                            <line x1="127" y1="66" x2="136" y2="88" stroke="#334155" strokeWidth="5.2" strokeLinecap="round" />
                            <path
                                d="M120 79 C125 69, 146 69, 152 80 C145 76, 128 76, 120 79 Z"
                                fill="#0f766e"
                            />

                            {/* Rear Cargo Rack Mount */}
                            <path
                                d="M30 65 L56 65 M36 65 L48 72"
                                stroke="#334155"
                                strokeWidth="3"
                                strokeLinecap="round"
                            />

                            {/* Insulated Medical Cold-Chain Box */}
                            <g>
                                <rect
                                    x="12"
                                    y="28"
                                    width="42"
                                    height="36"
                                    rx="5"
                                    fill="url(#dg-box-white)"
                                    stroke="#cbd5e1"
                                    strokeWidth="1.2"
                                />
                                {/* Box Lid */}
                                <path
                                    d="M12 33 C12 30, 14 28, 17 28 H49 C52 28, 54 30, 54 33 V36 H12 Z"
                                    fill="#0f766e"
                                />
                                {/* Metallic Latch & Reflective Safety Strip */}
                                <rect x="49" y="34" width="3.5" height="5" rx="1" fill="#94a3b8" />
                                <rect x="13.5" y="58.5" width="39" height="2.6" rx="1" fill="#14b8a6" opacity="0.85" />
                                {/* Medical Cross Emblem */}
                                <circle cx="33" cy="47.5" r="8.5" fill="#fff1f2" stroke="#fecdd3" strokeWidth="1" />
                                <path
                                    d="M31.2 42.8 H34.8 V45.7 H37.7 V49.3 H34.8 V52.2 H31.2 V49.3 H28.3 V45.7 H31.2 Z"
                                    fill="#e11d48"
                                />
                            </g>

                            {/* Modern EV Scooter Chassis & Leg Shield */}
                            <path
                                d="M27 72
                                   C28 63, 40 61, 56 62
                                   L72 64
                                   C75 73, 77 81, 84 82
                                   L111 82
                                   C116 74, 118 58, 119 46
                                   L129 44
                                   C137 46, 143 56, 142 69
                                   C137 73, 128 79, 117 87
                                   L72 88
                                   C64 88, 60 76, 51 74
                                   C42 72, 34 74, 27 75 Z"
                                fill="url(#dg-body-navy)"
                            />

                            {/* Teal Side Accent Fairing */}
                            <path
                                d="M35 67 C45 64, 58 65, 69 68 L67 74 C56 71, 43 71, 33 73 Z"
                                fill="#0f766e"
                            />
                            {/* Front Apron Teal Accent */}
                            <path
                                d="M126 48 C134 50, 138 58, 137 67 L132 68 C133 60, 129 53, 123 50 Z"
                                fill="#14b8a6"
                                opacity="0.9"
                            />

                            {/* LED Headlight & Tail Light */}
                            <path d="M137 49 C141 50, 142 54, 141 57 L137 56 Z" fill="#fef08a" />
                            <rect
                                x="25"
                                y="65.5"
                                width="3.5"
                                height="5.5"
                                rx="1.5"
                                fill={braking ? '#fb7185' : '#e11d48'}
                            />

                            {/* Floorboard Deck Trim */}
                            <path d="M80 83 H111" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />

                            {/* Contoured Ergonomic Seat */}
                            <path
                                d="M54 61 C62 58, 76 59, 86 62 C88 64, 85 66, 80 66 L55 65 C52 65, 51 62, 54 61 Z"
                                fill="#1e293b"
                                stroke="#334155"
                                strokeWidth="0.8"
                            />

                            {/* Handlebar, Console & Rearview Mirror */}
                            <path d="M121 45 L117 38 L107 40.5" stroke="#0f172a" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M118 39 L123 30" stroke="#475569" strokeWidth="1.6" strokeLinecap="round" />
                            <ellipse cx="124.5" cy="29.5" rx="4.5" ry="2.2" fill="#1e293b" />

                            {/* Rider — Legs & Boots */}
                            <g>
                                {/* Trousers */}
                                <path
                                    d="M69 59 L93 61 C97 61.5, 99 64, 98 68 L95 81"
                                    stroke="#1e293b"
                                    strokeWidth="10.5"
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                {/* Subtle Knee Highlight */}
                                <path
                                    d="M72 56.5 L92 58.5"
                                    stroke="#334155"
                                    strokeWidth="2.2"
                                    fill="none"
                                    strokeLinecap="round"
                                />
                                {/* Sneaker / Riding Boot */}
                                <path
                                    d="M90 80 H102 C106 80, 108 82.5, 107 84 H90 Z"
                                    fill="#0f172a"
                                />
                                <line x1="90.5" y1="83.5" x2="106.5" y2="83.5" stroke="#e2e8f0" strokeWidth="1.4" strokeLinecap="round" />
                            </g>

                            {/* Rider — Torso / Clinical Teal Delivery Jacket */}
                            <g>
                                <path
                                    d="M65 56
                                       C64 47, 69 36, 77 32
                                       C82 30, 88 32, 89 37
                                       L84 58
                                       C80 61, 69 61, 65 56 Z"
                                    fill="url(#dg-jacket)"
                                />
                                {/* High-Visibility Reflective Safety Stripes */}
                                <path d="M67.5 47 L85.5 48.5" stroke="#ccfbf1" strokeWidth="1.8" opacity="0.85" />
                                <path d="M66.5 52 L84.5 53.5" stroke="#ccfbf1" strokeWidth="1.8" opacity="0.85" />
                                {/* Jacket Collar */}
                                <path d="M77 32 L87 33" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
                            </g>

                            {/* Rider — Arm & Gloved Hand Gripping Handlebar */}
                            <g>
                                <path
                                    d="M82 36 L91 46 L106 41.5"
                                    stroke="#0f766e"
                                    strokeWidth="6.5"
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                {/* Sleeve Cuff Highlight */}
                                <path
                                    d="M82 34.5 L90 43.5"
                                    stroke="#2dd4bf"
                                    strokeWidth="1.4"
                                    opacity="0.5"
                                    fill="none"
                                    strokeLinecap="round"
                                />
                                {/* Riding Glove */}
                                <circle cx="107.5" cy="41" r="3.4" fill="#0f172a" />
                            </g>

                            {/* Rider — Full-Face Aerodynamic Helmet */}
                            <g>
                                {/* Helmet Shell */}
                                <path
                                    d="M75 21
                                       C74 12, 81 6, 90 7
                                       C97 8, 101 13, 101 19
                                       L99 27
                                       C96 30, 88 30, 83 28
                                       C78 27, 75 25, 75 21 Z"
                                    fill="#0f172a"
                                />
                                {/* Teal Accent Stripe on Helmet */}
                                <path
                                    d="M76.5 18 C79 11, 86 9, 94 11"
                                    stroke="#14b8a6"
                                    strokeWidth="2.5"
                                    fill="none"
                                    strokeLinecap="round"
                                />
                                {/* Glossy Specular Highlight */}
                                <path
                                    d="M81 11 C84 9.5, 89 9.5, 92 10.5"
                                    stroke="#ffffff"
                                    strokeWidth="1.3"
                                    opacity="0.55"
                                    fill="none"
                                    strokeLinecap="round"
                                />
                                {/* Tinted Visor */}
                                <path
                                    d="M91 14.5 C96 14.5, 100.5 16.5, 101 20.5 L99.5 23.5 C95.5 23.5, 92 22.5, 90.5 20 Z"
                                    fill="url(#dg-visor)"
                                />
                                {/* Visor Glare Reflection */}
                                <line x1="93" y1="16" x2="96.5" y2="21" stroke="#ffffff" strokeWidth="1.2" opacity="0.65" strokeLinecap="round" />
                            </g>
                        </g>
                    </svg>
                </div>
            </div>

            {/* Sleek Road Surface & Live Journey Progress Track */}
            <div className="relative h-2 bg-slate-800/95 border-t border-slate-700/80 overflow-hidden">
                {/* Subtle Road Center Dashes */}
                <div
                    className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px opacity-30"
                    style={{
                        backgroundImage:
                            'repeating-linear-gradient(to right, #cbd5e1 0, #cbd5e1 16px, transparent 16px, transparent 34px)',
                    }}
                />
                {/* Live Teal Route Completion Fill */}
                <div
                    ref={progressRef}
                    className="relative h-full bg-gradient-to-r from-teal-700 via-teal-500 to-teal-400 transition-none"
                    style={{ width: '0%' }}
                />
            </div>
        </div>
    );
}