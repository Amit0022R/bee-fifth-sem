"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import DeletePostButton from "@/components/DeletePostButton";
import LikeButton from "@/components/LikeButton";
import CommentSection from "@/components/CommentSection";

export default function BlogPostsList({ posts }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSeedPosts() {
    setLoading(true);
    try {
      const response = await fetch("/api/seed");
      const data = await response.json();
      
      if (data.error) {
        alert(data.error);
      } else {
        // Refresh the page to show new posts
        router.refresh();
        window.location.reload();
      }
    } catch (error) {
      alert("Failed to add sample posts: " + error.message);
    } finally {
      setLoading(false);
    }
  }
  // Only show "Add Sample Posts" button if no posts exist
  const hasPosts = posts && Array.isArray(posts) && posts.length > 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {hasPosts ? (
        posts.map(p => (
          <div
            key={p.id}
            className="card p-0 overflow-hidden hover:border-[#4AD7FF]/30 hover:shadow-lg transition-all"
          >
            <a
              href={`/blog/${p.id}`}
              className="block group"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              {p.image_url && (
                <div className="w-full h-48 overflow-hidden bg-gradient-to-br from-purple-900/20 to-blue-900/20 relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10"></div>
                  <img
                    src={p.image_url}
                    alt={p.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e) => {
                      console.error("Image failed to load:", p.image_url);
                      e.target.style.display = 'none';
                    }}
                    onLoad={() => {
                      console.log("Image loaded successfully:", p.image_url);
                    }}
                  />
                </div>
              )}
              <div className="p-6">
                <h2 className="text-xl font-bold mb-3 line-clamp-2 group-hover:text-[#4AD7FF] transition-colors duration-300" style={{ color: '#E5E5E5' }}>
                  {p.title}
                </h2>
                <p className="text-sm line-clamp-3 mb-4 leading-relaxed" style={{ color: '#9CA3AF' }}>
                  {p.content?.slice(0, 120)}...
                </p>
                <div className="inline-flex items-center gap-2 text-sm font-semibold group-hover:gap-3 transition-all duration-300" style={{ color: '#06d6a0' }}>
                  <span>Read more</span>
                  <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </div>
              </div>
            </a>
            <div className="px-6 pb-6">
              <div className="flex flex-wrap gap-2 mb-3">
                <a
                  href={`/blog/${p.id}/edit`}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-blue-500/50"
                >
                  ✏️ Edit
                </a>
                <DeletePostButton postId={p.id} />
              </div>
              <LikeButton postId={p.id} initialLikes={p.likes || 0} />
              <CommentSection postId={p.id} />
            </div>
          </div>
        ))
      ) : (
        <div className="col-span-full">
          <div className="card p-12 text-center">
            <div className="text-4xl mb-4">📝</div>
            <h3 className="text-xl font-semibold mb-2" style={{ color: '#E5E5E5' }}>No posts yet</h3>
            <p className="text-sm mb-6" style={{ color: '#9CA3AF' }}>Get started by creating your first blog post</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href="/blog/create"
                className="btn-primary inline-block text-black px-4 py-2 rounded-md text-sm font-semibold"
              >
                Create Post
              </a>
              {!hasPosts && (
                <button
                  onClick={handleSeedPosts}
                  disabled={loading}
                  className="px-4 py-2 rounded-md text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ 
                    backgroundColor: '#1A1C1F',
                    border: '1px solid #2A2D35',
                    color: '#E5E5E5'
                  }}
                >
                  {loading ? "Adding..." : "Add Sample Posts"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
