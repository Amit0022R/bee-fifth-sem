"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function CommentSection({ postId }) {
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchComments();
    // eslint-disable-next-line
  }, [postId]);

  async function fetchComments() {
    const { data, error } = await supabase
      .from("comments")
      .select("*, user:users(email)")
      .eq("post_id", postId)
      .order("created_at", { ascending: false });
    if (!error) setComments(data || []);
  }

  async function handleAddComment(e) {
    e.preventDefault();
    if (!comment.trim()) return;
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      alert("You must be logged in to comment.");
      setLoading(false);
      return;
    }
    const { error } = await supabase.from("comments").insert({ post_id: postId, content: comment, user_id: user.id });
    setLoading(false);
    if (!error) {
      setComment("");
      fetchComments();
    }
  }

  return (
    <div className="mt-4">
      <h4 className="font-bold mb-3 text-sm bg-gradient-to-r from-[#667eea] to-[#06d6a0] bg-clip-text text-transparent">Comments</h4>
      <form onSubmit={handleAddComment} className="flex gap-2 mb-4">
        <input
          type="text"
          value={comment}
          onChange={e => setComment(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-gradient-to-r from-[#1A1C1F] to-[#1f1f2e] border border-[#2A2D35] text-sm focus:outline-none focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/20 transition-all"
          placeholder="Add a comment..."
          style={{ color: '#E5E5E5' }}
        />
        <button
          type="submit"
          disabled={loading}
          className="btn-primary px-4 py-2 rounded-lg text-white text-xs font-semibold disabled:opacity-50"
        >
          Post
        </button>
      </form>
      <div className="space-y-2 max-h-32 overflow-y-auto">
        {comments.map(c => (
          <div key={c.id} className="bg-gradient-to-r from-[#181A1E] to-[#1a1a24] rounded-lg px-3 py-2 text-sm border border-[#2A2D35] hover:border-[#667eea]/50 transition-all" style={{ color: '#9CA3AF' }}>
            <span className="font-semibold bg-gradient-to-r from-[#667eea] to-[#06d6a0] bg-clip-text text-transparent">{c.user?.email || "User"}:</span> <span>{c.content}</span>
          </div>
        ))}
        {comments.length === 0 && (
          <div className="text-xs text-center py-2" style={{ color: '#666' }}>No comments yet. Be the first! 💬</div>
        )}
      </div>
    </div>
  );
}
