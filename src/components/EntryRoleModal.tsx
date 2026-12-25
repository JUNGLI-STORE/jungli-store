"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, ShoppingBag, Sparkles, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAdminDemo } from "@/context/AdminDemoContext";

export default function EntryRoleModal() {
  const { showEntryModal, enterAsCustomer, enterAsGuestAdmin } = useAdminDemo();
  const router = useRouter();

  return (
    <AnimatePresence>
      {showEntryModal && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            className="relative bg-white border-8 border-black max-w-xl w-full p-6 md:p-10 shadow-[16px_16px_0px_#FF5F1F] z-10"
          >
            <div className="inline-block bg-yellow-400 border-2 border-black px-3 py-1 font-black uppercase italic text-[10px] tracking-widest mb-4 shadow-brutal-sm">
              WELCOME TO JUNGLI STORE
            </div>

            <h2 className="text-4xl md:text-5xl font-[1000] uppercase italic tracking-tighter leading-[0.9] text-black mb-3">
              ENTER THE <span className="text-jungli-orange">JUNGLE</span>
            </h2>
            <p className="font-bold italic text-gray-600 text-xs md:text-sm uppercase mb-8 leading-relaxed">
              Choose how you want to explore the store. Recruiters & reviewers can unlock the full Admin & Business Analytics Command Center without credentials.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* OPTION 1: SHOP AS CUSTOMER */}
              <button
                onClick={enterAsCustomer}
                className="group text-left bg-white border-4 border-black p-5 shadow-brutal-sm hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 bg-black text-white border-2 border-black flex items-center justify-center mb-4 group-hover:bg-jungli-orange transition-colors">
                    <ShoppingBag size={24} />
                  </div>
                  <h3 className="text-xl font-[1000] uppercase italic tracking-tight text-black mb-2">
                    Shop as Customer
                  </h3>
                  <p className="text-[11px] font-bold text-gray-500 uppercase italic leading-snug">
                    Browse sneaker drops, filter, add to bag, and test the normal buyer checkout flow.
                  </p>
                </div>
                <span className="mt-5 inline-block font-black uppercase italic text-xs underline decoration-2 group-hover:text-jungli-orange">
                  Start Shopping —&gt;
                </span>
              </button>

              {/* OPTION 2: GUEST ADMIN (RECRUITER MODE) */}
              <button
                onClick={() => {
                  enterAsGuestAdmin();
                  router.push("/");
                }}
                className="group text-left bg-jungli-green text-white border-4 border-black p-5 shadow-[6px_6px_0px_#FF5F1F] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 bg-jungli-orange text-white border-2 border-black flex items-center justify-center mb-4">
                    <ShieldCheck size={24} />
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-xl font-[1000] uppercase italic tracking-tight text-white">
                      Guest Admin
                    </h3>
                    <span className="bg-yellow-400 text-black text-[9px] font-black px-1.5 py-0.5 border border-black uppercase">
                      DEMO
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-gray-200 uppercase italic leading-snug">
                    Normal storefront + top-bar Admin Dashboard button with full CRUD & Business Analytics.
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-1.5 text-[10px] font-black uppercase italic text-yellow-300">
                  <RotateCcw size={12} /> Temporary session · Resets on exit
                </div>
              </button>
            </div>

            <div className="mt-6 pt-4 border-t-2 border-dashed border-gray-300 flex items-center justify-between text-[10px] font-black uppercase italic text-gray-400">
              <span className="flex items-center gap-1">
                <Sparkles size={12} className="text-jungli-orange" /> Safe Sandbox Data for Guest Admin
              </span>
              <span>No Login Needed</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
