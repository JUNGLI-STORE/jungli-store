"use client";

import React, { useState, useEffect } from "react";
import { Zap, Plus, X, Loader2, Flame, ListTodo, FileText } from "lucide-react";
import type { DemoProduct } from "@/data/demoAdminData";

interface AdminAddDropTabProps {
  editingProduct: DemoProduct | null;
  cloningProduct: DemoProduct | null;
  onSaveProduct: (
    payload: Omit<DemoProduct, "id" | "created_at">,
    editId?: string,
    imageFiles?: { file?: File; url: string }[],
    videoFiles?: { file?: File; url: string }[]
  ) => Promise<void>;
  onCancelEdit: () => void;
}

const DEFAULT_IMG =
  "https://auylvscctnygkmvkyktb.supabase.co/storage/v1/object/public/sneaker-assets/images/1767806115842-Gemini_Generated_Image_5q3x475q3x475q3x.png";

export default function AdminAddDropTab({
  editingProduct,
  cloningProduct,
  onSaveProduct,
  onCancelEdit,
}: AdminAddDropTabProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    model_group: "",
    luxury_price: "",
    jungli_price: "",
    tag: "NEW DROP",
    description: "",
    material_upper: "Master-Grade Tech Skin",
    material_lining: "Sweat-Wick Technical Mesh",
    material_sole: "High-Grip TPR Unit",
    quality_points: "",
    available_sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
  });

  const [imageItems, setImageItems] = useState<{ id: string; file?: File; url: string }[]>([]);
  const [videoFiles, setVideoFiles] = useState<{ id: string; file?: File; url: string }[]>([]);

  useEffect(() => {
    const src = editingProduct || cloningProduct;
    if (src) {
      setFormData({
        name: editingProduct ? src.name : `${src.name} (COPY)`,
        brand: src.brand || "",
        model_group: src.model_group || "",
        luxury_price: String(src.luxury_price || ""),
        jungli_price: String(src.jungli_price || ""),
        tag: src.tag || "NEW DROP",
        description: src.description || "",
        material_upper: src.materials_json?.upper || "Master-Grade Tech Skin",
        material_lining: src.materials_json?.footbed || "Sweat-Wick Technical Mesh",
        material_sole: src.materials_json?.sole || "High-Grip TPR Unit",
        quality_points: (src.bullet_points || []).join("\n"),
        available_sizes: src.available_sizes || ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"],
      });
      const imgs = src.images?.length ? src.images : [src.image_url];
      setImageItems(imgs.filter(Boolean).map((url) => ({ id: Math.random().toString(), url })));
      setVideoFiles(
        (src.video_urls || []).map((url) => ({ id: Math.random().toString(), url }))
      );
    } else {
      setFormData({
        name: "",
        brand: "",
        model_group: "",
        luxury_price: "",
        jungli_price: "",
        tag: "NEW DROP",
        description: "",
        material_upper: "Master-Grade Tech Skin",
        material_lining: "Sweat-Wick Technical Mesh",
        material_sole: "High-Grip TPR Unit",
        quality_points: "",
        available_sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
      });
      setImageItems([]);
      setVideoFiles([]);
    }
  }, [editingProduct, cloningProduct]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const finalImages =
        imageItems.length > 0 ? imageItems.map((i) => i.url) : [DEFAULT_IMG];

      const payload: Omit<DemoProduct, "id" | "created_at"> = {
        name: formData.name.toUpperCase(),
        brand: formData.brand.toUpperCase(),
        model_group: formData.model_group.toLowerCase().replace(/\s+/g, "-"),
        luxury_price: Number(formData.luxury_price),
        jungli_price: Number(formData.jungli_price),
        image_url: finalImages[0],
        images: finalImages,
        video_urls: videoFiles.map((v) => v.url),
        tag: formData.tag.toUpperCase(),
        description: formData.description,
        is_available: editingProduct ? editingProduct.is_available : true,
        available_sizes: formData.available_sizes,
        materials_json: {
          upper: formData.material_upper,
          footbed: formData.material_lining,
          sole: formData.material_sole,
        },
        bullet_points: formData.quality_points
          .split("\n")
          .filter((line) => line.trim() !== ""),
      };

      await onSaveProduct(payload, editingProduct?.id, imageItems, videoFiles);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border-4 border-black p-6 md:p-10 shadow-brutal-sm space-y-8"
    >
      <div className="flex justify-between items-center border-b-4 border-black pb-4">
        <h2 className="text-4xl font-[1000] uppercase italic tracking-tighter">
          {editingProduct ? "EDIT" : cloningProduct ? "CLONE" : "ADD"}{" "}
          <span className="text-jungli-orange">STASH</span>
        </h2>
        {(editingProduct || cloningProduct) && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="px-4 py-2 border-2 border-black font-black uppercase italic text-xs hover:bg-gray-100"
          >
            Cancel
          </button>
        )}
      </div>

      {/* IMAGES */}
      <div>
        <label className="block font-black uppercase italic mb-3 text-xs bg-black text-white inline-block px-2 py-1">
          1. Product Images (Optional in Guest Demo — auto-uses placeholder if empty)
        </label>
        <div className="flex gap-4 overflow-x-auto p-4 bg-gray-50 border-4 border-black border-dashed">
          {imageItems.map((item) => (
            <div
              key={item.id}
              className="relative w-28 h-28 bg-white border-4 border-black flex-shrink-0 group"
            >
              <img src={item.url} className="w-full h-full object-contain p-1" alt="" />
              <button
                type="button"
                onClick={() => setImageItems((prev) => prev.filter((i) => i.id !== item.id))}
                className="absolute -top-2 -right-2 bg-red-600 text-white p-1 border-2 border-black"
              >
                <X size={12} />
              </button>
            </div>
          ))}
          <label className="w-28 h-28 border-4 border-dashed border-gray-300 flex flex-col items-center justify-center hover:bg-yellow-50 hover:border-black cursor-pointer flex-shrink-0">
            <Plus size={24} className="text-gray-400" />
            <span className="font-black text-[9px] uppercase text-gray-400 mt-1">Add Photo</span>
            <input
              type="file"
              multiple
              className="hidden"
              accept="image/*"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                const items = files.map((f) => ({
                  id: Math.random().toString(),
                  file: f,
                  url: URL.createObjectURL(f),
                }));
                setImageItems((prev) => [...prev, ...items]);
              }}
            />
          </label>
        </div>
      </div>

      {/* CORE FIELDS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-yellow-400 border-4 border-black p-4">
            <label className="font-[1000] uppercase italic mb-2 text-xs flex items-center gap-2">
              <Flame size={16} fill="black" /> HYPE TAG
            </label>
            <select
              className="w-full p-3 border-4 border-black font-[1000] uppercase italic outline-none bg-white text-sm"
              value={formData.tag}
              onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
            >
              <option value="NEW DROP">NEW DROP</option>
              <option value="SELLING FAST">SELLING FAST</option>
              <option value="FINAL BATCH">FINAL BATCH</option>
              <option value="LIMITED EDITION">LIMITED EDITION</option>
              <option value="1:1 QUALITY">1:1 QUALITY</option>
              <option value="GRAIL">GRAIL</option>
              <option value="BEST SELLER">BEST SELLER</option>
            </select>
          </div>

          <div className="border-4 border-black p-4 space-y-3">
            <label className="font-[1000] uppercase italic text-xs flex items-center gap-2 text-jungli-orange">
              <Zap size={16} fill="currentColor" /> BUILD INTEL
            </label>
            <input
              placeholder="EXTERIOR UPPER"
              value={formData.material_upper}
              onChange={(e) => setFormData({ ...formData, material_upper: e.target.value })}
              className="w-full p-2.5 border-2 border-black font-black uppercase italic text-xs outline-none"
            />
            <input
              placeholder="INTERIOR LINING"
              value={formData.material_lining}
              onChange={(e) => setFormData({ ...formData, material_lining: e.target.value })}
              className="w-full p-2.5 border-2 border-black font-black uppercase italic text-xs outline-none"
            />
            <input
              placeholder="TRACTION UNIT"
              value={formData.material_sole}
              onChange={(e) => setFormData({ ...formData, material_sole: e.target.value })}
              className="w-full p-2.5 border-2 border-black font-black uppercase italic text-xs outline-none"
            />
          </div>
        </div>

        <div className="space-y-4">
          <input
            required
            value={formData.brand}
            placeholder="BRAND (e.g. NIKE)"
            className="w-full p-3.5 border-4 border-black font-[1000] uppercase italic text-sm"
            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
          />
          <input
            required
            value={formData.name}
            placeholder="MODEL COLORWAY"
            className="w-full p-3.5 border-4 border-black font-[1000] uppercase italic text-sm"
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <input
            value={formData.model_group}
            placeholder="MODEL GROUP ID (e.g. aj1-low-series)"
            className="w-full p-3.5 border-4 border-black font-[1000] uppercase italic text-sm bg-gray-50"
            onChange={(e) => setFormData({ ...formData, model_group: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <input
              required
              type="number"
              value={formData.luxury_price}
              placeholder="LUXURY PRICE (₹)"
              className="w-full p-3.5 border-4 border-black font-black text-sm"
              onChange={(e) => setFormData({ ...formData, luxury_price: e.target.value })}
            />
            <input
              required
              type="number"
              value={formData.jungli_price}
              placeholder="JUNGLI PRICE (₹)"
              className="w-full p-3.5 border-4 border-black font-black text-sm text-jungli-orange"
              onChange={(e) => setFormData({ ...formData, jungli_price: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* STORY & CHECKLIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="font-[1000] uppercase italic text-xs flex items-center gap-2">
            <ListTodo size={16} /> Quality Checklist (One per line)
          </label>
          <textarea
            rows={4}
            value={formData.quality_points}
            placeholder="1:1 Precise Silhouette&#10;Reinforced Stitching"
            className="w-full p-3 border-4 border-black font-black uppercase italic text-xs bg-black text-white"
            onChange={(e) => setFormData({ ...formData, quality_points: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <label className="font-[1000] uppercase italic text-xs flex items-center gap-2">
            <FileText size={16} /> Description
          </label>
          <textarea
            rows={4}
            value={formData.description}
            placeholder="WHAT'S THE VIBE OF THIS DROP?"
            className="w-full p-3 border-4 border-black font-bold uppercase italic text-xs"
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>
      </div>

      <button
        disabled={loading}
        className="w-full bg-black text-white py-5 border-4 border-black font-[1000] text-2xl uppercase italic shadow-brutal-sm hover:bg-jungli-orange transition-all flex items-center justify-center gap-3 disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="animate-spin" size={28} />
        ) : (
          <>
            {editingProduct ? "UPDATE STASH" : "LAUNCH STASH"} <Zap size={26} fill="white" />
          </>
        )}
      </button>
    </form>
  );
}
