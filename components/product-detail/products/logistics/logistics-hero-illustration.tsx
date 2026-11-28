"use client";

import { useEffect, useState, useRef } from "react";
import {
  Truck,
  MapPin,
  Package,
  Activity,
  ShieldCheck,
  Box,
  Route,
  RotateCw,
  CheckCircle2,
  Factory,
} from "lucide-react";
import type { HeroVisualContent } from "../../types";
import { useLocale } from "next-intl";

export function LogisticsHeroIllustration({
  content,
}: {
  content: HeroVisualContent;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const locale = useLocale();
  const isMm = locale === "mm";

  const t = {
    networkStatus: isMm ? "ကွန်ရက်အခြေအနေ" : "Network Status",
    activeFleet: isMm ? "လက်ရှိအသုံးပြုနေသောယာဉ်" : "Active Fleet",
    parcels: isMm ? "ပါဆယ်များ" : "Parcels",
    routes: isMm ? "လမ်းကြောင်းများ" : "Routes",
    realTime: isMm ? "အချိန်နှင့်တစ်ပြေးညီ" : "Real-time",
    factoryHub: isMm ? "စက်ရုံ" : "Factory Hub",
    distCenter: isMm ? "ဖြန့်ချိရေးစင်တာ" : "Dist. Center A",
    destination: isMm ? "သွားမည့်နေရာ" : "Destination",
    onRoute: isMm ? "လမ်းကြောင်းပေါ်တွင်" : "On Route",
    approaching: isMm
      ? "ဂိတ် B သို့ ချဉ်းကပ်နေသည်"
      : "Approaching Checkpoint B",
    liveEta: isMm ? "ခန့်မှန်းအချိန်" : "Live ETA",
    mins: isMm ? "မိနစ်" : "mins",
  };

  // Mouse Parallax Effect (max 3 degrees)
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const { left, top, width, height } =
        containerRef.current.getBoundingClientRect();
      const centerX = left + width / 2;
      const centerY = top + height / 2;

      const mouseX = e.clientX - centerX;
      const mouseY = e.clientY - centerY;

      // Calculate rotation (max 3 degrees)
      const rotateY = (mouseX / (width / 2)) * 3;
      const rotateX = -(mouseY / (height / 2)) * 3;

      setMousePos({ x: rotateX, y: rotateY });
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener("mousemove", handleMouseMove);
      container.addEventListener("mouseleave", () =>
        setMousePos({ x: 0, y: 0 }),
      );
    }
    return () => {
      if (container) {
        container.removeEventListener("mousemove", handleMouseMove);
        container.removeEventListener("mouseleave", () =>
          setMousePos({ x: 0, y: 0 }),
        );
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto w-full max-w-[900px] min-h-[380px] sm:min-h-[500px] rounded-2xl sm:rounded-3xl overflow-hidden bg-[#f8f9fa] shadow-2xl p-3 sm:p-6 md:p-10 lg:p-16 flex items-center justify-center border border-slate-200"
      style={{ perspective: "2000px" }}
    >
      <HeroStyles />
      <BackgroundElements />

      {/* 3D Transform Container */}
      <div
        className="relative w-full h-full transition-transform duration-700 ease-out z-10 flex items-center justify-center"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateX(${mousePos.x}deg) rotateY(${mousePos.y}deg)`,
        }}
      >
        {/* Main Dashboard Panel */}
        <div className="relative w-full max-w-[700px] aspect-[4/5] sm:aspect-[16/10] rounded-2xl sm:rounded-[32px] border border-slate-200/80 bg-white/70 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.06)] flex flex-col overflow-hidden">
          {/* Shimmer Effect */}
          <div className="absolute inset-0 pointer-events-none rounded-2xl sm:rounded-[32px] overflow-hidden z-50">
            <div className="absolute top-0 -inset-full h-full w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent transform -skew-x-12 animate-shimmer" />
          </div>

          {/* Top Navbar */}
          <div className="flex h-10 sm:h-12 items-center justify-between border-b border-slate-200/60 px-3 sm:px-6 bg-white/40">
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="flex gap-1.5 sm:gap-2">
                <div className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-[#ff4d4d]/80 shadow-[0_0_10px_rgba(255,77,77,0.4)]" />
                <div className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-slate-300" />
                <div className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-slate-300" />
              </div>
              <div className="h-4 w-[1px] bg-slate-200 hidden sm:block" />
              <div className="flex items-center gap-1.5 sm:gap-2 text-slate-600 text-[10px] sm:text-xs font-medium">
                <Activity className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#ff7a18]" />
                <span className="truncate max-w-[120px] sm:max-w-none">
                  {content.eyebrow || "Live Command Center"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff7a18] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ff7a18]"></span>
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-widest text-slate-500 font-bold hidden xs:inline">
                {t.realTime}
              </span>
            </div>
          </div>

          {/* Dashboard Interior */}
          <div className="flex-1 relative flex flex-col sm:flex-row overflow-hidden">
            {/* Left Column: Metrics — hidden on very small screens to avoid crowding the map */}
            <div className="hidden sm:flex sm:w-1/3 border-r border-slate-200/60 p-5 flex-col gap-5 z-10 bg-slate-50/50">
              {/* Metric 1 */}
              <div>
                <h4 className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">
                  {t.networkStatus}
                </h4>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-light text-slate-900 tracking-tight">
                    99.8%
                  </span>
                  <span className="text-xs text-[#ff7a18] mb-1 font-medium">
                    +0.2%
                  </span>
                </div>
                <div className="h-1 w-full bg-slate-200 rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#ff4d4d] to-[#ff7a18] w-[99.8%]" />
                </div>
              </div>

              {/* Metric 2 */}
              <div>
                <h4 className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">
                  {t.activeFleet}
                </h4>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-light text-slate-900 tracking-tight">
                    1,204
                  </span>
                </div>
                {/* Mini Chart */}
                <div className="flex items-end gap-1 h-8 mt-2 opacity-80">
                  {[30, 50, 40, 60, 45, 80, 65, 90, 75, 100].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-[#ff7a18]/40 rounded-t-sm transition-all duration-1000 ease-out"
                      style={{
                        height: `${h}%`,
                        animation: `barGrow 1s ease-out ${i * 0.1}s forwards`,
                        transformOrigin: "bottom",
                        transform: "scaleY(0)",
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 gap-2 mt-auto">
                <div className="rounded-xl bg-white border border-slate-200/60 p-3 shadow-sm">
                  <Package className="h-4 w-4 text-[#ff7a18] mb-2" />
                  <p className="text-lg font-medium text-slate-900">84k</p>
                  <p className="text-[9px] text-slate-500 uppercase">
                    {t.parcels}
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200/60 p-3 shadow-sm">
                  <Route className="h-4 w-4 text-[#ff4d4d] mb-2" />
                  <p className="text-lg font-medium text-slate-900">412</p>
                  <p className="text-[9px] text-slate-500 uppercase">
                    {t.routes}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Area: Centerpiece Network Map */}
            <div className="flex-1 relative flex items-center justify-center bg-slate-100/30 min-h-[220px] sm:min-h-0">
              {/* Map Grid */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000004_1px,transparent_1px),linear-gradient(to_bottom,#00000004_1px,transparent_1px)] bg-[size:40px_40px]" />

              <NetworkMapSVG />

              {/* Floating Map Nodes */}
              <MapNode
                icon={Factory}
                label={t.factoryHub}
                top="20%"
                left="20%"
                color="#ff4d4d"
              />
              <MapNode
                icon={Box}
                label={t.distCenter}
                top="50%"
                left="50%"
                color="#ff7a18"
                pulse
              />
              <MapNode
                icon={MapPin}
                label={t.destination}
                bottom="20%"
                right="15%"
                color="#64748b"
              />

              {/* Moving Shipments on Map (Absolute positioning over SVG path) */}
              <div className="absolute top-[20%] left-[20%] w-[10px] h-[10px] bg-[#ff4d4d] rounded-full shadow-[0_0_15px_#ff4d4d] animate-shipment-1 z-20" />
              <div className="absolute top-[50%] left-[50%] w-[8px] h-[8px] bg-[#ff7a18] rounded-full shadow-[0_0_15px_#ff7a18] animate-shipment-2 z-20" />
            </div>
          </div>
        </div>

        {/* --- FLOATING ORBIT CARDS --- */}
        {/* On mobile these are pulled inward (smaller offsets + smaller widths) so they
            stay within the panel bounds instead of overlapping each other / getting clipped. */}

        {/* Floating Card: Live Notification Feed */}
        <div
          className="absolute right-0 sm:-right-8 top-4 sm:top-10 z-20 animate-float scale-[0.7] sm:scale-100 origin-top-right"
          style={{ transform: "translateZ(60px)" }}
        >
          <NotificationFeed isMm={isMm} />
        </div>

        {/* Floating Card: Fleet Member */}
        <div
          className="absolute left-0 sm:-left-6 -top-2 sm:-top-8 z-20 animate-float-delayed scale-[0.7] sm:scale-100 origin-top-left"
          style={{ transform: "translateZ(80px)" }}
        >
          <div className="rounded-2xl border border-slate-200/80 bg-white/95 backdrop-blur-xl shadow-xl p-4 w-56">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                  <Truck className="h-4 w-4 text-slate-700" />
                  <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#ff7a18] ring-2 ring-white" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">TRK-904</p>
                  <p className="text-[10px] text-slate-500">{t.onRoute}</p>
                </div>
              </div>
              <span className="text-[10px] font-medium text-slate-400">
                65 km/h
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-600 bg-slate-50 rounded-lg p-2 border border-slate-100">
              <MapPin className="h-3 w-3 text-[#ff4d4d]" />
              <span className="truncate">{t.approaching}</span>
            </div>
          </div>
        </div>

        {/* Floating Card: ETA Analytics */}
        <div
          className="absolute right-0 sm:-right-4 -bottom-2 sm:-bottom-8 z-30 animate-float scale-[0.7] sm:scale-100 origin-bottom-right"
          style={{ animationDuration: "8s", transform: "translateZ(100px)" }}
        >
          <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white/95 to-slate-50/95 backdrop-blur-xl shadow-xl p-4 w-44 border-t-[#ff7a18]/40 border-t-2">
            <h4 className="text-[10px] text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
              <RotateCw className="h-3 w-3 animate-spin" /> {t.liveEta}
            </h4>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-2xl font-light text-slate-900">12</span>
              <span className="text-xs text-slate-500">{t.mins}</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-[#ff7a18] w-[75%] rounded-full relative">
                <div className="absolute inset-0 bg-white/40 animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- SUBCOMPONENTS ---

function NetworkMapSVG() {
  return (
    <svg
      className="absolute inset-0 w-full h-full opacity-70 z-10 pointer-events-none"
      viewBox="0 0 500 400"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="route-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff4d4d" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#ff7a18" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="route-grad-2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff7a18" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.3" />
        </linearGradient>
      </defs>

      {/* Path 1: Factory to Dist Center */}
      <path
        d="M 100 80 Q 250 80 250 200"
        fill="none"
        stroke="url(#route-grad-1)"
        strokeWidth="3"
        strokeDasharray="6 6"
        className="animate-dash"
      />
      {/* Path 2: Dist Center to Destination */}
      <path
        d="M 250 200 Q 250 320 425 320"
        fill="none"
        stroke="url(#route-grad-2)"
        strokeWidth="3"
        strokeDasharray="6 6"
        className="animate-dash-reverse"
      />

      {/* Secondary faint paths to fill the network */}
      <path
        d="M 50 250 Q 150 350 250 200"
        fill="none"
        stroke="#94a3b8"
        strokeWidth="1"
        strokeOpacity="0.15"
      />
      <path
        d="M 250 200 Q 350 100 450 150"
        fill="none"
        stroke="#94a3b8"
        strokeWidth="1"
        strokeOpacity="0.15"
      />
      <path
        d="M 100 80 Q 200 0 350 100"
        fill="none"
        stroke="#94a3b8"
        strokeWidth="1"
        strokeOpacity="0.15"
      />
    </svg>
  );
}

function MapNode({
  icon: Icon,
  label,
  top,
  left,
  right,
  bottom,
  color,
  pulse,
}: any) {
  return (
    <div
      className="absolute flex flex-col items-center gap-1 sm:gap-2 z-30 transform -translate-x-1/2 -translate-y-1/2"
      style={{ top, left, right, bottom }}
    >
      <div className="relative flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl bg-white border border-slate-200 backdrop-blur-md shadow-md">
        {pulse && (
          <span
            className="absolute inset-0 rounded-lg sm:rounded-xl opacity-20 animate-ping"
            style={{ backgroundColor: color }}
          />
        )}
        <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" style={{ color }} />
      </div>
      <span className="text-[8px] sm:text-[10px] font-medium text-slate-700 bg-white/90 px-1.5 sm:px-2 py-0.5 rounded-full border border-slate-200 backdrop-blur-sm whitespace-nowrap shadow-sm">
        {label}
      </span>
    </div>
  );
}

function NotificationFeed({ isMm }: { isMm?: boolean }) {
  const notifications = isMm
    ? [
        {
          icon: Truck,
          color: "text-[#ff7a18]",
          text: "ယာဉ်အမှတ် ၂၄ ချထားပြီး",
        },
        {
          icon: Box,
          color: "text-slate-600",
          text: "ကုန်လက်ကျန်စာရင်း အပ်ဒိတ်လုပ်ပြီး",
        },
        {
          icon: CheckCircle2,
          color: "text-green-500",
          text: "ပို့ဆောင်ပြီးစီးပါပြီ",
        },
        {
          icon: Activity,
          color: "text-[#ff4d4d]",
          text: "ခန့်မှန်းအချိန် ပိုမြန်လာသည်",
        },
        {
          icon: ShieldCheck,
          color: "text-blue-500",
          text: "ယာဉ်မောင်း ရောက်ရှိနေပြီ",
        },
      ]
    : [
        { icon: Truck, color: "text-[#ff7a18]", text: "Truck #24 Assigned" },
        { icon: Box, color: "text-slate-600", text: "Inventory Updated" },
        {
          icon: CheckCircle2,
          color: "text-green-500",
          text: "Shipment Delivered",
        },
        { icon: Activity, color: "text-[#ff4d4d]", text: "ETA Improved" },
        {
          icon: ShieldCheck,
          color: "text-blue-500",
          text: "Driver Checked In",
        },
      ];

  return (
    <div className="w-52 flex flex-col gap-2 overflow-hidden h-[160px] relative pointer-events-none">
      {/* Fade Masks */}
      <div className="absolute top-0 w-full h-8 bg-gradient-to-b from-transparent to-transparent z-10" />
      <div className="absolute bottom-0 w-full h-12 bg-gradient-to-t from-transparent via-[#f8f9fa]/20 to-transparent z-10" />

      <div className="flex flex-col gap-2 animate-feed-scroll mt-8">
        {/* Double the array for infinite scroll illusion */}
        {[...notifications, ...notifications, ...notifications].map(
          (note, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-xl border border-slate-200/60 bg-white/90 backdrop-blur-md p-2.5 shadow-md transform transition-all"
            >
              <note.icon className={`h-4 w-4 ${note.color}`} />
              <span className="text-xs text-slate-700 font-medium">
                {note.text}
              </span>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

import { useMemo } from "react";

function BackgroundElements() {
  const particles = useMemo(() => {
    return Array.from({ length: 12 }).map(() => ({
      id: crypto.randomUUID(),
      // eslint-disable-next-line react-hooks/purity
      size: Math.random() * 3 + 1,
      // eslint-disable-next-line react-hooks/purity
      top: Math.random() * 100,
      // eslint-disable-next-line react-hooks/purity
      left: Math.random() * 100,
      // eslint-disable-next-line react-hooks/purity
      duration: Math.random() * 20 + 20,
      // eslint-disable-next-line react-hooks/purity
      delay: -Math.random() * 20,
    }));
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Radial Gradient Glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#ff4d4d] opacity-[0.05] blur-[100px] rounded-full" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#ff7a18] opacity-[0.06] blur-[120px] rounded-full" />
      <div className="absolute top-[20%] right-[20%] w-[30%] h-[30%] bg-blue-400 opacity-[0.02] blur-[80px] rounded-full" />

      {/* Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000003_1px,transparent_1px),linear-gradient(to_bottom,#00000003_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_30%,transparent_100%)]" />

      {/* Particles */}
      <div className="absolute inset-0">
        {particles.map((p) => (
          <div
            key={p.id}
            className="absolute bg-slate-300 rounded-full animate-particle-drift"
            style={{
              width: `${p.size}px`,
              height: `${p.size}px`,
              top: `${p.top}%`,
              left: `${p.left}%`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function HeroStyles() {
  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
      @keyframes float {
        0%, 100% { transform: translateY(0) translateZ(var(--tz, 0)); }
        50% { transform: translateY(-10px) translateZ(var(--tz, 0)); }
      }
      .animate-float {
        --tz: 60px;
        animation: float 7s ease-in-out infinite;
      }
      .animate-float-delayed {
        --tz: 80px;
        animation: float 8s ease-in-out infinite;
        animation-delay: -4s;
      }
      @keyframes shimmer {
        0% { transform: translateX(-150%) skewX(-12deg); }
        100% { transform: translateX(250%) skewX(-12deg); }
      }
      .animate-shimmer {
        animation: shimmer 8s infinite;
      }
      @keyframes dash {
        to { stroke-dashoffset: -100; }
      }
      .animate-dash {
        animation: dash 15s linear infinite;
      }
      .animate-dash-reverse {
        animation: dash 20s linear infinite reverse;
      }
      @keyframes feedScroll {
        0% { transform: translateY(0); }
        100% { transform: translateY(-50%); }
      }
      .animate-feed-scroll {
        animation: feedScroll 25s linear infinite;
      }
      @keyframes particleDrift {
        0% { transform: translateY(0) translateX(0); opacity: 0; }
        10% { opacity: 1; }
        90% { opacity: 1; }
        100% { transform: translateY(-100px) translateX(50px); opacity: 0; }
      }
      .animate-particle-drift {
        animation: particleDrift linear infinite;
      }
      @keyframes barGrow {
        to { transform: scaleY(1); }
      }
      @keyframes shipmentMove1 {
        0% { top: 20%; left: 20%; opacity: 0; }
        10% { opacity: 1; }
        90% { opacity: 1; }
        100% { top: 50%; left: 50%; opacity: 0; }
      }
      @keyframes shipmentMove2 {
        0% { top: 50%; left: 50%; opacity: 0; }
        10% { opacity: 1; }
        90% { opacity: 1; }
        100% { top: 80%; left: 85%; opacity: 0; }
      }
      .animate-shipment-1 {
        animation: shipmentMove1 6s linear infinite;
      }
      .animate-shipment-2 {
        animation: shipmentMove2 8s linear infinite;
        animation-delay: 2s;
      }
    `,
      }}
    />
  );
}
