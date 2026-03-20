"use client";
import React, { useState } from "react";
import dynamic from "next/dynamic";
import { useSession } from "next-auth/react";
import { useAdminOverviewStatisticsQuery, useMyStatisticsQuery } from "@/feature/SubscriptionApi";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function MiniSparkline({ data, color }) {
  const max = Math.max(...data, 1);
  const points = data.map((v, i) => `${(i / (data.length - 1)) * 100},${40 - (v / max) * 36}`).join(" ");
  return (
    <svg viewBox="0 0 100 40" className="w-16 h-8" preserveAspectRatio="none">
      <polyline fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={points} />
    </svg>
  );
}

function QuickStat({ label, value, color, sparkData }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-xl"
      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
      <div>
        <p className="text-xs uppercase tracking-wider font-semibold mb-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>{label}</p>
        <p className="text-base font-black" style={{ color: "rgba(255,255,255,0.9)" }}>{value}</p>
      </div>
      <MiniSparkline data={sparkData} color={color} />
    </div>
  );
}

export default function StatisticsChart() {
  const [chartType, setChartType] = useState("area");
  const { data: session } = useSession();
  const role = session?.user?.role;
  const email = session?.user?.email;

  const { data: statistics, isLoading, error } = useMyStatisticsQuery(email, { skip: !email || role === "admin" });
  const { data: adminOverview, error: adminError, isLoading: adminLoading } = useAdminOverviewStatisticsQuery();

  const isUser = role === "user";
  const categories = isUser ? (statistics?.monthlyData?.map(i => i.month) || MONTHS) : (adminOverview?.monthlyData?.map(i => i.month) || MONTHS);
  const seriesData = isUser ? (statistics?.monthlyData?.map(i => i.emailsSent || 0) || Array(12).fill(0)) : (adminOverview?.monthlyData?.map(i => i.sales || 0) || Array(12).fill(0));
  const seriesData2 = !isUser ? (adminOverview?.monthlyData?.map(i => i.revenue || 0) || Array(12).fill(0)) : null;

  const colors = isUser ? ["#FF6B6B"] : ["#465FFF", "#9CB9FF"];
  const series = isUser
    ? [{ name: "Emails Sent", data: seriesData }]
    : [{ name: "Sales", data: seriesData }, { name: "Revenue", data: seriesData2 }];

  const totalVal = seriesData.reduce((a, b) => a + b, 0);
  const maxVal = Math.max(...seriesData, 1);
  const peakMonth = categories[seriesData.indexOf(maxVal)] || "—";
  const avgVal = Math.round(totalVal / 12);
  const sparkData = seriesData.length ? seriesData : Array(12).fill(0);

  const options = {
    chart: { type: chartType, height: 310, toolbar: { show: false }, background: "transparent", fontFamily: "inherit", animations: { enabled: true, easing: "easeinout", speed: 600 } },
    colors,
    fill: { type: chartType === "area" ? "gradient" : "solid", gradient: { opacityFrom: 0.5, opacityTo: 0.02 } },
    stroke: { curve: "smooth", width: chartType === "bar" ? 0 : (isUser ? 3 : 2) },
    markers: { size: chartType === "bar" ? 0 : (isUser ? 4 : 0), strokeColors: "#fff", strokeWidth: 2, hover: { size: 7 } },
    grid: { borderColor: "rgba(255,255,255,0.05)", xaxis: { lines: { show: false } }, yaxis: { lines: { show: true } } },
    dataLabels: { enabled: false },
    xaxis: {
      categories,
      axisBorder: { show: false }, axisTicks: { show: false },
      labels: { style: { colors: "rgba(255,255,255,0.3)", fontSize: "11px" } },
    },
    yaxis: {
      labels: {
        style: { colors: ["rgba(255,255,255,0.3)"], fontSize: "11px" },
        formatter: (val) => isUser ? val.toLocaleString() : `$${val.toLocaleString()}`,
      },
      title: { text: isUser ? "Emails" : "Amount ($)", style: { fontSize: "11px", color: "rgba(255,255,255,0.3)" } },
    },
    tooltip: { theme: "dark" },
    legend: { show: !isUser, labels: { colors: "rgba(255,255,255,0.6)" } },
    plotOptions: { bar: { borderRadius: 5, columnWidth: "55%" } },
  };

  if ((isLoading && role === "user") || (adminLoading && role === "admin")) {
    return (
      <div className="rounded-2xl p-6 flex items-center justify-center h-64"
        style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)" }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Loading statistics…</p>
        </div>
      </div>
    );
  }

  if ((error && role === "user") || (adminError && role === "admin")) {
    return (
      <div className="rounded-2xl p-6 flex items-center justify-center h-64"
        style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)" }}>
        <p className="text-red-400 text-sm">Error loading statistics</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl overflow-hidden"
      style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)" }}>
      {/* Header */}
      <div className="flex flex-col gap-4 px-5 pt-5 pb-4 sm:px-6 sm:flex-row sm:items-center sm:justify-between border-b"
        style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Statistics</h3>
          <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
            {isUser ? "Email Sending Analytics" : "Current Year Payment Analytics"}
          </p>
        </div>
        {/* Chart type toggle */}
        <div className="flex items-center gap-1 p-1 rounded-lg" style={{ background: "rgba(255,255,255,0.06)" }}>
          {["area", "bar", "line"].map((type) => (
            <button key={type} onClick={() => setChartType(type)}
              className="px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-all duration-200"
              style={{
                background: chartType === type ? "rgba(99,102,241,0.8)" : "transparent",
                color: chartType === type ? "#fff" : "rgba(255,255,255,0.4)",
              }}>
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3 px-5 py-4 sm:px-6 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        <QuickStat label="Total" value={isUser ? totalVal.toLocaleString() : `$${totalVal.toLocaleString()}`} color="#38bdf8" sparkData={sparkData} />
        <QuickStat label={`Peak (${peakMonth})`} value={maxVal.toLocaleString()} color="#a855f7" sparkData={[...sparkData].reverse()} />
        <QuickStat label="Monthly Avg" value={avgVal.toLocaleString()} color="#10b981" sparkData={sparkData.map(() => avgVal)} />
      </div>

      {/* Chart */}
      <div className="px-4 pb-4 sm:px-6">
        <div className="max-w-full overflow-x-auto custom-scrollbar">
          <div className="min-w-[1000px] xl:min-w-full">
            <ReactApexChart options={options} series={series} type={chartType} height={310} />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-6 mt-2">
          {series.map((s, i) => (
            <div key={s.name} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors[i] }} />
              <span className="text-theme-sm text-gray-600 dark:text-gray-400">{s.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
