import { useEffect, useState } from 'react';
import { Heart, MessageCircle, User, X, Send } from 'lucide-react';
import { supabase, Post, Comment } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface PostDetailProps {
  postId: string;
  onClose: () => void;
  onProfileClick: (userId: string) => void;
}

export default function PostDetail({ postId, onClose, onProfileClick }: PostDetailProps) {
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchPost = async () => {
    const { data: postData, error } = await supabase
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
      .eq('id', postId)
      .maybeSingle();

    if (error || !postData) {
      console.error('Error fetching post:', error);
      return;
    }

    const [{ count: likeCount }, { data: userLike }] = await Promise.all([
      supabase.from('likes').select('*', { count: 'exact', head: true }).eq('post_id', postId),
      user ? supabase.from('likes').select('id').eq('post_id', postId).eq('user_id', user.id).maybeSingle() : Promise.resolve({ data: null })
    ]);

    setPost({
      ...postData,
      like_count: likeCount || 0,
      is_liked: !!userLike
    });

    setLoading(false);
  };

  const fetchComments = async () => {
    const { data: commentsData, error } = await supabase
      .from('comments')
      .select(`
        *,
        profiles:user_id (
          id,
          username,
          full_name,
          avatar_url
        )
      `)
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    if (!error && commentsData) {
      setComments(commentsData);
    }
  };

  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [postId, user]);

  const handleLike = async () => {
    if (!user || !post) return;

    if (post.is_liked) {
      await supabase
        .from('likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', user.id);
      setPost({
        ...post,
        is_liked: false,
        like_count: (post.like_count || 1) - 1
      });
    } else {
      await supabase
        .from('likes')
        .insert([{ post_id: postId, user_id: user.id }]);
      setPost({
        ...post,
        is_liked: true,
        like_count: (post.like_count || 0) + 1
      });
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim()) return;

    const { error } = await supabase
      .from('comments')
      .insert([{
        post_id: postId,
        user_id: user.id,
        content: newComment.trim()
      }]);

    if (!error) {
      setNewComment('');
      fetchComments();
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    await supabase
      .from('comments')
      .delete()
      .eq('id', commentId);

    fetchComments();
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-8">
          <p className="text-slate-600">Post not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col md:flex-row">
        <div className="md:w-1/2 bg-black flex items-center justify-center">
          <img
            src={post.image_url}
            alt={post.caption}
            className="max-w-full max-h-[90vh] object-contain"
          />
        </div>

        <div className="md:w-1/2 flex flex-col max-h-[90vh]">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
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
              </div>
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-full transition"
            >
              <X className="w-5 h-5 text-slate-600" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {post.caption && (
              <div className="flex gap-3">
                {post.profiles?.avatar_url ? (
                  <img
                    src={post.profiles.avatar_url}
                    alt={post.profiles.username}
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
                    <User className="w-6 h-6 text-white" />
                  </div>
                )}
                <div>
                  <p className="text-slate-800">
                    <span className="font-semibold">{post.profiles?.username}</span>{' '}
                    {post.caption}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(post.created_at).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            )}

            {comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                {comment.profiles?.avatar_url ? (
                  <img
                    src={comment.profiles.avatar_url}
                    alt={comment.profiles.username}
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
                    <User className="w-6 h-6 text-white" />
                  </div>
                )}
                <div className="flex-1">
                  <p className="text-slate-800">
                    <span className="font-semibold">{comment.profiles?.username}</span>{' '}
                    {comment.content}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <p className="text-xs text-slate-400">
                      {new Date(comment.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                    {user?.id === comment.user_id && (
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
                        className="text-xs text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 p-4">
            <div className="flex items-center gap-4 mb-3">
              <button
                onClick={handleLike}
                className="hover:opacity-75 transition"
              >
                <Heart
                  className={`w-7 h-7 ${post.is_liked ? 'fill-red-500 text-red-500' : 'text-slate-700'}`}
                />
              </button>
              <MessageCircle className="w-7 h-7 text-slate-700" />
            </div>

            <p className="font-semibold text-slate-800 mb-3">
              {post.like_count} {post.like_count === 1 ? 'like' : 'likes'}
            </p>

            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
              <button
                type="submit"
                disabled={!newComment.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
