import { Home, PlusSquare, User, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  onNavigate: (page: 'home' | 'create' | 'profile') => void;
  currentPage: string;
}

export default function Layout({ children, onNavigate, currentPage }: LayoutProps) {
  const { profile, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
            InstaClone
          </h1>

          <nav className="flex items-center gap-6">
            <button
              onClick={() => onNavigate('home')}
              className={`p-2 rounded-lg transition ${
                currentPage === 'home' ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-100'
              }`}
              title="Home"
            >
              <Home className="w-6 h-6" />
            </button>
            <button
              onClick={() => onNavigate('create')}
              className={`p-2 rounded-lg transition ${
                currentPage === 'create' ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-100'
              }`}
              title="Create Post"
            >
              <PlusSquare className="w-6 h-6" />
            </button>
            <button
              onClick={() => onNavigate('profile')}
              className={`p-2 rounded-lg transition ${
                currentPage === 'profile' ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-100'
              }`}
              title="Profile"
            >
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.username}
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : (
                <User className="w-6 h-6" />
              )}
            </button>
            <button
              onClick={signOut}
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
              title="Sign Out"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </nav>
        </div>
      </header>

      <main className="min-h-[calc(100vh-4rem)]">
        {children}
      </main>
    </div>
  );
}
