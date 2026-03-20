"use client";
import { useAdminOverviewQuery, useUsreOverviwQuery } from "@/feature/SubscriptionApi";
import { useSession } from "next-auth/react";
import React, { useEffect, useState, useRef } from "react";
import { FaUsers, FaCreditCard, FaEnvelope, FaCalendarAlt, FaPaperPlane, FaClock, FaCalendarTimes } from "react-icons/fa";

function useCountUp(target, duration = 1400) {
  const [count, setCount] = useState(0);
  const frameRef = useRef(null);
  useEffect(() => {
    if (!target && target !== 0) return;
    let start = null;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameRef.current);
  }, [target, duration]);
  return count;
}

function StatCard({ icon: Icon, label, value, gradient, glowColor, delay = 0, prefix = "", isString = false }) {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const animated = useCountUp(visible ? (typeof value === "number" ? value : 0) : 0, 1200 + delay);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  const displayValue = isString ? (value || "—") : `${prefix}${animated.toLocaleString()}`;
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative overflow-hidden rounded-2xl p-5 md:p-6 cursor-default transition-all duration-300"
      style={{
        background: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
        border: "1px solid rgba(255,255,255,0.08)",
        transform: hovered ? "translateY(-4px)" : "translateY(0)",
        boxShadow: hovered ? `0 20px 40px rgba(0,0,0,0.4), 0 0 30px ${glowColor}40` : "0 4px 20px rgba(0,0,0,0.2)",
      }}
    >
      <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl transition-opacity duration-300"
        style={{ background: glowColor, opacity: hovered ? 0.2 : 0.08 }} />
      <div className="relative w-12 h-12 rounded-xl flex items-center justify-center mb-5" style={{ background: gradient }}>
        <Icon className="text-white text-lg" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-widest mb-1.5" style={{ color: "rgba(255,255,255,0.4)" }}>{label}</p>
      <h4 className="text-2xl font-black tracking-tight" style={{ color: "rgba(255,255,255,0.92)" }}>{displayValue}</h4>
      <div className="absolute bottom-0 left-0 h-0.5 transition-all duration-500 rounded-full"
        style={{ background: gradient, width: hovered ? "100%" : "40%" }} />
    </div>
  );
}

const quickActions = [
  { label: "Create Email", href: "/create-email", gradient: "linear-gradient(135deg,#6366f1,#818cf8)", glow: "#6366f1", emoji: "✉️" },
  { label: "Templates", href: "/template", gradient: "linear-gradient(135deg,#0ea5e9,#38bdf8)", glow: "#0ea5e9", emoji: "📄" },
  { label: "Send Email", href: "/send-email", gradient: "linear-gradient(135deg,#10b981,#34d399)", glow: "#10b981", emoji: "🚀" },
  { label: "Select Coach", href: "/select-coaches", gradient: "linear-gradient(135deg,#f59e0b,#fbbf24)", glow: "#f59e0b", emoji: "🎓" },
  { label: "Subscription", href: "/subscription-details", gradient: "linear-gradient(135deg,#ec4899,#f472b6)", glow: "#ec4899", emoji: "💳" },
  { label: "Payments", href: "/payment-history", gradient: "linear-gradient(135deg,#a855f7,#c084fc)", glow: "#a855f7", emoji: "🧾" },
];

function QuickActions() {
  return (
    <div className="rounded-2xl p-5 md:p-6 h-full"
      style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))", border: "1px solid rgba(255,255,255,0.08)" }}>
      <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "rgba(255,255,255,0.35)" }}>Quick Actions</p>
      <div className="grid grid-cols-3 gap-3">
        {quickActions.map(({ label, href, gradient, glow, emoji }) => (
          <a key={href} href={href}>
            <div className="group flex flex-col items-center gap-2 p-3 rounded-xl cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="w-9 h-9 rounded-lg flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
                style={{ background: gradient, boxShadow: `0 4px 12px ${glow}40` }}>
                <span style={{ fontSize: "16px" }}>{emoji}</span>
              </div>
              <span className="text-xs font-medium text-center leading-tight" style={{ color: "rgba(255,255,255,0.5)" }}>{label}</span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

export const OverviewCards = () => {
  const { data } = useSession();
  const role = data?.user?.role;
  const { data: overview } = useUsreOverviwQuery(data?.user?.email);
  const { data: adminOverview } = useAdminOverviewQuery();

  const formattedDate = overview?.subscriptionEnding
    ? new Date(overview.subscriptionEnding).toLocaleString("en-US", {
        year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
      })
    : "";

  return (
    <div className="space-y-5">
      {role === "admin" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-5">
          <StatCard icon={FaUsers} label="Total Users" value={adminOverview?.totalUser ?? 0} gradient="linear-gradient(135deg,#6366f1,#818cf8)" glowColor="#6366f1" delay={0} />
          <StatCard icon={FaCalendarAlt} label="Total Subscriptions" value={adminOverview?.totalSubscriptions ?? 0} gradient="linear-gradient(135deg,#10b981,#34d399)" glowColor="#10b981" delay={100} />
          <StatCard icon={FaCreditCard} label="Total Payments" value={adminOverview?.totalPayments ?? 0} gradient="linear-gradient(135deg,#f59e0b,#fbbf24)" glowColor="#f59e0b" delay={200} prefix="$" />
          <StatCard icon={FaEnvelope} label="This Month Payments" value={adminOverview?.totalPayments ?? 0} gradient="linear-gradient(135deg,#ec4899,#f472b6)" glowColor="#ec4899" delay={300} prefix="$" />
        </div>
      )}
      {role === "user" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard icon={FaPaperPlane} label="Total Sent Email" value={overview?.totalSubscriptions ?? 0} gradient="linear-gradient(135deg,#0ea5e9,#38bdf8)" glowColor="#0ea5e9" delay={0} />
            <StatCard icon={FaCalendarTimes} label="Subscription Ends" value={formattedDate} gradient="linear-gradient(135deg,#f97316,#fb923c)" glowColor="#f97316" delay={100} isString />
            <StatCard icon={FaClock} label="Cost This Month" value={overview?.totalPaymentThisMonth ?? 0} gradient="linear-gradient(135deg,#a855f7,#c084fc)" glowColor="#a855f7" delay={200} prefix="$" />
          </div>
          <div className="lg:col-span-1">
            <QuickActions />
          </div>
        </div>
      )}
    </div>
  );
};
