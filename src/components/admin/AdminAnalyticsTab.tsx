"use client";

import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  Activity,
  TrendingUp,
  Package,
  ShoppingBag,
  Users,
  IndianRupee,
  Download,
  CheckCircle2,
  CreditCard,
  Layers,
  Award,
} from "lucide-react";
import type { DemoHunter, DemoOrder, DemoProduct } from "@/data/demoAdminData";

export type TimeRange = "7d" | "10d" | "month" | "30d" | "year" | "all";

interface AdminAnalyticsTabProps {
  products: DemoProduct[];
  orders: DemoOrder[];
  hunters: DemoHunter[];
  liveUsersCount: number;
  isGuestAdmin: boolean;
}

const TIME_RANGES: { id: TimeRange; label: string }[] = [
  { id: "7d", label: "Last Week (7D)" },
  { id: "10d", label: "Last 10 Days" },
  { id: "month", label: "This Month" },
  { id: "30d", label: "Last 30 Days" },
  { id: "year", label: "Last Year" },
  { id: "all", label: "All Time" },
];

const STATUS_COLORS: Record<string, string> = {
  paid: "#22C55E",
  verified_cod: "#9333EA",
  pending_cod: "#FACC15",
  shipped: "#3B82F6",
  delivered: "#0A3D2E",
  cancelled: "#EF4444",
};

function getRangeWindow(range: TimeRange): { start: Date | null; prevStart: Date | null; prevEnd: Date | null } {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  if (range === "all") return { start: null, prevStart: null, prevEnd: null };

  if (range === "7d" || range === "10d" || range === "30d") {
    const days = range === "7d" ? 7 : range === "10d" ? 10 : 30;
    start.setDate(start.getDate() - (days - 1));
    const prevEnd = new Date(start.getTime() - 1);
    const prevStart = new Date(start);
    prevStart.setDate(prevStart.getDate() - days);
    return { start, prevStart, prevEnd };
  }

  if (range === "month") {
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevEnd = new Date(monthStart.getTime() - 1);
    return { start: monthStart, prevStart, prevEnd };
  }

  // year
  start.setFullYear(start.getFullYear() - 1);
  const prevEnd = new Date(start.getTime() - 1);
  const prevStart = new Date(start);
  prevStart.setFullYear(prevStart.getFullYear() - 1);
  return { start, prevStart, prevEnd };
}

function formatDelta(current: number, previous: number): { text: string; positive: boolean } | null {
  if (previous <= 0) return null;
  const pct = ((current - previous) / previous) * 100;
  return {
    text: `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}% vs prev`,
    positive: pct >= 0,
  };
}

export default function AdminAnalyticsTab({
  products,
  orders,
  hunters,
  liveUsersCount,
  isGuestAdmin,
}: AdminAnalyticsTabProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>("30d");

  const { filteredOrders, previousOrders } = useMemo(() => {
    const { start, prevStart, prevEnd } = getRangeWindow(timeRange);
    const curr = !start
      ? orders
      : orders.filter((o) => new Date(o.created_at) >= start);
    const prev =
      prevStart && prevEnd
        ? orders.filter((o) => {
            const d = new Date(o.created_at);
            return d >= prevStart && d <= prevEnd;
          })
        : [];
    return { filteredOrders: curr, previousOrders: prev };
  }, [orders, timeRange]);

  const kpis = useMemo(() => {
    const valid = filteredOrders.filter((o) => o.status !== "cancelled");
    const prevValid = previousOrders.filter((o) => o.status !== "cancelled");

    const grossRevenue = valid.reduce((s, o) => s + Number(o.total_amount || 0), 0);
    const prevRevenue = prevValid.reduce((s, o) => s + Number(o.total_amount || 0), 0);

    const totalOrders = filteredOrders.length;
    const prevTotalOrders = previousOrders.length;

    const aov = valid.length > 0 ? Math.round(grossRevenue / valid.length) : 0;
    const prevAov = prevValid.length > 0 ? Math.round(prevRevenue / prevValid.length) : 0;

    const upiOrders = valid.filter((o) => o.payment_method === "UPI");
    const codOrders = valid.filter((o) => o.payment_method === "COD");
    const upiShare = valid.length > 0 ? Math.round((upiOrders.length / valid.length) * 100) : 0;

    const deliveredCount = filteredOrders.filter((o) => o.status === "delivered").length;
    const cancelledCount = filteredOrders.filter((o) => o.status === "cancelled").length;
    const fulfillmentRate =
      totalOrders > 0 ? Math.round(((totalOrders - cancelledCount) / totalOrders) * 100) : 0;

    const availableProducts = products.filter((p) => p.is_available).length;
    const outOfStockProducts = products.filter((p) => !p.is_available).length;
    const availabilityRate =
      products.length > 0 ? Math.round((availableProducts / products.length) * 100) : 0;

    const promoOrders = valid.filter((o) => Boolean(o.applied_promo));
    const promoRevenue = promoOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0);

    return {
      grossRevenue,
      revDelta: formatDelta(grossRevenue, prevRevenue),
      totalOrders,
      validCount: valid.length,
      ordersDelta: formatDelta(totalOrders, prevTotalOrders),
      aov,
      aovDelta: formatDelta(aov, prevAov),
      upiShare,
      upiRevenue: upiOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0),
      codRevenue: codOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0),
      deliveredCount,
      cancelledCount,
      fulfillmentRate,
      availableProducts,
      outOfStockProducts,
      availabilityRate,
      promoOrdersCount: promoOrders.length,
      promoRevenue,
    };
  }, [filteredOrders, previousOrders, products]);

  // 1. Primary Dual-Axis Revenue & Order Volume Trend
  const trendData = useMemo(() => {
    const useMonthly = timeRange === "year" || timeRange === "all";
    const buckets = new Map<
      string,
      { label: string; revenue: number; orders: number; sortKey: number }
    >();

    if (timeRange === "7d" || timeRange === "10d" || timeRange === "30d") {
      const days = timeRange === "7d" ? 7 : timeRange === "10d" ? 10 : 30;
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        d.setHours(0, 0, 0, 0);
        const key = d.toISOString().slice(0, 10);
        const label = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
        buckets.set(key, { label, revenue: 0, orders: 0, sortKey: d.getTime() });
      }
    }

    filteredOrders.forEach((order) => {
      const d = new Date(order.created_at);
      let key: string;
      let label: string;
      let sortKey: number;

      if (useMonthly) {
        key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        label = d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
        sortKey = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
      } else {
        key = d.toISOString().slice(0, 10);
        label = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
        sortKey = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      }

      const existing = buckets.get(key) || { label, revenue: 0, orders: 0, sortKey };
      existing.orders += 1;
      if (order.status !== "cancelled") {
        existing.revenue += Number(order.total_amount || 0);
      }
      buckets.set(key, existing);
    });

    return Array.from(buckets.values()).sort((a, b) => a.sortKey - b.sortKey);
  }, [filteredOrders, timeRange]);

  // 2. Fulfillment Funnel
  const statusBreakdown = useMemo(() => {
    const counts: Record<string, number> = {
      paid: 0,
      pending_cod: 0,
      verified_cod: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    filteredOrders.forEach((o) => {
      if (counts[o.status] !== undefined) counts[o.status] += 1;
    });

    return Object.entries(counts).map(([status, count]) => ({
      name: status.replace("_", " ").toUpperCase(),
      count,
      fill: STATUS_COLORS[status] || "#000000",
    }));
  }, [filteredOrders]);

  // 3. Payment Method Revenue Split
  const paymentMixData = useMemo(
    () => [
      { name: "UPI (Prepaid)", value: kpis.upiRevenue, color: "#0A3D2E" },
      { name: "COD (Cash on Delivery)", value: kpis.codRevenue, color: "#FF5F1F" },
    ],
    [kpis.upiRevenue, kpis.codRevenue]
  );

  // 4. Inventory Health by Brand
  const inventoryByBrand = useMemo(() => {
    const brandMap = new Map<string, { brand: string; inStock: number; outOfStock: number }>();
    products.forEach((p) => {
      const b = (p.brand || "OTHER").toUpperCase();
      const entry = brandMap.get(b) || { brand: b, inStock: 0, outOfStock: 0 };
      if (p.is_available) entry.inStock += 1;
      else entry.outOfStock += 1;
      brandMap.set(b, entry);
    });
    return Array.from(brandMap.values());
  }, [products]);

  // 5. Revenue by Product Tag
  const revenueByTag = useMemo(() => {
    const prodById = new Map(products.map((p) => [p.id, p]));
    const prodByName = new Map(products.map((p) => [p.name, p]));
    const tagMap = new Map<string, { tag: string; revenue: number; units: number }>();

    filteredOrders
      .filter((o) => o.status !== "cancelled")
      .forEach((order) => {
        (order.items || []).forEach((item) => {
          const prod = prodById.get(item.id) || prodByName.get(item.name);
          const tag = (prod?.tag || "STANDARD").toUpperCase();
          const entry = tagMap.get(tag) || { tag, revenue: 0, units: 0 };
          entry.units += Number(item.quantity || 1);
          entry.revenue += Number(item.price || 0) * Number(item.quantity || 1);
          tagMap.set(tag, entry);
        });
      });

    return Array.from(tagMap.values()).sort((a, b) => b.revenue - a.revenue);
  }, [filteredOrders, products]);

  // 6. Top SKUs Table
  const topSkusTable = useMemo(() => {
    const prodById = new Map(products.map((p) => [p.id, p]));
    const prodByName = new Map(products.map((p) => [p.name, p]));
    const skuMap = new Map<
      string,
      { name: string; brand: string; tag: string; units: number; revenue: number; inStock: boolean }
    >();

    let totalSkuRev = 0;
    filteredOrders
      .filter((o) => o.status !== "cancelled")
      .forEach((order) => {
        (order.items || []).forEach((item) => {
          const prod = prodById.get(item.id) || prodByName.get(item.name);
          const rev = Number(item.price || 0) * Number(item.quantity || 1);
          totalSkuRev += rev;
          const entry = skuMap.get(item.name) || {
            name: item.name,
            brand: prod?.brand || "JUNGLI",
            tag: prod?.tag || "DROP",
            units: 0,
            revenue: 0,
            inStock: prod ? prod.is_available : true,
          };
          entry.units += Number(item.quantity || 1);
          entry.revenue += rev;
          skuMap.set(item.name, entry);
        });
      });

    return Array.from(skuMap.values())
      .map((row) => ({
        ...row,
        sharePct: totalSkuRev > 0 ? Math.round((row.revenue / totalSkuRev) * 100) : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [filteredOrders, products]);

  // 7. Hunter ROI Table
  const hunterAttribution = useMemo(() => {
    return hunters.map((h) => {
      const matched = filteredOrders.filter(
        (o) => o.status !== "cancelled" && o.applied_promo === h.promo_code
      );
      const rev = matched.reduce((s, o) => s + Number(o.total_amount || 0), 0);
      return {
        ...h,
        periodOrders: matched.length,
        periodRevenue: rev,
      };
    });
  }, [hunters, filteredOrders]);

  // Export CSV for Analyst workflows
  const handleExportCsv = () => {
    const headers = [
      "Order ID",
      "Date",
      "Customer",
      "Email",
      "Payment Method",
      "Status",
      "Promo Code",
      "Total Amount (INR)",
    ];
    const rows = filteredOrders.map((o) => [
      o.id,
      new Date(o.created_at).toISOString().slice(0, 10),
      `"${o.customer_name}"`,
      o.email,
      o.payment_method,
      o.status,
      o.applied_promo || "",
      o.total_amount,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jungli-analytics-${timeRange}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-10">
      {/* 1. TELEMETRY & TIME-RANGE CONTROL BAR */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-5 bg-white border-4 border-black p-6 shadow-brutal-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5 bg-black text-white px-4 py-2.5 border-2 border-black">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" />
            </span>
            <Users size={16} className="text-green-400" />
            <span className="font-[1000] uppercase italic text-xs tracking-wider">
              {liveUsersCount} Live {liveUsersCount === 1 ? "User" : "Users"} Online
            </span>
          </div>

          <div className="flex items-center gap-2 bg-yellow-400 text-black px-3.5 py-2.5 border-2 border-black font-black uppercase italic text-[11px]">
            <Activity size={14} />
            {isGuestAdmin ? "SANDBOX BI STREAM" : "LIVE SUPABASE STREAM"}
          </div>

          <button
            onClick={handleExportCsv}
            className="flex items-center gap-2 bg-white text-black px-3.5 py-2.5 border-2 border-black font-black uppercase italic text-[11px] hover:bg-black hover:text-white transition-colors"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {TIME_RANGES.map((range) => (
            <button
              key={range.id}
              onClick={() => setTimeRange(range.id)}
              className={`px-4 py-2.5 border-2 border-black font-[1000] uppercase italic text-xs transition-all ${
                timeRange === range.id
                  ? "bg-jungli-orange text-white shadow-none translate-x-0.5 translate-y-0.5"
                  : "bg-white text-black shadow-brutal-sm hover:bg-gray-100"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. EXECUTIVE KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="bg-yellow-400 border-4 border-black p-6 shadow-brutal-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-3">
            <p className="text-xs font-[1000] uppercase italic tracking-wider text-black/75">
              Net Revenue
            </p>
            <IndianRupee size={22} className="text-black" />
          </div>
          <p className="text-4xl font-[1000] italic tracking-tighter text-black">
            ₹{kpis.grossRevenue.toLocaleString()}
          </p>
          <div className="mt-3 flex items-center justify-between text-[11px] font-black uppercase italic">
            <span className="text-black/70">{kpis.validCount} Valid Orders</span>
            {kpis.revDelta && (
              <span
                className={`px-2 py-0.5 border border-black ${
                  kpis.revDelta.positive ? "bg-green-300 text-black" : "bg-red-200 text-red-900"
                }`}
              >
                {kpis.revDelta.text}
              </span>
            )}
          </div>
        </div>

        <div className="bg-white border-4 border-black p-6 shadow-brutal-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-3">
            <p className="text-xs font-[1000] uppercase italic tracking-wider text-gray-500">
              Order Volume &amp; SLA
            </p>
            <ShoppingBag size={22} className="text-jungli-orange" />
          </div>
          <p className="text-4xl font-[1000] italic tracking-tighter text-black">
            {kpis.totalOrders}
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-black uppercase italic">
            <span className="text-gray-500">{kpis.fulfillmentRate}% Fulfillment Rate</span>
            {kpis.ordersDelta && (
              <span
                className={`px-2 py-0.5 border border-black whitespace-nowrap ${
                  kpis.ordersDelta.positive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                }`}
              >
                {kpis.ordersDelta.text}
              </span>
            )}
          </div>
        </div>

        <div className="bg-white border-4 border-black p-6 shadow-brutal-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-3">
            <p className="text-xs font-[1000] uppercase italic tracking-wider text-gray-500">
              Average Order Value
            </p>
            <CreditCard size={22} className="text-jungli-green" />
          </div>
          <p className="text-4xl font-[1000] italic tracking-tighter text-black">
            ₹{kpis.aov.toLocaleString()}
          </p>
          <div className="mt-3 flex items-center justify-between text-[11px] font-black uppercase italic">
            <span className="text-gray-500">UPI Share: {kpis.upiShare}%</span>
            {kpis.aovDelta && (
              <span
                className={`px-2 py-0.5 border border-black ${
                  kpis.aovDelta.positive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                }`}
              >
                {kpis.aovDelta.text}
              </span>
            )}
          </div>
        </div>

        <div className="bg-black text-white border-4 border-black p-6 shadow-brutal-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-3">
            <p className="text-xs font-[1000] uppercase italic tracking-wider text-gray-400">
              Inventory Availability
            </p>
            <Package size={22} className="text-green-400" />
          </div>
          <p className="text-4xl font-[1000] italic tracking-tighter text-white">
            {kpis.availableProducts}{" "}
            <span className="text-xl text-gray-400">/ {products.length} SKUs</span>
          </p>
          <div className="mt-3 flex items-center justify-between text-[11px] font-black uppercase italic">
            <span className="text-green-400">{kpis.availabilityRate}% In Stock</span>
            <span className="text-red-400">{kpis.outOfStockProducts} Depleted</span>
          </div>
        </div>
      </div>

      {/* 3. PRIMARY FULL-WIDTH REVENUE & ORDER VOLUME TREND */}
      <div className="bg-white border-4 border-black p-6 md:p-8 shadow-brutal-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b-4 border-black pb-4">
          <div>
            <h3 className="text-2xl md:text-3xl font-[1000] uppercase italic tracking-tighter flex items-center gap-2.5">
              <TrendingUp size={24} className="text-jungli-orange" /> Revenue &amp; Order Volume Time-Series
            </h3>
            <p className="text-xs font-bold uppercase text-gray-500 italic mt-1">
              Dual-axis view: Gross Revenue (₹) shaded area vs. Order Count line across the selected period
            </p>
          </div>
        </div>

        <div className="h-96 w-full">
          {trendData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-gray-400 font-black uppercase italic">
              No order data in selected time range
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={trendData} margin={{ top: 12, right: 24, left: 8, bottom: 8 }}>
                <defs>
                  <linearGradient id="jungliRevArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF5F1F" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#FF5F1F" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fontWeight: 800, fill: "#111827" }}
                  tickMargin={8}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 11, fontWeight: 800, fill: "#111827" }}
                  tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fontWeight: 800, fill: "#0A3D2E" }}
                />
                <Tooltip
                  contentStyle={{
                    border: "3px solid #000",
                    borderRadius: 0,
                    fontWeight: 900,
                    fontSize: "12px",
                  }}
                  formatter={(value: unknown, name: unknown) => {
                    const num = Number(value || 0);
                    if (name === "Revenue (₹)") return [`₹${num.toLocaleString()}`, "Revenue"];
                    return [num, "Orders"];
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", fontWeight: 900, paddingTop: "12px" }} />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue (₹)"
                  stroke="#FF5F1F"
                  strokeWidth={3}
                  fill="url(#jungliRevArea)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="orders"
                  name="Order Count"
                  stroke="#0A3D2E"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#0A3D2E", strokeWidth: 2, stroke: "#fff" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 4. TWO SPACIOUS 50/50 CHARTS: FULFILLMENT FUNNEL & PAYMENT MIX */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white border-4 border-black p-6 md:p-8 shadow-brutal-sm">
          <div className="mb-6 border-b-4 border-black pb-3">
            <h3 className="text-2xl font-[1000] uppercase italic tracking-tighter flex items-center gap-2">
              <CheckCircle2 size={22} className="text-jungli-green" /> Order Fulfillment Funnel
            </h3>
            <p className="text-xs font-bold uppercase text-gray-500 italic mt-1">
              Distribution across payment verification, shipping, delivery &amp; cancellations
            </p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusBreakdown} layout="vertical" margin={{ left: 16, right: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fontWeight: 800 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={110}
                  tick={{ fontSize: 10, fontWeight: 900, fill: "#000" }}
                />
                <Tooltip
                  contentStyle={{
                    border: "3px solid #000",
                    borderRadius: 0,
                    fontWeight: 900,
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" name="Orders">
                  {statusBreakdown.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} stroke="#000" strokeWidth={2} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border-4 border-black p-6 md:p-8 shadow-brutal-sm">
          <div className="mb-6 border-b-4 border-black pb-3">
            <h3 className="text-2xl font-[1000] uppercase italic tracking-tighter flex items-center gap-2">
              <CreditCard size={22} className="text-jungli-orange" /> Payment Mix (UPI vs COD)
            </h3>
            <p className="text-xs font-bold uppercase text-gray-500 italic mt-1">
              Prepaid UPI vs Cash-on-Delivery revenue contribution
            </p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentMixData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={105}
                  paddingAngle={4}
                  stroke="#000"
                  strokeWidth={2}
                >
                  {paymentMixData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    border: "3px solid #000",
                    borderRadius: 0,
                    fontWeight: 900,
                    fontSize: "12px",
                  }}
                  formatter={(v: unknown) => `₹${Number(v || 0).toLocaleString()}`}
                />
                <Legend wrapperStyle={{ fontSize: "12px", fontWeight: 900 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 5. TWO SPACIOUS 50/50 CHARTS: INVENTORY BY BRAND & REVENUE BY HYPE TAG */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white border-4 border-black p-6 md:p-8 shadow-brutal-sm">
          <div className="mb-6 border-b-4 border-black pb-3">
            <h3 className="text-2xl font-[1000] uppercase italic tracking-tighter flex items-center gap-2">
              <Package size={22} className="text-black" /> Inventory Health by Brand
            </h3>
            <p className="text-xs font-bold uppercase text-gray-500 italic mt-1">
              Active In-Stock SKUs vs Depleted SKUs across sneaker brands
            </p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventoryByBrand} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="brand" tick={{ fontSize: 11, fontWeight: 900 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fontWeight: 800 }} />
                <Tooltip
                  contentStyle={{
                    border: "3px solid #000",
                    borderRadius: 0,
                    fontWeight: 900,
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", fontWeight: 900 }} />
                <Bar dataKey="inStock" name="In Stock" stackId="a" fill="#22C55E" stroke="#000" strokeWidth={2} />
                <Bar dataKey="outOfStock" name="Sold Out" stackId="a" fill="#EF4444" stroke="#000" strokeWidth={2} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border-4 border-black p-6 md:p-8 shadow-brutal-sm">
          <div className="mb-6 border-b-4 border-black pb-3">
            <h3 className="text-2xl font-[1000] uppercase italic tracking-tighter flex items-center gap-2">
              <Layers size={22} className="text-jungli-orange" /> Revenue by Merchandising Tag
            </h3>
            <p className="text-xs font-bold uppercase text-gray-500 italic mt-1">
              Which drop tiers (GRAIL, BEST SELLER, SELLING FAST) drive revenue
            </p>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueByTag} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="tag" tick={{ fontSize: 10, fontWeight: 900 }} />
                <YAxis
                  tick={{ fontSize: 11, fontWeight: 800 }}
                  tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`}
                />
                <Tooltip
                  contentStyle={{
                    border: "3px solid #000",
                    borderRadius: 0,
                    fontWeight: 900,
                    fontSize: "12px",
                  }}
                  formatter={(v: unknown) => [`₹${Number(v || 0).toLocaleString()}`, "Revenue"]}
                />
                <Bar dataKey="revenue" name="Revenue (₹)" fill="#FF5F1F" stroke="#000" strokeWidth={2} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 6. FULL-WIDTH ANALYST TABLE: TOP PERFORMING SKUS */}
      <div className="bg-white border-4 border-black p-6 md:p-8 shadow-brutal-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6 border-b-4 border-black pb-4">
          <div>
            <h3 className="text-2xl font-[1000] uppercase italic tracking-tighter flex items-center gap-2">
              <Award size={22} className="text-jungli-orange" /> SKU Performance Matrix
            </h3>
            <p className="text-xs font-bold uppercase text-gray-500 italic mt-1">
              Unit velocity, revenue contribution share, and current stock status
            </p>
          </div>
          <span className="bg-black text-white px-3 py-1 text-xs font-black uppercase italic">
            {topSkusTable.length} Active SKUs Sold
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-4 border-black bg-gray-100 text-[11px] font-[1000] uppercase italic">
                <th className="p-3">#</th>
                <th className="p-3">Sneaker Model</th>
                <th className="p-3">Brand</th>
                <th className="p-3">Tier Tag</th>
                <th className="p-3 text-right">Units Sold</th>
                <th className="p-3 text-right">Gross Revenue</th>
                <th className="p-3 text-right">Rev Share</th>
                <th className="p-3 text-center">Inventory</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-gray-200 text-xs font-bold">
              {topSkusTable.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400 uppercase italic">
                    No SKU sales in selected window
                  </td>
                </tr>
              ) : (
                topSkusTable.map((sku, idx) => (
                  <tr key={sku.name} className="hover:bg-yellow-50 transition-colors">
                    <td className="p-3 font-black">{idx + 1}</td>
                    <td className="p-3 font-[1000] uppercase italic text-black">{sku.name}</td>
                    <td className="p-3 uppercase text-gray-600">{sku.brand}</td>
                    <td className="p-3">
                      <span className="bg-yellow-300 border border-black px-2 py-0.5 text-[10px] font-black uppercase">
                        {sku.tag}
                      </span>
                    </td>
                    <td className="p-3 text-right font-black">{sku.units}</td>
                    <td className="p-3 text-right font-[1000] text-jungli-orange">
                      ₹{sku.revenue.toLocaleString()}
                    </td>
                    <td className="p-3 text-right font-black">{sku.sharePct}%</td>
                    <td className="p-3 text-center">
                      <span
                        className={`inline-block whitespace-nowrap px-2 py-0.5 border border-black text-[10px] font-black uppercase ${
                          sku.inStock ? "bg-green-300 text-black" : "bg-red-500 text-white"
                        }`}
                      >
                        {sku.inStock ? "In Stock" : "Sold Out"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 7. FULL-WIDTH ANALYST TABLE: AFFILIATE / HUNTER ROI */}
      <div className="bg-white border-4 border-black p-6 md:p-8 shadow-brutal-sm">
        <div className="mb-6 border-b-4 border-black pb-4">
          <h3 className="text-2xl font-[1000] uppercase italic tracking-tighter">
            Affiliate &amp; Promo Attribution (Hunters Club)
          </h3>
          <p className="text-xs font-bold uppercase text-gray-500 italic mt-1">
            Creator-driven orders &amp; attributed revenue in selected window vs lifetime payouts
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className="border-b-4 border-black bg-gray-100 text-[10px] font-[1000] uppercase italic">
                <th className="p-2.5">Creator</th>
                <th className="p-2.5">Instagram</th>
                <th className="p-2.5">Promo Code</th>
                <th className="p-2.5">Status</th>
                <th className="p-2.5 text-right whitespace-nowrap">Orders</th>
                <th className="p-2.5 text-right whitespace-nowrap">Attributed Rev</th>
                <th className="p-2.5 text-right whitespace-nowrap">Pending / Paid</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-gray-200 font-bold">
              {hunterAttribution.map((h) => (
                <tr key={h.id} className="hover:bg-gray-50">
                  <td className="p-2.5 font-[1000] uppercase italic whitespace-nowrap">{h.name}</td>
                  <td className="p-2.5 text-gray-600 whitespace-nowrap">{h.insta_handle}</td>
                  <td className="p-2.5 font-black text-jungli-orange whitespace-nowrap">{h.promo_code}</td>
                  <td className="p-2.5">
                    <span
                      className={`inline-block whitespace-nowrap px-2 py-0.5 border border-black text-[10px] font-black uppercase ${
                        h.status === "active"
                          ? "bg-green-300"
                          : h.status === "pending"
                          ? "bg-yellow-300"
                          : "bg-red-500 text-white"
                      }`}
                    >
                      {h.status}
                    </span>
                  </td>
                  <td className="p-2.5 text-right font-black whitespace-nowrap">{h.periodOrders}</td>
                  <td className="p-2.5 text-right font-[1000] whitespace-nowrap">
                    ₹{h.periodRevenue.toLocaleString()}
                  </td>
                  <td className="p-2.5 text-right whitespace-nowrap">
                    ₹{Number(h.pending_commission || 0).toLocaleString()} /{" "}
                    <span className="text-gray-500">
                      ₹{Number(h.total_paid || 0).toLocaleString()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
