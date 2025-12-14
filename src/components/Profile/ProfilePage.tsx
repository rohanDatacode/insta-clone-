import { useEffect, useState } from 'react';
import { User, Edit, Grid } from 'lucide-react';
import { supabase, Profile, Post } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface ProfilePageProps {
  userId: string;
  onPostClick: (postId: string) => void;
  onClose: () => void;
}

export default function ProfilePage({ userId, onPostClick, onClose }: ProfilePageProps) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({ full_name: '', bio: '', avatar_url: '' });
  const { user, refreshProfile } = useAuth();

  const isOwnProfile = user?.id === userId;

  const fetchProfile = async () => {
    const [
      { data: profileData },
      { data: postsData },
      { count: followers },
      { count: following },
      { data: followData }
    ] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      supabase.from('posts').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', userId),
      supabase.from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', userId),
      user ? supabase.from('follows').select('id').eq('follower_id', user.id).eq('following_id', userId).maybeSingle() : Promise.resolve({ data: null })
    ]);

    setProfile(profileData);
    setPosts(postsData || []);
    setFollowerCount(followers || 0);
    setFollowingCount(following || 0);
    setIsFollowing(!!followData);
    setEditForm({
      full_name: profileData?.full_name || '',
      bio: profileData?.bio || '',
      avatar_url: profileData?.avatar_url || ''
    });
    setLoading(false);
  };

  useEffect(() => {
    fetchProfile();
  }, [userId, user]);

  const handleFollow = async () => {
    if (!user) return;

    if (isFollowing) {
      await supabase
        .from('follows')
        .delete()
        .eq('follower_id', user.id)
        .eq('following_id', userId);
      setIsFollowing(false);
      setFollowerCount(prev => prev - 1);
    } else {
      await supabase
        .from('follows')
        .insert([{ follower_id: user.id, following_id: userId }]);
      setIsFollowing(true);
      setFollowerCount(prev => prev + 1);
    }
  };

  const handleUpdateProfile = async () => {
    if (!user || !isOwnProfile) return;

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: editForm.full_name,
        bio: editForm.bio,
        avatar_url: editForm.avatar_url
      })
      .eq('id', user.id);

    if (!error) {
      await refreshProfile();
      fetchProfile();
      setEditMode(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-white z-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="fixed inset-0 bg-white z-50 flex items-center justify-center">
        <p className="text-slate-600">Profile not found</p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">@{profile.username}</h2>
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition"
          >
            Close
          </button>
        </div>

        <div className="p-6">
          <div className="flex flex-col md:flex-row gap-8 mb-8">
            <div className="flex justify-center md:justify-start">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.username}
                  className="w-32 h-32 rounded-full object-cover"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                  <User className="w-16 h-16 text-white" />
                </div>
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-4 mb-4">
                <h1 className="text-2xl font-bold text-slate-800">{profile.username}</h1>
                {isOwnProfile ? (
                  <button
                    onClick={() => setEditMode(!editMode)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition flex items-center gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    Edit Profile
                  </button>
                ) : (
                  <button
                    onClick={handleFollow}
                    className={`px-6 py-2 rounded-lg font-medium transition ${
                      isFollowing
                        ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                )}
              </div>

              <div className="flex gap-8 mb-4">
                <div>
                  <span className="font-bold text-slate-800">{posts.length}</span>{' '}
                  <span className="text-slate-600">posts</span>
                </div>
                <div>
                  <span className="font-bold text-slate-800">{followerCount}</span>{' '}
                  <span className="text-slate-600">followers</span>
                </div>
                <div>
                  <span className="font-bold text-slate-800">{followingCount}</span>{' '}
                  <span className="text-slate-600">following</span>
                </div>
              </div>

              {!editMode ? (
                <>
                  <p className="font-semibold text-slate-800 mb-1">{profile.full_name}</p>
                  <p className="text-slate-700 whitespace-pre-wrap">{profile.bio}</p>
                </>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={editForm.full_name}
                      onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Bio
                    </label>
                    <textarea
                      value={editForm.bio}
                      onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Avatar URL
                    </label>
                    <input
                      type="url"
                      value={editForm.avatar_url}
                      onChange={(e) => setEditForm({ ...editForm, avatar_url: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleUpdateProfile}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={() => setEditMode(false)}
                      className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <div className="flex items-center gap-2 mb-6">
              <Grid className="w-5 h-5 text-slate-600" />
              <span className="font-semibold text-slate-800">Posts</span>
            </div>

            {posts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-600">No posts yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1">
                {posts.map((post) => (
                  <button
                    key={post.id}
                    onClick={() => onPostClick(post.id)}
                    className="aspect-square overflow-hidden hover:opacity-75 transition"
                  >
                    <img
                      src={post.image_url}
                      alt={post.caption}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
