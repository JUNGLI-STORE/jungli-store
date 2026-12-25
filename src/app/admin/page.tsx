"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Package,
  ShoppingCart,
  PlusSquare,
  Users,
  MessageSquareHeart,
  LogOut,
  ShieldCheck,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useAdminDemo } from "@/context/AdminDemoContext";
import type { DemoHunter, DemoOrder, DemoProduct, DemoReview } from "@/data/demoAdminData";
import AdminAnalyticsTab from "@/components/admin/AdminAnalyticsTab";
import AdminOrdersTab from "@/components/admin/AdminOrdersTab";
import AdminInventoryTab from "@/components/admin/AdminInventoryTab";
import AdminAddDropTab from "@/components/admin/AdminAddDropTab";
import AdminHuntersTab from "@/components/admin/AdminHuntersTab";
import AdminReviewsTab from "@/components/admin/AdminReviewsTab";

type AdminTab = "analytics" | "orders" | "inventory" | "add" | "hunters" | "reviews";

const TABS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
  { id: "analytics", label: "Analytics", icon: <BarChart3 size={16} /> },
  { id: "orders", label: "Orders", icon: <ShoppingCart size={16} /> },
  { id: "inventory", label: "Inventory", icon: <Package size={16} /> },
  { id: "add", label: "Add Drop", icon: <PlusSquare size={16} /> },
  { id: "hunters", label: "Hunters", icon: <Users size={16} /> },
  { id: "reviews", label: "Reviews", icon: <MessageSquareHeart size={16} /> },
];

export default function UnifiedAdminDashboard() {
  const router = useRouter();
  const {
    isRealAdmin,
    isGuestAdmin,
    isAdminAccess,
    enterAsGuestAdmin,
    exitGuestAdmin,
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
  } = useAdminDemo();

  const [activeTab, setActiveTab] = useState<AdminTab>("analytics");
  const [loading, setLoading] = useState(false);

  // Real Admin live state from Supabase
  const [realProducts, setRealProducts] = useState<DemoProduct[]>([]);
  const [realOrders, setRealOrders] = useState<DemoOrder[]>([]);
  const [realHunters, setRealHunters] = useState<DemoHunter[]>([]);
  const [realReviews, setRealReviews] = useState<DemoReview[]>([]);

  // Shared Add/Edit/Clone state
  const [editingProduct, setEditingProduct] = useState<DemoProduct | null>(null);
  const [cloningProduct, setCloningProduct] = useState<DemoProduct | null>(null);

  const fetchRealAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, oRes, hRes, rRes] = await Promise.all([
        supabase.from("products").select("*").order("created_at", { ascending: false }),
        supabase.from("orders").select("*").order("created_at", { ascending: false }),
        supabase.from("hunters").select("*").order("created_at", { ascending: false }),
        supabase.from("site_reviews").select("*").order("created_at", { ascending: false }),
      ]);
      if (pRes.data) setRealProducts(pRes.data as DemoProduct[]);
      if (oRes.data) setRealOrders(oRes.data as DemoOrder[]);
      if (hRes.data) setRealHunters(hRes.data as DemoHunter[]);
      if (rRes.data) setRealReviews(rRes.data as DemoReview[]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load + Realtime subscriptions when Real Admin is active
  useEffect(() => {
    if (!isRealAdmin) return;
    fetchRealAdminData();

    const channel = supabase
      .channel("admin-live-sync")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => {
        fetchRealAdminData();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () => {
        fetchRealAdminData();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "hunters" }, () => {
        fetchRealAdminData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isRealAdmin, fetchRealAdminData]);

  // If neither Real Admin nor Guest Admin, show clean access gate
  if (!isAdminAccess) {
    return (
      <main className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
        <div className="bg-white border-8 border-black p-8 md:p-12 max-w-md w-full shadow-[14px_14px_0px_#FF5F1F] text-center space-y-6">
          <div className="w-16 h-16 bg-yellow-400 border-4 border-black flex items-center justify-center mx-auto">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-4xl font-[1000] uppercase italic tracking-tighter leading-none">
            ADMIN <span className="text-jungli-orange">COMMAND</span>
          </h1>
          <p className="font-bold text-xs uppercase italic text-gray-500 leading-relaxed">
            Want to explore all orders, inventory CRUD, and real-time business analytics as a recruiter or reviewer?
          </p>
          <div className="space-y-3">
            <button
              onClick={() => {
                enterAsGuestAdmin();
                router.push("/");
              }}
              className="w-full bg-black text-white py-4 border-4 border-black font-[1000] uppercase italic text-sm shadow-brutal-sm hover:bg-jungli-orange transition-all"
            >
              Enter as Guest Admin (Demo)
            </button>
            <Link
              href="/"
              className="block w-full bg-white text-black py-3 border-4 border-black font-black uppercase italic text-xs hover:bg-gray-100 transition-all"
            >
              Back to Storefront
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const products = isRealAdmin ? realProducts : demoData.products;
  const orders = isRealAdmin ? realOrders : demoData.orders;
  const hunters = isRealAdmin ? realHunters : demoData.hunters;
  const reviews = isRealAdmin ? realReviews : demoData.reviews;

  // --- UNIFIED ACTION HANDLERS (Route to Demo Sandbox OR Live Supabase) ---
  const handleToggleStock = async (id: string, currentStatus: boolean) => {
    if (!isRealAdmin) {
      toggleDemoStock(id);
      return;
    }
    const newStatus = !currentStatus;
    const { error } = await supabase
      .from("products")
      .update({ is_available: newStatus })
      .eq("id", id);
    if (!error) fetchRealAdminData();
  };

  const handleDeleteProduct = async (id: string) => {
    if (!isRealAdmin) {
      deleteDemoProduct(id);
      return;
    }
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (!error) fetchRealAdminData();
  };

  const handleSaveProduct = async (
    payload: Omit<DemoProduct, "id" | "created_at">,
    editId?: string,
    imageFiles?: { file?: File; url: string }[],
    videoFiles?: { file?: File; url: string }[]
  ) => {
    if (!isRealAdmin) {
      if (editId) {
        updateDemoProduct(editId, payload);
      } else {
        addDemoProduct(payload);
      }
      setEditingProduct(null);
      setCloningProduct(null);
      setActiveTab("inventory");
      return;
    }

    // Real Admin: upload new files to Supabase storage if provided
    const finalImageUrls: string[] = [];
    for (const item of imageFiles || []) {
      if (item.file) {
        const path = `images/${Date.now()}-${item.file.name}`;
        await supabase.storage.from("sneaker-assets").upload(path, item.file);
        const { data } = supabase.storage.from("sneaker-assets").getPublicUrl(path);
        finalImageUrls.push(data.publicUrl);
      } else {
        finalImageUrls.push(item.url);
      }
    }

    const finalVideoUrls: string[] = [];
    for (const item of videoFiles || []) {
      if (item.file) {
        const path = `videos/${Date.now()}-${item.file.name}`;
        await supabase.storage.from("sneaker-assets").upload(path, item.file);
        const { data } = supabase.storage.from("sneaker-assets").getPublicUrl(path);
        finalVideoUrls.push(data.publicUrl);
      } else {
        finalVideoUrls.push(item.url);
      }
    }

    const dbPayload = {
      ...payload,
      image_url: finalImageUrls[0] || payload.image_url,
      images: finalImageUrls.length > 0 ? finalImageUrls : payload.images,
      video_urls: finalVideoUrls,
    };

    if (editId) {
      await supabase.from("products").update(dbPayload).eq("id", editId);
    } else {
      await supabase.from("products").insert([dbPayload]);
    }
    setEditingProduct(null);
    setCloningProduct(null);
    await fetchRealAdminData();
    setActiveTab("inventory");
  };

  const handleUpdateOrderStatus = async (id: string, status: DemoOrder["status"]) => {
    if (!isRealAdmin) {
      updateDemoOrderStatus(id, status);
      return;
    }
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (!error) fetchRealAdminData();
  };

  const handleVerifyOrder = async (id: string) => {
    if (!isRealAdmin) {
      verifyDemoOrder(id);
      return;
    }
    const { error } = await supabase
      .from("orders")
      .update({ is_verified: true, status: "verified_cod" })
      .eq("id", id);
    if (!error) fetchRealAdminData();
  };

  const handleArchiveOrder = async (id: string) => {
    if (!isRealAdmin) {
      archiveDemoOrder(id);
      return;
    }
    const { error } = await supabase.from("orders").update({ is_archived: true }).eq("id", id);
    if (!error) fetchRealAdminData();
  };

  const handleDeleteOrder = async (id: string) => {
    if (!isRealAdmin) {
      deleteDemoOrder(id);
      return;
    }
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (!error) fetchRealAdminData();
  };

  const handleUpdateHunterStatus = async (id: string, status: DemoHunter["status"]) => {
    if (!isRealAdmin) {
      updateDemoHunterStatus(id, status);
      return;
    }
    const { error } = await supabase.from("hunters").update({ status }).eq("id", id);
    if (!error) fetchRealAdminData();
  };

  const handlePayoutHunter = async (hunter: DemoHunter, utr: string) => {
    if (!isRealAdmin) {
      payoutDemoHunter(hunter.id, utr);
      return;
    }
    await supabase.from("hunter_payouts").insert([
      { hunter_id: hunter.id, amount: hunter.pending_commission, utr_number: utr },
    ]);
    await supabase
      .from("hunters")
      .update({
        pending_commission: 0,
        total_paid: (hunter.total_paid || 0) + hunter.pending_commission,
      })
      .eq("id", hunter.id);
    fetchRealAdminData();
  };

  const handleCreateReview = async (
    payload: Omit<DemoReview, "id" | "created_at">,
    imageFile?: File | null
  ) => {
    if (!isRealAdmin) {
      const url = imageFile ? URL.createObjectURL(imageFile) : "";
      addDemoReview({ ...payload, image_url: url });
      return;
    }
    let imageUrl = "";
    if (imageFile) {
      const path = `reviews/${Date.now()}-${imageFile.name}`;
      await supabase.storage.from("sneaker-assets").upload(path, imageFile);
      const { data } = supabase.storage.from("sneaker-assets").getPublicUrl(path);
      imageUrl = data.publicUrl;
    }
    await supabase.from("site_reviews").insert([{ ...payload, image_url: imageUrl }]);
    fetchRealAdminData();
  };

  const handleUpdateReview = async (
    id: string,
    payload: Partial<DemoReview>,
    imageFile?: File | null
  ) => {
    if (!isRealAdmin) {
      const url = imageFile ? URL.createObjectURL(imageFile) : undefined;
      updateDemoReview(id, url ? { ...payload, image_url: url } : payload);
      return;
    }
    const updates: Partial<DemoReview> = { ...payload };
    if (imageFile) {
      const path = `reviews/${Date.now()}-${imageFile.name}`;
      await supabase.storage.from("sneaker-assets").upload(path, imageFile);
      const { data } = supabase.storage.from("sneaker-assets").getPublicUrl(path);
      updates.image_url = data.publicUrl;
    }
    await supabase.from("site_reviews").update(updates).eq("id", id);
    fetchRealAdminData();
  };

  const handleDeleteReview = async (id: string) => {
    if (!isRealAdmin) {
      deleteDemoReview(id);
      return;
    }
    await supabase.from("site_reviews").delete().eq("id", id);
    fetchRealAdminData();
  };

  return (
    <main className="min-h-screen bg-gray-100 p-4 md:p-10 pb-32">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* TOP HEADER & SANDBOX BANNER */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-black uppercase italic text-xs text-gray-500 hover:text-jungli-orange mb-3"
            >
              <ArrowLeft size={14} /> Back to Storefront
            </Link>
            <h1 className="text-5xl md:text-7xl font-[1000] uppercase italic tracking-tighter leading-none text-black">
              ADMIN <span className="text-jungli-orange">COMMAND</span>
            </h1>
          </div>

          {isGuestAdmin ? (
            <div className="flex flex-wrap items-center gap-3 bg-yellow-400 border-4 border-black p-3 shadow-brutal-sm">
              <div className="px-2">
                <p className="font-[1000] uppercase italic text-xs text-black leading-none">
                  GUEST ADMIN SANDBOX
                </p>
                <p className="text-[10px] font-bold uppercase text-black/70">
                  Temporary session · Auto-resets on logout
                </p>
              </div>
              <button
                onClick={() => {
                  exitGuestAdmin();
                  router.push("/");
                }}
                className="bg-black text-white px-4 py-2 border-2 border-black font-black uppercase italic text-[10px] hover:bg-red-600 flex items-center gap-1.5"
              >
                <LogOut size={12} /> Exit Guest
              </button>
            </div>
          ) : (
            <div className="bg-jungli-green text-white px-4 py-2 border-4 border-black font-black uppercase italic text-xs shadow-brutal-sm flex items-center gap-2">
              <ShieldCheck size={16} className="text-yellow-400" /> LIVE PRODUCTION ADMIN
            </div>
          )}
        </div>

        {/* UNIFIED TAB BAR */}
        <div className="flex flex-wrap bg-white border-4 border-black shadow-brutal-sm">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                if (tab.id !== "add") {
                  setEditingProduct(null);
                  setCloningProduct(null);
                }
                setActiveTab(tab.id);
              }}
              className={`flex items-center gap-2 px-4 py-3.5 font-[1000] uppercase italic text-xs md:text-sm border-r-4 border-b-2 lg:border-b-0 border-black last:border-r-0 transition-all flex-shrink-0 ${
                activeTab === tab.id
                  ? "bg-jungli-orange text-white"
                  : "bg-white text-black hover:bg-yellow-100"
              }`}
            >
              {tab.icon}
              {tab.label}
              {tab.id === "orders" && (
                <span className="bg-black text-white px-1.5 py-0.5 text-[10px] rounded-full">
                  {orders.filter((o) => !o.is_archived).length}
                </span>
              )}
              {tab.id === "inventory" && (
                <span className="bg-black text-white px-1.5 py-0.5 text-[10px] rounded-full">
                  {products.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ACTIVE TAB CONTENT */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center bg-white border-4 border-black">
            <Loader2 className="animate-spin text-jungli-orange mb-3" size={40} />
            <p className="font-[1000] uppercase italic text-sm text-gray-400">
              Syncing Command Center...
            </p>
          </div>
        ) : (
          <div>
            {activeTab === "analytics" && (
              <AdminAnalyticsTab
                products={products}
                orders={orders}
                hunters={hunters}
                liveUsersCount={liveUsersCount}
                isGuestAdmin={isGuestAdmin}
              />
            )}

            {activeTab === "orders" && (
              <AdminOrdersTab
                orders={orders}
                onUpdateStatus={handleUpdateOrderStatus}
                onVerifyOrder={handleVerifyOrder}
                onArchiveOrder={handleArchiveOrder}
                onDeleteOrder={handleDeleteOrder}
              />
            )}

            {activeTab === "inventory" && (
              <AdminInventoryTab
                products={products}
                orders={orders}
                onToggleStock={handleToggleStock}
                onDeleteProduct={handleDeleteProduct}
                onNewDrop={() => {
                  setEditingProduct(null);
                  setCloningProduct(null);
                  setActiveTab("add");
                }}
                onEditDrop={(prod) => {
                  setCloningProduct(null);
                  setEditingProduct(prod);
                  setActiveTab("add");
                }}
                onCloneDrop={(prod) => {
                  setEditingProduct(null);
                  setCloningProduct(prod);
                  setActiveTab("add");
                }}
              />
            )}

            {activeTab === "add" && (
              <AdminAddDropTab
                editingProduct={editingProduct}
                cloningProduct={cloningProduct}
                onSaveProduct={handleSaveProduct}
                onCancelEdit={() => {
                  setEditingProduct(null);
                  setCloningProduct(null);
                  setActiveTab("inventory");
                }}
              />
            )}

            {activeTab === "hunters" && (
              <AdminHuntersTab
                hunters={hunters}
                onUpdateStatus={handleUpdateHunterStatus}
                onPayout={handlePayoutHunter}
              />
            )}

            {activeTab === "reviews" && (
              <AdminReviewsTab
                reviews={reviews}
                onCreateReview={handleCreateReview}
                onUpdateReview={handleUpdateReview}
                onDeleteReview={handleDeleteReview}
              />
            )}
          </div>
        )}
      </div>
    </main>
  );
}
