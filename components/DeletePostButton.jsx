"use client";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function DeletePostButton({ postId, onDeleted = null }) {
  const router = useRouter();

  async function handleDelete(e) {
    e.preventDefault();
    if (!confirm("Are you sure you want to delete this post?")) return;
    const { error } = await supabase.from("posts").delete().eq("id", postId);
    if (error) {
      alert("Failed to delete post: " + error.message);
    } else {
      if (onDeleted) onDeleted();
      else router.refresh();
    }
  }

  return (
    <button
      onClick={handleDelete}
      className="px-4 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-red-500/50"
    >
      🗑️ Delete
    </button>
  );
}
