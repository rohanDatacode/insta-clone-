import { useEffect, useState } from 'react';
import { Heart, MessageCircle, User } from 'lucide-react';
import { supabase, Post } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface HomeFeedProps {
  onPostClick: (postId: string) => void;
  onProfileClick: (userId: string) => void;
}

export default function HomeFeed({ onPostClick, onProfileClick }: HomeFeedProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchFeed = async () => {
    if (!user) return;

    const { data: follows } = await supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', user.id);

    const followingIds = follows?.map(f => f.following_id) || [];
    followingIds.push(user.id);

    const { data: postsData, error } = await supabase
      .from('posts')
      .select(`
        *,
        profiles:user_id (
          id,
          username,
          full_name,
          avatar_url
        )
      `)
      .in('user_id', followingIds)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching feed:', error);
      return;
    }

    const postsWithCounts = await Promise.all(
      (postsData || []).map(async (post) => {
        const [{ count: likeCount }, { count: commentCount }, { data: userLike }] = await Promise.all([
          supabase.from('likes').select('*', { count: 'exact', head: true }).eq('post_id', post.id),
          supabase.from('comments').select('*', { count: 'exact', head: true }).eq('post_id', post.id),
          supabase.from('likes').select('id').eq('post_id', post.id).eq('user_id', user.id).maybeSingle()
        ]);

        return {
          ...post,
          like_count: likeCount || 0,
          comment_count: commentCount || 0,
          is_liked: !!userLike
        };
      })
    );

    setPosts(postsWithCounts);
    setLoading(false);
  };

  useEffect(() => {
    fetchFeed();
  }, [user]);

  const handleLike = async (postId: string, isLiked: boolean) => {
    if (!user) return;

    if (isLiked) {
      await supabase
        .from('likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', user.id);
    } else {
      await supabase
        .from('likes')
        .insert([{ post_id: postId, user_id: user.id }]);
    }

    setPosts(posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          is_liked: !isLiked,
          like_count: isLiked ? (post.like_count || 1) - 1 : (post.like_count || 0) + 1
        };
      }
      return post;
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center px-4">
        <User className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-2xl font-bold text-slate-800 mb-2">No Posts Yet</h2>
        <p className="text-slate-600">Follow users or create your first post to see content here</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="space-y-8">
        {posts.map((post) => (
          <div key={post.id} className="bg-white rounded-xl shadow-md overflow-hidden border border-slate-200">
            <div className="p-4 flex items-center justify-between">
              <button
                onClick={() => onProfileClick(post.user_id)}
                className="flex items-center gap-3 hover:opacity-75 transition"
              >
                {post.profiles?.avatar_url ? (
                  <img
                    src={post.profiles.avatar_url}
                    alt={post.profiles.username}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                )}
                <div className="text-left">
                  <p className="font-semibold text-slate-800">{post.profiles?.username}</p>
                  <p className="text-sm text-slate-500">{post.profiles?.full_name}</p>
                </div>
              </button>
            </div>

            <img
              src={post.image_url}
              alt={post.caption}
              className="w-full aspect-square object-cover cursor-pointer"
              onClick={() => onPostClick(post.id)}
            />

            <div className="p-4">
              <div className="flex items-center gap-4 mb-3">
                <button
                  onClick={() => handleLike(post.id, post.is_liked || false)}
                  className="hover:opacity-75 transition"
                >
                  <Heart
                    className={`w-7 h-7 ${post.is_liked ? 'fill-red-500 text-red-500' : 'text-slate-700'}`}
                  />
                </button>
                <button
                  onClick={() => onPostClick(post.id)}
                  className="hover:opacity-75 transition"
                >
                  <MessageCircle className="w-7 h-7 text-slate-700" />
                </button>
              </div>

              <p className="font-semibold text-slate-800 mb-2">
                {post.like_count} {post.like_count === 1 ? 'like' : 'likes'}
              </p>

              {post.caption && (
                <p className="text-slate-800 mb-2">
                  <span className="font-semibold">{post.profiles?.username}</span>{' '}
                  {post.caption}
                </p>
              )}

              {(post.comment_count || 0) > 0 && (
                <button
                  onClick={() => onPostClick(post.id)}
                  className="text-slate-500 text-sm hover:text-slate-700"
                >
                  View all {post.comment_count} comments
                </button>
              )}

              <p className="text-xs text-slate-400 mt-2">
                {new Date(post.created_at).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
