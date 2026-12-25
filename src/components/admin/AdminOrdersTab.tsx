"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Truck,
  CheckCircle,
  Search,
  Smartphone,
  MapPin,
  Tag,
  Mail,
  X,
  Archive,
  Ban,
} from "lucide-react";
import type { DemoOrder } from "@/data/demoAdminData";

interface AdminOrdersTabProps {
  orders: DemoOrder[];
  onUpdateStatus: (id: string, status: DemoOrder["status"]) => Promise<void> | void;
  onVerifyOrder: (id: string) => Promise<void> | void;
  onArchiveOrder: (id: string) => Promise<void> | void;
  onDeleteOrder: (id: string) => Promise<void> | void;
}

const ORDER_TABS: { id: string; label: string; activeBg: string }[] = [
  { id: "all", label: "All Active", activeBg: "bg-gray-200 border-b-black" },
  { id: "paid", label: "Paid (UPI)", activeBg: "bg-green-100 border-b-green-600" },
  { id: "cod", label: "COD Ops", activeBg: "bg-yellow-100 border-b-yellow-600" },
  { id: "shipped", label: "Shipped", activeBg: "bg-blue-100 border-b-blue-600" },
  { id: "delivered", label: "Delivered", activeBg: "bg-green-200 border-b-green-700" },
  { id: "cancelled", label: "Cancelled", activeBg: "bg-red-100 border-b-red-600" },
];

export default function AdminOrdersTab({
  orders,
  onUpdateStatus,
  onVerifyOrder,
  onArchiveOrder,
  onDeleteOrder,
}: AdminOrdersTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const getCount = (tabId: string) => {
    const active = orders.filter((o) => !o.is_archived);
    switch (tabId) {
      case "all":
        return active.length;
      case "paid":
        return active.filter((o) => o.payment_method === "UPI").length;
      case "cod":
        return active.filter((o) => o.payment_method === "COD").length;
      case "shipped":
        return active.filter((o) => o.status === "shipped").length;
      case "delivered":
        return active.filter((o) => o.status === "delivered").length;
      case "cancelled":
        return active.filter((o) => o.status === "cancelled").length;
      default:
        return 0;
    }
  };

  const displayOrders = orders
    .filter((o) => {
      const q = searchTerm.toLowerCase();
      return (
        o.customer_name?.toLowerCase().includes(q) ||
        o.phone?.includes(searchTerm) ||
        o.email?.toLowerCase().includes(q) ||
        o.payment_id?.toLowerCase().includes(q)
      );
    })
    .filter((o) => {
      if (activeTab === "history") return o.is_archived === true;
      if (o.is_archived) return false;
      switch (activeTab) {
        case "all":
          return true;
        case "paid":
          return o.status === "paid" || o.payment_method === "UPI";
        case "cod":
          return o.payment_method === "COD";
        case "shipped":
          return o.status === "shipped";
        case "delivered":
          return o.status === "delivered";
        case "cancelled":
          return o.status === "cancelled";
        default:
          return true;
      }
    });

  return (
    <div className="space-y-8">
      {/* SEARCH BAR */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <p className="font-black uppercase italic text-xs text-gray-500 tracking-widest">
          Manage UPI, COD Verification, Fulfillment &amp; Archives
        </p>
        <div className="relative w-full md:w-96">
          <div className="absolute inset-0 bg-black translate-x-1 translate-y-1" />
          <div className="relative flex items-center bg-white border-4 border-black p-1">
            <Search className="ml-3 text-gray-400" size={18} />
            <input
              placeholder="SEARCH NAME / EMAIL / ID..."
              className="w-full p-2.5 font-black uppercase italic outline-none text-xs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* STATUS FILTER TABS */}
      <div className="flex overflow-x-auto border-4 border-black bg-white custom-scrollbar">
        {ORDER_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 font-[1000] uppercase italic text-xs border-r-4 border-black transition-all hover:bg-gray-100 flex-shrink-0 border-b-4 ${
              activeTab === tab.id ? tab.activeBg : "bg-white border-b-black"
            }`}
          >
            {tab.label}
            <span className="bg-black text-white px-1.5 py-0.5 rounded-full text-[10px]">
              {getCount(tab.id)}
            </span>
          </button>
        ))}

        <button
          onClick={() => setActiveTab("history")}
          className={`flex items-center gap-2 px-6 py-3 font-[1000] uppercase italic text-xs transition-all ml-auto flex-shrink-0 ${
            activeTab === "history"
              ? "bg-black text-white"
              : "bg-gray-200 text-gray-500 hover:bg-gray-300"
          }`}
        >
          <Archive size={14} /> History ({orders.filter((o) => o.is_archived).length})
        </button>
      </div>

      {/* ORDERS LIST */}
      <div className="grid gap-6">
        <AnimatePresence mode="popLayout">
          {displayOrders.length === 0 ? (
            <div className="text-center py-16 bg-white border-4 border-dashed border-gray-300">
              <p className="font-[1000] uppercase italic text-gray-300 text-2xl">
                No Orders Found in {activeTab}
              </p>
            </div>
          ) : (
            displayOrders.map((order) => (
              <motion.div
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                key={order.id}
                className={`bg-white border-4 border-black p-6 shadow-brutal-sm flex flex-col lg:flex-row gap-6 relative overflow-hidden ${
                  activeTab === "history" ? "opacity-75" : ""
                }`}
              >
                {activeTab === "history" ? (
                  <button
                    onClick={() => {
                      if (confirm("PERMANENT DELETE: Remove this order?")) {
                        onDeleteOrder(order.id);
                      }
                    }}
                    className="absolute top-0 right-0 bg-red-600 text-white p-2.5 border-l-4 border-b-4 border-black hover:bg-red-700 z-10"
                    title="Delete Permanently"
                  >
                    <X size={20} strokeWidth={3} />
                  </button>
                ) : (
                  <button
                    onClick={() => onArchiveOrder(order.id)}
                    className="absolute top-0 right-0 bg-gray-200 text-gray-600 p-2 border-l-4 border-b-4 border-black hover:bg-black hover:text-white z-10 transition-colors"
                    title="Archive to History"
                  >
                    <Archive size={18} />
                  </button>
                )}

                <div
                  className={`absolute top-0 left-0 px-4 py-1 font-[1000] uppercase italic border-r-4 border-b-4 border-black text-[10px] tracking-widest ${
                    order.status === "paid"
                      ? "bg-green-400"
                      : order.status === "pending_cod"
                      ? "bg-yellow-400"
                      : order.status === "verified_cod"
                      ? "bg-purple-600 text-white"
                      : order.status === "shipped"
                      ? "bg-blue-500 text-white"
                      : order.status === "cancelled"
                      ? "bg-red-600 text-white"
                      : "bg-black text-white"
                  }`}
                >
                  {order.status === "pending_cod"
                    ? "COD PENDING"
                    : order.status === "verified_cod"
                    ? "VERIFIED COD"
                    : order.status}
                </div>

                {/* CUSTOMER INFO */}
                <div className="flex-1 space-y-3 pt-6">
                  <div>
                    <h3 className="text-2xl font-[1000] uppercase italic leading-none text-black">
                      {order.customer_name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1.5 text-jungli-orange font-bold text-xs italic">
                      <Mail size={13} /> {order.email}
                    </div>
                  </div>

                  {order.applied_promo && (
                    <div className="inline-flex items-center gap-1.5 bg-yellow-100 border border-yellow-500 px-2 py-0.5 text-[11px] font-black uppercase text-yellow-800">
                      <Tag size={12} /> Hunter Code: {order.applied_promo}
                    </div>
                  )}

                  <div className="space-y-1 pt-2 border-t-2 border-dashed border-gray-200">
                    <div className="flex items-center gap-2 font-bold text-gray-600 text-xs">
                      <Smartphone size={13} className="text-black" /> {order.phone}
                    </div>
                    <div className="flex items-start gap-2 font-bold text-gray-600 text-xs">
                      <MapPin size={13} className="text-black mt-0.5 flex-shrink-0" />
                      <span>
                        {order.address}, {order.pincode}
                      </span>
                    </div>
                  </div>
                </div>

                {/* ITEMS */}
                <div className="flex-1 lg:border-l-4 lg:border-dashed border-black lg:pl-6 pt-4 lg:pt-0">
                  <p className="font-black uppercase italic text-[10px] text-gray-400 mb-3 tracking-widest">
                    Manifest ({order.items?.length || 0})
                  </p>
                  <div className="space-y-2.5">
                    {(order.items || []).map((item, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-11 h-11 border-2 border-black bg-gray-50 flex-shrink-0">
                          <img src={item.image} className="w-full h-full object-contain" alt="" />
                        </div>
                        <div>
                          <p className="font-[1000] uppercase italic text-xs leading-none">
                            {item.name}
                          </p>
                          <p className="font-black text-gray-500 text-[10px]">
                            {item.size} | Qty: {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-3 border-t-2 border-black flex justify-between items-center">
                    <span className="font-black uppercase text-xs">Total</span>
                    <span className="font-[1000] text-xl italic text-jungli-orange">
                      ₹{Number(order.total_amount).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[9px] font-bold text-gray-400 uppercase mt-1">
                    {order.payment_method} | {order.payment_id}
                  </p>
                </div>

                {/* ACTIONS */}
                {activeTab !== "history" && (
                  <div className="flex flex-col gap-2 justify-center min-w-[170px] pt-4 lg:pt-0 border-t-4 lg:border-t-0 lg:border-l-4 lg:pl-6 border-black">
                    {order.payment_method === "COD" && !order.is_verified && (
                      <button
                        onClick={() => onVerifyOrder(order.id)}
                        className="bg-purple-600 text-white py-2.5 px-3 border-2 border-black font-black uppercase italic text-xs shadow-brutal-sm hover:translate-x-0.5 transition-all flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle size={15} /> Verify COD
                      </button>
                    )}

                    {(order.status === "paid" || order.status === "verified_cod") && (
                      <button
                        onClick={() => onUpdateStatus(order.id, "shipped")}
                        className="bg-blue-600 text-white py-2.5 px-3 border-2 border-black font-black uppercase italic text-xs shadow-brutal-sm hover:translate-x-0.5 transition-all flex items-center justify-center gap-1.5"
                      >
                        <Truck size={15} /> Ship Order
                      </button>
                    )}

                    {order.status === "shipped" && (
                      <button
                        onClick={() => onUpdateStatus(order.id, "delivered")}
                        className="bg-green-500 text-white py-2.5 px-3 border-2 border-black font-black uppercase italic text-xs shadow-brutal-sm hover:translate-x-0.5 transition-all flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle size={15} /> Mark Delivered
                      </button>
                    )}

                    {order.status !== "delivered" && order.status !== "cancelled" && (
                      <button
                        onClick={() => onUpdateStatus(order.id, "cancelled")}
                        className="bg-white text-red-600 py-2.5 px-3 border-2 border-black font-black uppercase italic text-xs shadow-brutal-sm hover:bg-red-50 transition-all flex items-center justify-center gap-1.5"
                      >
                        <Ban size={15} /> Cancel
                      </button>
                    )}

                    {(order.status === "delivered" || order.status === "cancelled") && (
                      <div
                        className={`text-center p-2.5 border-2 border-black font-black uppercase italic text-xs ${
                          order.status === "delivered"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        Order {order.status}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
