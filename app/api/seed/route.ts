import { createClient } from "@/lib/supabaseServer";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "You must be logged in to seed posts" },
        { status: 401 }
      );
    }

    // Check if dummy posts already exist - if they do, delete them first to re-seed with images
    const { data: existingPosts } = await supabase
      .from("posts")
      .select("id")
      .eq("user_id", user.id);

    if (existingPosts && existingPosts.length > 0) {
      // Delete existing posts to re-seed with images
      const postIds = existingPosts.map(p => p.id);
      await supabase
        .from("posts")
        .delete()
        .in("id", postIds);
    }

    // Create 3 dummy posts with images from local photos folder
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

    const { error: insertError } = await supabase
      .from("posts")
      .insert(dummyPosts);

    if (insertError) {
      return NextResponse.json(
        { error: "Failed to seed posts: " + insertError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Successfully seeded 3 dummy posts!",
      count: 3
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "An unexpected error occurred: " + error.message },
      { status: 500 }
    );
  }
}

