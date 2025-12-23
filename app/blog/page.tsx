import { createClient } from "@/lib/supabaseServer";
import BlogPostsList from "@/components/BlogPostsList";
import { redirect } from "next/navigation";

export default async function BlogHome() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect("/login");
  }

  const { data: posts, error } = await supabase
    .from("posts")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0F1115' }}>
        <div className="card p-8">
          <p style={{ color: '#EF4444' }}>Error loading posts: {error.message}</p>
        </div>
      </div>
    );
  }

  // Auto-seed posts if no posts exist
  let finalPosts = posts;
  if (!posts || posts.length === 0) {
    const dummyPosts = [
      {
        title: "Welcome to My Blog",
        content: `This is my first blog post! I'm excited to share my thoughts and experiences with you all. 

Blogging has always been a passion of mine, and I'm thrilled to finally have a platform where I can express myself freely. 

Stay tuned for more interesting content coming your way!`,
        user_id: user.id,
        image_url: "/photos/G7K-5GYbgAc1PW1.jpg",
      },
      {
        title: "Getting Started with Web Development",
        content: `Web development is an exciting field that's constantly evolving. Whether you're building a simple blog or a complex web application, the fundamentals remain the same.

Here are some key concepts to master:
- HTML for structure
- CSS for styling
- JavaScript for interactivity
- Modern frameworks like React and Next.js

The journey of a thousand miles begins with a single step. Start coding today!`,
        user_id: user.id,
        image_url: "/photos/G4UrtKgXAAEfLqV.jpg",
      },
      {
        title: "The Art of Writing",
        content: `Writing is not just about putting words on paper. It's about conveying ideas, emotions, and stories that resonate with readers.

Good writing requires:
- Clear thinking
- Empathy for your audience
- Practice and persistence
- The courage to share your voice

Remember, every great writer started as a beginner. Keep writing, keep learning, and most importantly, keep sharing your unique perspective with the world.`,
        user_id: user.id,
        image_url: "/photos/GwiQjc0aUAAECTq.jpeg",
      },
    ];

    const { error: insertError } = await supabase.from("posts").insert(dummyPosts);
    
    if (!insertError) {
      // Refetch posts after seeding
      const { data: newPosts } = await supabase
        .from("posts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      finalPosts = newPosts;
    }
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0F1115' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-[#667eea] via-[#764ba2] to-[#06d6a0] bg-clip-text text-transparent">
              Blog Posts
            </h1>
            <p className="text-sm md:text-base" style={{ color: '#9CA3AF' }}>All your blog posts in one place</p>
          </div>
          <a 
            href="/blog/create" 
            className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0F1115]"
            style={{ 
              '--tw-ring-color': '#4AD7FF'
            }}
          >
            ✨ Create Post
          </a>
        </div>

        {/* Posts Grid */}
        <BlogPostsList posts={finalPosts} />
      </div>
    </div>
  );
}
