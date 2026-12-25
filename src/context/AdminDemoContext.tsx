"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import {
  createInitialDemoData,
  DemoDataset,
  DemoHunter,
  DemoOrder,
  DemoProduct,
  DemoReview,
} from "@/data/demoAdminData";

export type RoleMode = "customer" | "guest_admin" | null;

const DEMO_STORAGE_KEY = "jungli_guest_demo_session";
export const REAL_ADMIN_EMAIL = "2.0dandotiya@gmail.com";

interface AdminDemoContextType {
  roleMode: RoleMode;
  isRealAdmin: boolean;
  isGuestAdmin: boolean;
  isAdminAccess: boolean;
  showEntryModal: boolean;
  setShowEntryModal: (open: boolean) => void;
  enterAsCustomer: () => void;
  enterAsGuestAdmin: () => void;
  exitGuestAdmin: () => void;
  resetDemoData: () => void;
  liveUsersCount: number;
  demoData: DemoDataset;

  // Guest Admin temporary CRUD operations
  addDemoProduct: (product: Omit<DemoProduct, "id" | "created_at">) => void;
  updateDemoProduct: (id: string, updates: Partial<DemoProduct>) => void;
  deleteDemoProduct: (id: string) => void;
  toggleDemoStock: (id: string) => void;

  updateDemoOrderStatus: (id: string, status: DemoOrder["status"]) => void;
  verifyDemoOrder: (id: string) => void;
  archiveDemoOrder: (id: string) => void;
  deleteDemoOrder: (id: string) => void;

  updateDemoHunterStatus: (id: string, status: DemoHunter["status"]) => void;
  payoutDemoHunter: (id: string, utr: string) => void;

  addDemoReview: (review: Omit<DemoReview, "id" | "created_at">) => void;
  updateDemoReview: (id: string, updates: Partial<DemoReview>) => void;
  deleteDemoReview: (id: string) => void;
}

const AdminDemoContext = createContext<AdminDemoContextType | undefined>(undefined);

export function AdminDemoProvider({ children }: { children: React.ReactNode }) {
  const [roleMode, setRoleMode] = useState<RoleMode>(null);
  const [isRealAdmin, setIsRealAdmin] = useState(false);
  const [showEntryModal, setShowEntryModal] = useState(true);
  const [liveUsersCount, setLiveUsersCount] = useState(1);
  const [demoData, setDemoData] = useState<DemoDataset>(() => createInitialDemoData());
  const [hydrated, setHydrated] = useState(false);

  // 1. Prompt role selection on every fresh page load & start clean guest session
  useEffect(() => {
    try {
      sessionStorage.removeItem(DEMO_STORAGE_KEY);
      setDemoData(createInitialDemoData());
    } catch (err) {
      console.error("Failed to initialize guest session:", err);
    } finally {
      setHydrated(true);
    }
  }, []);

  // 2. Persist guest demo mutations in sessionStorage (one-time per browser session)
  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(demoData));
    } catch {
      // Ignore storage quota errors
    }
  }, [demoData, hydrated]);

  // 3. Track real Supabase Admin auth status
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      const admin = user?.email === REAL_ADMIN_EMAIL;
      setIsRealAdmin(admin);
      if (admin) setShowEntryModal(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const admin = session?.user?.email === REAL_ADMIN_EMAIL;
      setIsRealAdmin(admin);
      if (admin) setShowEntryModal(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // 4. Track Live Active Users using Supabase Realtime Presence
  useEffect(() => {
    const visitorId =
      typeof window !== "undefined"
        ? sessionStorage.getItem("jungli_visitor_id") ||
          `v_${Math.random().toString(36).slice(2, 10)}`
        : "v_server";

    if (typeof window !== "undefined") {
      sessionStorage.setItem("jungli_visitor_id", visitorId);
    }

    const channel = supabase.channel("jungli-live-presence", {
      config: { presence: { key: visitorId } },
    });

    const syncCount = () => {
      const state = channel.presenceState();
      const count = Object.keys(state).length;
      setLiveUsersCount(Math.max(1, count));
    };

    channel
      .on("presence", { event: "sync" }, syncCount)
      .on("presence", { event: "join" }, syncCount)
      .on("presence", { event: "leave" }, syncCount)
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({ online_at: new Date().toISOString() });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const enterAsCustomer = useCallback(() => {
    setRoleMode("customer");
    setShowEntryModal(false);
  }, []);

  const enterAsGuestAdmin = useCallback(() => {
    const fresh = createInitialDemoData();
    setDemoData(fresh);
    sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(fresh));
    setRoleMode("guest_admin");
    setShowEntryModal(false);
  }, []);

  const exitGuestAdmin = useCallback(() => {
    const fresh = createInitialDemoData();
    setDemoData(fresh);
    sessionStorage.removeItem(DEMO_STORAGE_KEY);
    setRoleMode("customer");
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialDemoData();
    setDemoData(fresh);
    sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(fresh));
  }, []);

  // --- Guest Admin CRUD Handlers ---
  const addDemoProduct = useCallback((product: Omit<DemoProduct, "id" | "created_at">) => {
    const newProd: DemoProduct = {
      ...product,
      id: `demo-prod-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    setDemoData((prev) => ({ ...prev, products: [newProd, ...prev.products] }));
  }, []);

  const updateDemoProduct = useCallback((id: string, updates: Partial<DemoProduct>) => {
    setDemoData((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  }, []);

  const deleteDemoProduct = useCallback((id: string) => {
    setDemoData((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
  }, []);

  const toggleDemoStock = useCallback((id: string) => {
    setDemoData((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id ? { ...p, is_available: !p.is_available } : p
      ),
    }));
  }, []);

  const updateDemoOrderStatus = useCallback((id: string, status: DemoOrder["status"]) => {
    setDemoData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === id ? { ...o, status } : o)),
    }));
  }, []);

  const verifyDemoOrder = useCallback((id: string) => {
    setDemoData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === id ? { ...o, is_verified: true, status: "verified_cod" } : o
      ),
    }));
  }, []);

  const archiveDemoOrder = useCallback((id: string) => {
    setDemoData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === id ? { ...o, is_archived: true } : o)),
    }));
  }, []);

  const deleteDemoOrder = useCallback((id: string) => {
    setDemoData((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => o.id !== id),
    }));
  }, []);

  const updateDemoHunterStatus = useCallback((id: string, status: DemoHunter["status"]) => {
    setDemoData((prev) => ({
      ...prev,
      hunters: prev.hunters.map((h) => (h.id === id ? { ...h, status } : h)),
    }));
  }, []);

  const payoutDemoHunter = useCallback((id: string, _utr: string) => {
    setDemoData((prev) => ({
      ...prev,
      hunters: prev.hunters.map((h) =>
        h.id === id
          ? {
              ...h,
              total_paid: (h.total_paid || 0) + (h.pending_commission || 0),
              pending_commission: 0,
            }
          : h
      ),
    }));
  }, []);

  const addDemoReview = useCallback((review: Omit<DemoReview, "id" | "created_at">) => {
    const newRev: DemoReview = {
      ...review,
      id: `rev-${Date.now()}`,
      is_verified: true,
      created_at: new Date().toISOString(),
    };
    setDemoData((prev) => ({ ...prev, reviews: [newRev, ...prev.reviews] }));
  }, []);

  const updateDemoReview = useCallback((id: string, updates: Partial<DemoReview>) => {
    setDemoData((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => (r.id === id ? { ...r, ...updates } : r)),
    }));
  }, []);

  const deleteDemoReview = useCallback((id: string) => {
    setDemoData((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((r) => r.id !== id),
    }));
  }, []);

  const isGuestAdmin = !isRealAdmin && roleMode === "guest_admin";
  const isAdminAccess = isRealAdmin || isGuestAdmin;

  return (
    <AdminDemoContext.Provider
      value={{
        roleMode,
        isRealAdmin,
        isGuestAdmin,
        isAdminAccess,
        showEntryModal,
        setShowEntryModal,
        enterAsCustomer,
        enterAsGuestAdmin,
        exitGuestAdmin,
        resetDemoData,
        liveUsersCount,
        demoData,
        addDemoProduct,
        updateDemoProduct,
        deleteDemoProduct,
        toggleDemoStock,
        updateDemoOrderStatus,
        verifyDemoOrder,
        archiveDemoOrder,
        deleteDemoOrder,
        updateDemoHunterStatus,
        payoutDemoHunter,
        addDemoReview,
        updateDemoReview,
        deleteDemoReview,
      }}
    >
      {children}
    </AdminDemoContext.Provider>
  );
}

export function useAdminDemo() {
  const ctx = useContext(AdminDemoContext);
  if (!ctx) {
    throw new Error("useAdminDemo must be used within AdminDemoProvider");
  }
  return ctx;
}
