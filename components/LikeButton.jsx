"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function LikeButton({ postId, initialLikes = 0 }) {
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkLiked();
    fetchLikeCount();
    // eslint-disable-next-line
  }, [postId]);

  async function fetchLikeCount() {
    const { data, error } = await supabase
      .from("posts")
      .select("likes")
      .eq("id", postId)
      .single();
    
    if (!error && data) {
      setLikes(data.likes || 0);
    }
  }

  async function checkLiked() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    
    const { data, error } = await supabase
      .from("post_likes")
      .select("id")
      .eq("post_id", postId)
      .eq("user_id", user.id)
      .maybeSingle();
    
    if (error) {
      console.error("Error checking like status:", error);
      return;
    }
    
    setLiked(!!data);
  }

  async function handleLike() {
    setLoading(true);
    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser();
    
    if (authError || !user) {
      alert("You must be logged in to like posts.");
      setLoading(false);
      return;
    }
    
    try {
      if (!liked) {
        const { error } = await supabase
          .from("post_likes")
          .insert({ post_id: postId, user_id: user.id });
        
        if (error) {
          console.error("Error liking post:", error);
          alert("Failed to like post: " + error.message);
        } else {
          setLiked(true);
          // Fetch updated like count from database
          await fetchLikeCount();
        }
      } else {
        const { error } = await supabase
          .from("post_likes")
          .delete()
          .eq("post_id", postId)
          .eq("user_id", user.id);
        
        if (error) {
          console.error("Error unliking post:", error);
          alert("Failed to unlike post: " + error.message);
        } else {
          setLiked(false);
          // Fetch updated like count from database
          await fetchLikeCount();
        }
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      alert("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleLike}
      disabled={loading}
      className={`mt-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg ${
        liked 
          ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-blue-500/50" 
          : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white hover:shadow-blue-500/50"
      } disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
    >
      {liked ? "💙 Liked" : "👍 Like"} {likes}
    </button>
  );
}

