"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trash2,
  Edit3,
  Plus,
  Copy,
  BarChart3,
  Package,
  Search,
  AlertCircle,
  ShoppingBag,
} from "lucide-react";
import type { DemoOrder, DemoProduct } from "@/data/demoAdminData";

interface AdminInventoryTabProps {
  products: DemoProduct[];
  orders: DemoOrder[];
  onToggleStock: (id: string, currentStatus: boolean) => Promise<void> | void;
  onDeleteProduct: (id: string) => Promise<void> | void;
  onNewDrop: () => void;
  onEditDrop: (product: DemoProduct) => void;
  onCloneDrop: (product: DemoProduct) => void;
}

export default function AdminInventoryTab({
  products,
  orders,
  onToggleStock,
  onDeleteProduct,
  onNewDrop,
  onEditDrop,
  onCloneDrop,
}: AdminInventoryTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"all" | "out-of-stock">("all");

  const revenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const activeCount = products.filter((p) => p.is_available).length;
  const outCount = products.filter((p) => !p.is_available).length;

  const filteredProducts = products
    .filter(
      (p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.brand?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter((p) => (viewMode === "out-of-stock" ? !p.is_available : true));

  return (
    <div className="space-y-8">
      {/* SEARCH + NEW DROP */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-0 bg-black translate-x-1 translate-y-1" />
          <div className="relative flex items-center bg-white border-4 border-black p-1">
            <Search className="ml-3 text-gray-400" size={18} />
            <input
              placeholder="SEARCH MODEL OR BRAND..."
              className="w-full p-2.5 font-black uppercase italic outline-none text-xs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <button
          onClick={onNewDrop}
          className="bg-jungli-orange text-white px-8 py-3 border-4 border-black font-[1000] text-sm uppercase italic shadow-brutal-sm hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all flex items-center justify-center gap-2"
        >
          <Plus size={18} /> Add New Drop
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-yellow-400 border-4 border-black p-5 shadow-brutal-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-[1000] uppercase italic opacity-70">Total Revenue</p>
            <p className="text-3xl font-[1000] uppercase italic tracking-tighter">
              ₹{revenue.toLocaleString()}
            </p>
          </div>
          <BarChart3 size={34} className="opacity-25" />
        </div>
        <div className="bg-black text-white border-4 border-black p-5 shadow-brutal-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-[1000] uppercase italic opacity-70">In Stash</p>
            <p className="text-3xl font-[1000] uppercase italic tracking-tighter">
              {activeCount}
            </p>
          </div>
          <Package size={34} className="opacity-25 text-white" />
        </div>
        <div className="bg-white border-4 border-black p-5 shadow-brutal-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-[1000] uppercase italic text-red-500">Out of Stash</p>
            <p className="text-3xl font-[1000] uppercase italic tracking-tighter">{outCount}</p>
          </div>
          <AlertCircle size={34} className="opacity-25 text-red-500" />
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="flex flex-col sm:flex-row items-center gap-4 bg-white border-4 border-black p-4 shadow-brutal-sm">
        <p className="font-[1000] uppercase italic text-xs">Quick View:</p>
        <div className="flex bg-gray-100 p-1 border-2 border-black">
          <button
            onClick={() => setViewMode("all")}
            className={`px-6 py-2 font-black uppercase italic text-xs transition-all ${
              viewMode === "all" ? "bg-black text-white" : "hover:bg-white text-black"
            }`}
          >
            All Items ({products.length})
          </button>
          <button
            onClick={() => setViewMode("out-of-stock")}
            className={`px-6 py-2 font-black uppercase italic text-xs transition-all flex items-center gap-2 ${
              viewMode === "out-of-stock"
                ? "bg-red-600 text-white"
                : "hover:bg-white text-red-600"
            }`}
          >
            <ShoppingBag size={13} /> Sold Out ({outCount})
          </button>
        </div>
      </div>

      {/* PRODUCT LIST */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredProducts.map((product) => (
            <motion.div
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              key={product.id}
              className={`border-4 border-black p-4 flex flex-col md:flex-row items-center gap-6 shadow-brutal-sm transition-all ${
                product.is_available ? "bg-white" : "bg-gray-50 opacity-85"
              }`}
            >
              <div className="w-24 h-24 border-4 border-black bg-gray-100 flex-shrink-0 relative overflow-hidden">
                <img
                  src={product.image_url}
                  className={`w-full h-full object-contain p-1 ${
                    !product.is_available ? "grayscale" : ""
                  }`}
                  alt={product.name}
                />
                {!product.is_available && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="bg-red-600 text-white font-black uppercase text-[8px] px-1 border border-black -rotate-6">
                      DEPLETED
                    </span>
                  </div>
                )}
              </div>

              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                  <span className="text-[10px] font-black uppercase text-jungli-orange px-2 border border-black italic">
                    {product.brand || "PREMIUM"}
                  </span>
                  <span className="text-[10px] font-black uppercase bg-yellow-300 px-2 border border-black italic">
                    ₹{Number(product.jungli_price).toLocaleString()}
                  </span>
                </div>
                <h3 className="font-[1000] uppercase italic text-2xl leading-tight text-black mt-1.5">
                  {product.name}
                </h3>
                <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase">
                  Sizes: {(product.available_sizes || []).join(", ")}
                </p>
              </div>

              <button
                onClick={() => onToggleStock(product.id, product.is_available)}
                className={`w-36 py-2.5 border-4 border-black font-[1000] uppercase italic text-xs shadow-brutal-sm transition-all active:scale-95 ${
                  product.is_available
                    ? "bg-green-400 text-black"
                    : "bg-black text-red-500 border-red-500"
                }`}
              >
                {product.is_available ? "✓ IN STASH" : "⚠ REFILL STASH"}
              </button>

              <div className="flex gap-2">
                <button
                  onClick={() => onEditDrop(product)}
                  title="Edit"
                  className="p-3 border-4 border-black bg-white hover:bg-yellow-400 transition-all shadow-brutal-sm"
                >
                  <Edit3 size={18} />
                </button>
                <button
                  onClick={() => onCloneDrop(product)}
                  title="Clone"
                  className="p-3 border-4 border-black bg-white hover:bg-blue-400 transition-all shadow-brutal-sm"
                >
                  <Copy size={18} />
                </button>
                <button
                  onClick={() => {
                    if (confirm("ARE YOU SURE? THIS WILL REMOVE THE DRIP.")) {
                      onDeleteProduct(product.id);
                    }
                  }}
                  title="Delete"
                  className="p-3 border-4 border-black bg-white hover:bg-red-600 hover:text-white transition-all shadow-brutal-sm"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
