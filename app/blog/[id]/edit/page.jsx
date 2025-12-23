"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function EditBlog({ params }) {
  const router = useRouter();
  const [postId, setPostId] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [existingImageUrl, setExistingImageUrl] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getParams() {
      const resolvedParams = await params;
      setPostId(resolvedParams.id);
      fetchPost(resolvedParams.id);
    }
    getParams();
  }, [params]);

  async function fetchPost(id) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      const { data: post, error: fetchError } = await supabase
        .from("posts")
        .select("*")
        .eq("id", id)
        .eq("user_id", user.id)
        .single();

      if (fetchError || !post) {
        setError("Post not found or you don't have permission to edit it");
        setFetching(false);
        return;
      }

      setTitle(post.title || "");
      setContent(post.content || "");
      setExistingImageUrl(post.image_url);
      setFetching(false);
    } catch (err) {
      setError("Failed to load post: " + err.message);
      setFetching(false);
    }
  }

  async function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError("Please select a valid image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size should be less than 5MB");
      return;
    }

    setImage(file);
    setError("");

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function uploadImage(userId) {
    if (!image) return null;

    setUploadingImage(true);
    try {
      const fileExt = image.name.split('.').pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;

      const { error: uploadError, data } = await supabase.storage
        .from('blog-images')
        .upload(fileName, image, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('blog-images')
        .getPublicUrl(data.path);

      setUploadingImage(false);
      return publicUrl;
    } catch (err) {
      setUploadingImage(false);
      throw err;
    }
  }

  async function updatePost() {
    if (!title.trim() || !content.trim()) {
      setError("Please fill in both title and content");
      return;
    }

    if (!postId) return;

    setLoading(true);
    setError("");

    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("You must be logged in to edit a post");
        setLoading(false);
        return;
      }

      // Upload new image if selected
      let imageUrl = existingImageUrl;
      if (image) {
        try {
          imageUrl = await uploadImage(user.id);
        } catch (uploadErr) {
          setError("Failed to upload image: " + uploadErr.message);
          setLoading(false);
          return;
        }
      }

      const { error: updateError } = await supabase
        .from("posts")
        .update({
          title: title.trim(),
          content: content.trim(),
          image_url: imageUrl
        })
        .eq("id", postId)
        .eq("user_id", user.id);

      if (updateError) {
        setError("Failed to update post: " + updateError.message);
        setLoading(false);
        return;
      }

      router.push(`/blog/${postId}`);
    } catch (err) {
      setError("An unexpected error occurred");
      setLoading(false);
    }
  }

  if (fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0F1115' }}>
        <div className="card p-8">
          <p style={{ color: '#E5E5E5' }}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: '#0F1115' }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="card p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold mb-1" style={{ color: '#E5E5E5' }}>
              Edit Post
            </h1>
            <p className="text-sm" style={{ color: '#9CA3AF' }}>Update your blog post</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="px-4 py-3 rounded-md mb-6" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#EF4444' }}>
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {/* Form */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#E5E5E5' }}>
                Title
              </label>
              <input
                type="text"
                className="w-full px-3 py-2.5 text-sm rounded-md focus:outline-none focus:ring-2 focus:border-transparent transition-all"
                style={{ 
                  backgroundColor: '#1A1C1F',
                  border: '1px solid #2A2D35',
                  color: '#E5E5E5',
                  '--tw-ring-color': '#4AD7FF'
                }}
                placeholder="Enter post title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={loading}
                suppressHydrationWarning
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#E5E5E5' }}>
                Image (Optional)
              </label>
              {existingImageUrl && !imagePreview && (
                <div className="mb-3">
                  <p className="text-xs mb-2" style={{ color: '#9CA3AF' }}>Current image:</p>
                  <img 
                    src={existingImageUrl} 
                    alt="Current" 
                    className="rounded-md max-h-64 w-auto object-cover"
                    style={{ border: '1px solid #2A2D35' }}
                  />
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                disabled={loading || uploadingImage}
                className="w-full px-3 py-2.5 text-sm rounded-md focus:outline-none focus:ring-2 focus:border-transparent transition-all"
                style={{ 
                  backgroundColor: '#1A1C1F',
                  border: '1px solid #2A2D35',
                  color: '#E5E5E5',
                  '--tw-ring-color': '#4AD7FF'
                }}
                suppressHydrationWarning
              />
              {imagePreview && (
                <div className="mt-3">
                  <p className="text-xs mb-2" style={{ color: '#9CA3AF' }}>New image preview:</p>
                  <img 
                    src={imagePreview} 
                    alt="Preview" 
                    className="rounded-md max-h-64 w-auto object-cover"
                    style={{ border: '1px solid #2A2D35' }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImage(null);
                      setImagePreview(null);
                    }}
                    className="mt-2 text-xs"
                    style={{ color: '#EF4444' }}
                  >
                    Remove new image
                  </button>
                </div>
              )}
              <p className="mt-1.5 text-xs" style={{ color: '#9CA3AF' }}>Max size: 5MB. Supported formats: JPG, PNG, GIF, WebP</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#E5E5E5' }}>
                Content
              </label>
              <textarea
                className="w-full px-3 py-2.5 text-sm rounded-md focus:outline-none focus:ring-2 focus:border-transparent resize-none transition-all"
                style={{ 
                  backgroundColor: '#1A1C1F',
                  border: '1px solid #2A2D35',
                  color: '#E5E5E5',
                  '--tw-ring-color': '#4AD7FF'
                }}
                rows={16}
                placeholder="Write your blog post content here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                disabled={loading}
                suppressHydrationWarning
              />
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                onClick={updatePost}
                disabled={loading || uploadingImage}
                className="btn-primary flex-1 text-black px-4 py-2.5 rounded-md text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0F1115] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#4AD7FF] disabled:hover:transform-none"
                style={{ 
                  '--tw-ring-color': '#4AD7FF'
                }}
              >
                {uploadingImage ? "Uploading image..." : loading ? "Updating..." : "Update Post"}
              </button>
              <a
                href={`/blog/${postId}`}
                className="px-4 py-2.5 rounded-md text-sm font-medium transition-colors text-center hover:border-[#4AD7FF]"
                style={{ 
                  backgroundColor: '#1A1C1F',
                  border: '1px solid #2A2D35',
                  color: '#E5E5E5'
                }}
              >
                Cancel
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

