-- Step 1: Add likes column to posts table if it doesn't exist
ALTER TABLE posts 
ADD COLUMN IF NOT EXISTS likes INTEGER DEFAULT 0;

-- Step 2: Create post_likes table if it doesn't exist
CREATE TABLE IF NOT EXISTS post_likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE (post_id, user_id)
);

-- Step 3: Enable Row Level Security on post_likes
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;

-- Step 4: Create RLS policies for post_likes
-- Allow anyone to read likes
CREATE POLICY IF NOT EXISTS "Anyone can read likes" ON post_likes
  FOR SELECT USING (true);

-- Allow authenticated users to insert their own likes
CREATE POLICY IF NOT EXISTS "Users can insert their own likes" ON post_likes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Allow users to delete their own likes
CREATE POLICY IF NOT EXISTS "Users can delete their own likes" ON post_likes
  FOR DELETE USING (auth.uid() = user_id);

-- Step 5: Create or replace the trigger function
CREATE OR REPLACE FUNCTION handle_post_like()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE posts SET likes = COALESCE(likes, 0) + 1 WHERE id = NEW.post_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE posts SET likes = GREATEST(COALESCE(likes, 1) - 1, 0) WHERE id = OLD.post_id;
    RETURN OLD;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Step 6: Drop existing trigger if it exists and create new one
DROP TRIGGER IF EXISTS post_like_trigger ON post_likes;
CREATE TRIGGER post_like_trigger
  AFTER INSERT OR DELETE ON post_likes
  FOR EACH ROW EXECUTE FUNCTION handle_post_like();

