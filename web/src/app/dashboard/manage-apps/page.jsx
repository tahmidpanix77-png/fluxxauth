import { useState, useEffect } from "react";
import { ArrowLeft, Plus, Key, Users, Settings, Trash2, Eye, EyeOff, Copy } from "lucide-react";
import useUser from "@/utils/useUser";

export default function ManageApps() {
  const [theme, setTheme] = useState('dark');
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState('');
  const [showApiKeys, setShowApiKeys] = useState({});
  
  const { data: user, loading: userLoading } = useUser();

  useEffect(() => {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (theme === 'dark') {
      setTheme('light');
      document.documentElement.classList.remove('dark');
    } else {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    }
  };

  // Fetch applications
  useEffect(() => {
    if (user) {
      fetchApplications();
    }
  }, [user]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/applications');
      
      if (!response.ok) {
        throw new Error('Failed to fetch applications');
      }
      
      const apps = await response.json();
      setApplications(apps);
    } catch (err) {
      console.error('Error fetching applications:', err);
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const deleteApplication = async (appId, appName) => {
    if (!confirm(`Are you sure you want to delete "${appName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch(`/api/applications/${appId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete application');
      }

      // Remove from local state
      setApplications(apps => apps.filter(app => app.id !== appId));
    } catch (err) {
      console.error('Error deleting application:', err);
      alert('Failed to delete application');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  const toggleApiKeyVisibility = (appId) => {
    setShowApiKeys(prev => ({
      ...prev,
      [appId]: !prev[appId]
    }));
  };

  // Particle animation effect
  useEffect(() => {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const particleCount = 40;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 1,
        vy: (Math.random() - 0.5) * 1,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.3 + 0.1,
      });
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(particle => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
        if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(16, 185, 129, ${particle.opacity})`;
        ctx.fill();
      });

      requestAnimationFrame(animate);
    }

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [theme]);

  if (userLoading) {
    return (
      <div className="min-h-screen bg-gray-900 dark:bg-[#0a0a0a] text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-900 dark:bg-[#0a0a0a] text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
          <p className="text-gray-400 mb-6">You need to be signed in to manage applications.</p>
          <a
            href="/account/signin"
            className="px-6 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium transition-all duration-300"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 dark:bg-[#0a0a0a] text-white relative overflow-hidden">
      <canvas
        id="particle-canvas"
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />
      
      {/* Header */}
      <header className="relative z-10 bg-gray-800/80 dark:bg-black/80 backdrop-blur-sm border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            {/* Logo and Back Button */}
            <div className="flex items-center space-x-4">
              <a
                href="/dashboard"
                className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-all duration-300"
              >
                <ArrowLeft size={20} />
              </a>
              <div className="flex items-center space-x-3">
                <img 
                  src="https://ucarecdn.com/5937f9b7-0b4d-4f0f-9bc1-24e3464975c7/-/format/auto/" 
                  alt="NOCXAuth Logo" 
                  className="w-8 h-8"
                />
                <h1 className="text-2xl font-bold text-white font-jetbrains-mono">
                  NOCXAuth
                </h1>
              </div>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-all duration-300"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-12">
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold mb-4 font-jetbrains-mono">
                Manage Applications
              </h1>
              <p className="text-xl text-gray-400 font-jetbrains-mono">
                View and manage your authentication applications
              </p>
            </div>
            
            <a
              href="/dashboard/create-app"
              className="mt-6 sm:mt-0 px-6 py-3 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
            >
              <Plus size={20} />
              <span>New Application</span>
            </a>
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-lg bg-red-900 border border-red-700 p-4 mb-8 text-red-300">
              {error}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
            </div>
          )}

          {/* Applications Grid */}
          {!loading && applications.length === 0 && (
            <div className="text-center py-16">
              <div className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-12 rounded-2xl border border-gray-700">
                <h3 className="text-2xl font-bold text-gray-300 mb-4 font-jetbrains-mono">
                  No Applications Yet
                </h3>
                <p className="text-gray-400 mb-8 font-jetbrains-mono">
                  Create your first application to start using NOCXAuth
                </p>
                <a
                  href="/dashboard/create-app"
                  className="inline-flex items-center space-x-2 px-6 py-3 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium transition-all duration-300"
                >
                  <Plus size={20} />
                  <span>Create Application</span>
                </a>
              </div>
            </div>
          )}

          {/* Applications List */}
          {!loading && applications.length > 0 && (
            <div className="space-y-6">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-6 rounded-2xl border border-gray-700 hover:border-green-500/50 transition-all duration-300"
                >
                  <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center">
                    {/* App Info */}
                    <div className="flex-1 mb-4 lg:mb-0">
                      <h3 className="text-2xl font-bold text-white mb-2 font-jetbrains-mono">
                        {app.name}
                      </h3>
                      {app.description && (
                        <p className="text-gray-400 mb-4 font-jetbrains-mono">
                          {app.description}
                        </p>
                      )}
                      
                      {/* API Key */}
                      <div className="flex items-center space-x-3 mb-4">
                        <span className="text-sm text-gray-400 font-jetbrains-mono">API Key:</span>
                        <div className="flex items-center space-x-2">
                          <code className="bg-gray-700 px-3 py-1 rounded text-green-400 font-jetbrains-mono text-sm">
                            {showApiKeys[app.id] ? app.api_key : '•'.repeat(32)}
                          </code>
                          <button
                            onClick={() => toggleApiKeyVisibility(app.id)}
                            className="p-1 hover:bg-gray-700 rounded transition-colors"
                          >
                            {showApiKeys[app.id] ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                          <button
                            onClick={() => copyToClipboard(app.api_key)}
                            className="p-1 hover:bg-gray-700 rounded transition-colors"
                          >
                            <Copy size={16} />
                          </button>
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="flex space-x-6 text-sm font-jetbrains-mono">
                        <div className="flex items-center space-x-2">
                          <Key size={16} className="text-green-400" />
                          <span className="text-gray-400">
                            {app.total_keys} keys ({app.used_keys} used)
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Users size={16} className="text-blue-400" />
                          <span className="text-gray-400">
                            {app.active_users} active users
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex space-x-3">
                      <a
                        href={`/dashboard/key-generator?app=${app.id}`}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-all duration-300 flex items-center space-x-2"
                      >
                        <Key size={16} />
                        <span>Keys</span>
                      </a>
                      <a
                        href={`/dashboard/users?app=${app.id}`}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm font-medium transition-all duration-300 flex items-center space-x-2"
                      >
                        <Users size={16} />
                        <span>Users</span>
                      </a>
                      <button
                        onClick={() => deleteApplication(app.id, app.name)}
                        className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-medium transition-all duration-300 flex items-center space-x-2"
                      >
                        <Trash2 size={16} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                  {/* Created Date */}
                  <div className="mt-4 pt-4 border-t border-gray-700">
                    <span className="text-xs text-gray-500 font-jetbrains-mono">
                      Created: {new Date(app.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}