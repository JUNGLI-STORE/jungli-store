"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  Copy,
  Smartphone,
  Wallet,
  Search,
  ArrowUpRight,
  Ban,
  ShieldCheck,
} from "lucide-react";
import type { DemoHunter } from "@/data/demoAdminData";

interface AdminHuntersTabProps {
  hunters: DemoHunter[];
  onUpdateStatus: (id: string, status: DemoHunter["status"]) => Promise<void> | void;
  onPayout: (hunter: DemoHunter, utr: string) => Promise<void> | void;
}

export default function AdminHuntersTab({
  hunters,
  onUpdateStatus,
  onPayout,
}: AdminHuntersTabProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = hunters.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.promo_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalDebt = hunters.reduce((acc, h) => acc + Number(h.pending_commission || 0), 0);
  const activeCount = hunters.filter((h) => h.status === "active").length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-wrap gap-3">
          <div className="bg-black text-white px-4 py-2 border-2 border-black font-black uppercase text-xs italic">
            Pending Payouts: ₹{totalDebt.toLocaleString()}
          </div>
          <div className="bg-white text-black px-4 py-2 border-2 border-black font-black uppercase text-xs italic shadow-brutal-sm">
            Active Scouts: {activeCount}
          </div>
        </div>

        <div className="relative w-full md:w-96">
          <div className="absolute inset-0 bg-black translate-x-1 translate-y-1" />
          <div className="relative flex items-center bg-white border-4 border-black p-1">
            <Search className="ml-3 text-gray-400" size={18} />
            <input
              placeholder="FIND SCOUT BY NAME / CODE..."
              className="w-full p-2.5 font-black uppercase italic outline-none text-xs"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6">
        <AnimatePresence>
          {filtered.map((scout) => (
            <motion.div
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              key={scout.id}
              className={`bg-white border-4 border-black p-6 shadow-brutal-sm flex flex-col lg:flex-row gap-6 relative overflow-hidden ${
                scout.status === "banned" ? "opacity-60 grayscale" : ""
              }`}
            >
              <div
                className={`absolute top-0 left-0 px-4 py-1 font-[1000] uppercase italic border-r-4 border-b-4 border-black text-[10px] ${
                  scout.status === "active"
                    ? "bg-green-400"
                    : scout.status === "pending"
                    ? "bg-yellow-400"
                    : "bg-red-600 text-white"
                }`}
              >
                {scout.status === "active" ? "APPROVED" : scout.status}
              </div>

              <div className="flex-1 space-y-4 pt-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gray-100 border-4 border-black flex items-center justify-center font-[1000] text-2xl italic uppercase">
                    {scout.name?.[0] || "H"}
                  </div>
                  <div>
                    <h3 className="text-2xl font-[1000] uppercase italic tracking-tight leading-none">
                      {scout.name}
                    </h3>
                    <div className="flex flex-wrap gap-3 mt-2">
                      <a
                        href={`https://instagram.com/${(scout.insta_handle || "").replace("@", "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-black text-white px-2 py-0.5 text-[10px] font-black uppercase italic flex items-center gap-1 hover:bg-jungli-orange"
                      >
                        <ArrowUpRight size={10} /> {scout.insta_handle}
                      </a>
                      <span className="text-gray-400 font-black text-[10px] uppercase italic">
                        {scout.followers_count} FOLLOWERS
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 font-black italic uppercase text-xs">
                  <div className="flex items-center gap-1.5 text-gray-600 bg-gray-50 px-3 py-1.5 border-2 border-black">
                    <Smartphone size={14} className="text-black" /> {scout.contact_number}
                  </div>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(scout.upi_id)}
                    className="flex items-center gap-1.5 text-gray-600 bg-gray-50 px-3 py-1.5 border-2 border-black hover:bg-yellow-100"
                  >
                    <Wallet size={14} className="text-jungli-orange" /> {scout.upi_id}{" "}
                    <Copy size={11} />
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col justify-between gap-4 border-t-4 lg:border-t-0 lg:border-l-4 lg:pl-6 pt-4 lg:pt-0 border-black min-w-[240px]">
                <div className="flex justify-between items-center gap-6">
                  <div>
                    <p className="text-[10px] font-black uppercase text-gray-400">Promo Code</p>
                    <p className="font-[1000] italic text-lg text-jungli-orange">
                      {scout.promo_code}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase text-gray-400">Pending / Paid</p>
                    <p className="font-[1000] italic text-lg">
                      ₹{Number(scout.pending_commission || 0).toLocaleString()}{" "}
                      <span className="text-xs text-gray-400">
                        / ₹{Number(scout.total_paid || 0).toLocaleString()}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {scout.status !== "active" && (
                    <button
                      onClick={() => onUpdateStatus(scout.id, "active")}
                      className="flex-1 bg-green-400 text-black py-2 px-3 border-2 border-black font-black uppercase italic text-xs hover:bg-green-500 flex items-center justify-center gap-1"
                    >
                      <ShieldCheck size={14} /> Approve
                    </button>
                  )}
                  {scout.status !== "banned" && (
                    <button
                      onClick={() => onUpdateStatus(scout.id, "banned")}
                      className="bg-white text-red-600 py-2 px-3 border-2 border-black font-black uppercase italic text-xs hover:bg-red-50 flex items-center justify-center gap-1"
                    >
                      <Ban size={14} /> Ban
                    </button>
                  )}
                  {scout.pending_commission > 0 && (
                    <button
                      onClick={() => {
                        const utr = prompt(
                          `Enter UPI Ref/UTR for ₹${scout.pending_commission} payout to ${scout.name}:`
                        );
                        if (utr) onPayout(scout, utr);
                      }}
                      className="flex-1 bg-black text-white py-2 px-3 border-2 border-black font-black uppercase italic text-xs hover:bg-jungli-orange flex items-center justify-center gap-1"
                    >
                      <CheckCircle size={14} /> Log Payout
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
