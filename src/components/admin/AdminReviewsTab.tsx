"use client";

import React, { useState } from "react";
import { Trash2, Plus, Star, Edit2, Loader2 } from "lucide-react";
import type { DemoReview } from "@/data/demoAdminData";

interface AdminReviewsTabProps {
  reviews: DemoReview[];
  onCreateReview: (
    payload: Omit<DemoReview, "id" | "created_at">,
    imageFile?: File | null
  ) => Promise<void>;
  onUpdateReview: (
    id: string,
    payload: Partial<DemoReview>,
    imageFile?: File | null
  ) => Promise<void>;
  onDeleteReview: (id: string) => Promise<void> | void;
}

export default function AdminReviewsTab({
  reviews,
  onCreateReview,
  onUpdateReview,
  onDeleteReview,
}: AdminReviewsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    comment: "",
    rating: 5,
    product_name: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleEdit = (review: DemoReview) => {
    setEditingId(review.id);
    setFormData({
      name: review.customer_name,
      comment: review.comment || "",
      rating: review.rating || 5,
      product_name: review.product_name || "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({ name: "", comment: "", rating: 5, product_name: "" });
    setImageFile(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        customer_name: formData.name.trim() || "ANONYMOUS HUNTER",
        comment: formData.comment.trim(),
        rating: formData.rating,
        product_name: formData.product_name.trim(),
      };
      if (editingId) {
        await onUpdateReview(editingId, payload, imageFile);
      } else {
        await onCreateReview(payload, imageFile);
      }
      cancelEdit();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* FORM */}
      <div className="lg:col-span-1">
        <form
          onSubmit={handleSubmit}
          className={`border-4 border-black p-6 shadow-brutal-sm space-y-4 ${
            editingId ? "bg-yellow-100" : "bg-white"
          }`}
        >
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-[1000] uppercase italic">
              {editingId ? "EDIT REVIEW" : "ADD NEW REVIEW"}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="text-xs font-black uppercase underline text-red-600"
              >
                Cancel
              </button>
            )}
          </div>

          <div>
            <label className="text-[10px] font-black uppercase text-gray-400">
              Customer Name
            </label>
            <input
              placeholder="ANONYMOUS HUNTER"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full p-2.5 border-2 border-black font-bold uppercase italic text-xs outline-none bg-white"
            />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase text-gray-400">
              Product Name
            </label>
            <input
              placeholder="E.G. TRAVIS REVERSE MOCHA"
              value={formData.product_name}
              onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
              className="w-full p-2.5 border-2 border-black font-bold uppercase italic text-xs outline-none bg-white"
            />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase text-gray-400">Feedback</label>
            <textarea
              required
              rows={3}
              placeholder="WRITE FEEDBACK..."
              value={formData.comment}
              onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
              className="w-full p-2.5 border-2 border-black font-bold text-xs outline-none bg-white"
            />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase text-gray-400">
              Rating (1-5)
            </label>
            <select
              value={formData.rating}
              onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
              className="w-full p-2.5 border-2 border-black font-black text-xs bg-white"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} Stars
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-black uppercase text-gray-400 block mb-1">
              Photo (Optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="text-xs font-bold"
            />
          </div>

          <button
            disabled={saving}
            className="w-full bg-black text-white py-3 border-2 border-black font-[1000] uppercase italic text-xs hover:bg-jungli-orange transition-all flex items-center justify-center gap-2"
          >
            {saving ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <>
                <Plus size={16} /> {editingId ? "Update Review" : "Publish Review"}
              </>
            )}
          </button>
        </form>
      </div>

      {/* LIST */}
      <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
        {reviews.map((review) => (
          <div
            key={review.id}
            className="bg-white border-4 border-black p-4 shadow-brutal-sm flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex justify-between items-start gap-2 mb-2">
                <span className="bg-black text-white text-[10px] font-black uppercase px-2 py-0.5">
                  {review.product_name || "JUNGLI DROP"}
                </span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => handleEdit(review)}
                    className="p-1.5 border-2 border-black hover:bg-yellow-300"
                  >
                    <Edit2 size={13} />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("Delete this review?")) onDeleteReview(review.id);
                    }}
                    className="p-1.5 border-2 border-black hover:bg-red-600 hover:text-white"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="flex text-yellow-400 mb-2">
                {[...Array(review.rating || 5)].map((_, i) => (
                  <Star key={i} size={14} fill="currentColor" />
                ))}
              </div>
              <p className="text-xs font-bold italic text-gray-700">
                &ldquo;{review.comment}&rdquo;
              </p>
            </div>

            <p className="font-[1000] uppercase italic text-xs border-t-2 border-dashed border-gray-200 pt-2">
              — {review.customer_name}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
