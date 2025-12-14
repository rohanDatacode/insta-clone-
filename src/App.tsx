import { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import Layout from './components/Layout/Layout';
import HomeFeed from './components/Feed/HomeFeed';
import CreatePost from './components/Post/CreatePost';
import ProfilePage from './components/Profile/ProfilePage';
import PostDetail from './components/Post/PostDetail';

type Page = 'home' | 'create' | 'profile';

function App() {
  const { user, loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [showCreatePost, setShowCreatePost] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return isLogin ? (
      <Login onToggle={() => setIsLogin(false)} />
    ) : (
      <Signup onToggle={() => setIsLogin(true)} />
    );
  }

  const handleNavigate = (page: Page) => {
    setCurrentPage(page);
    if (page === 'create') {
      setShowCreatePost(true);
    } else if (page === 'profile') {
      setSelectedUserId(user.id);
    }
  };

  const handlePostClick = (postId: string) => {
    setSelectedPostId(postId);
  };

  const handleProfileClick = (userId: string) => {
    setSelectedUserId(userId);
  };

  const handleClosePost = () => {
    setSelectedPostId(null);
  };

  const handleCloseProfile = () => {
    setSelectedUserId(null);
    setCurrentPage('home');
  };

  const handleCloseCreatePost = () => {
    setShowCreatePost(false);
    setCurrentPage('home');
  };

  const handlePostCreated = () => {
    setShowCreatePost(false);
    setCurrentPage('home');
    window.location.reload();
  };

  return (
    <Layout onNavigate={handleNavigate} currentPage={currentPage}>
      {currentPage === 'home' && (
        <HomeFeed
          onPostClick={handlePostClick}
          onProfileClick={handleProfileClick}
        />
      )}

      {showCreatePost && (
        <CreatePost
          onClose={handleCloseCreatePost}
          onPostCreated={handlePostCreated}
        />
      )}

      {selectedUserId && (
        <ProfilePage
          userId={selectedUserId}
          onPostClick={handlePostClick}
          onClose={handleCloseProfile}
        />
      )}

      {selectedPostId && (
        <PostDetail
          postId={selectedPostId}
          onClose={handleClosePost}
          onProfileClick={handleProfileClick}
        />
      )}
    </Layout>
  );
}

export default App;
