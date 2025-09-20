import { useState, useEffect } from "react";
import { ArrowLeft, Users, Trash2, RefreshCw, Shield, Clock, Search, RotateCcw } from "lucide-react";
import useUser from "@/utils/useUser";

export default function UsersManagement() {
  const [theme, setTheme] = useState('dark');
  const [loading, setLoading] = useState(false);
  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState('');
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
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

  // Get app from URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const appId = urlParams.get('app');
    if (appId) {
      setSelectedApp(appId);
    }
  }, []);

  // Fetch users when app is selected
  useEffect(() => {
    if (selectedApp) {
      fetchUsers();
    }
  }, [selectedApp]);

  const fetchApplications = async () => {
    try {
      const response = await fetch('/api/applications');
      if (!response.ok) throw new Error('Failed to fetch applications');
      const apps = await response.json();
      setApplications(apps);
    } catch (err) {
      console.error('Error fetching applications:', err);
      setError('Failed to load applications');
    }
  };

  const fetchUsers = async () => {
    if (!selectedApp) return;
    
    try {
      setLoading(true);
      const response = await fetch(`/api/app-users?application_id=${selectedApp}`);
      if (!response.ok) throw new Error('Failed to fetch users');
      const usersData = await response.json();
      setUsers(usersData);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId, username) => {
    if (!confirm(`Are you sure you want to delete user "${username}"?`)) return;
    
    try {
      const response = await fetch(`/api/app-users/${userId}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete user');
      
      setSuccess(`User "${username}" deleted successfully`);
      fetchUsers(); // Refresh the list
    } catch (err) {
      console.error('Error deleting user:', err);
      setError('Failed to delete user');
    }
  };

  const resetHwid = async (userId, username) => {
    if (!confirm(`Are you sure you want to reset HWID for user "${username}"?`)) return;
    
    try {
      const response = await fetch(`/api/app-users/${userId}/reset-hwid`, {
        method: 'POST'
      });
      
      if (!response.ok) throw new Error('Failed to reset HWID');
      
      setSuccess(`HWID reset for user "${username}"`);
      fetchUsers(); // Refresh the list
    } catch (err) {
      console.error('Error resetting HWID:', err);
      setError('Failed to reset HWID');
    }
  };

  const toggleUserStatus = async (userId, username, currentStatus) => {
    const action = currentStatus ? 'disable' : 'enable';
    if (!confirm(`Are you sure you want to ${action} user "${username}"?`)) return;
    
    try {
      const response = await fetch(`/api/app-users/${userId}/toggle-status`, {
        method: 'POST'
      });
      
      if (!response.ok) throw new Error(`Failed to ${action} user`);
      
      setSuccess(`User "${username}" ${action}d successfully`);
      fetchUsers(); // Refresh the list
    } catch (err) {
      console.error(`Error ${action}ing user:`, err);
      setError(`Failed to ${action} user`);
    }
  };

  const filteredUsers = users.filter(user => 
    user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.hwid?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
          <p className="text-gray-400 mb-6">You need to be signed in to manage users.</p>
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
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-bold mb-4 font-jetbrains-mono">
              User Management
            </h1>
            <p className="text-xl text-gray-400 font-jetbrains-mono">
              Manage your application users and their access
            </p>
          </div>

          {/* Application Selection */}
          <div className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-6 rounded-2xl border border-gray-700 mb-8">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Select Application
                </label>
                <select
                  value={selectedApp}
                  onChange={(e) => setSelectedApp(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 dark:bg-gray-800 border border-gray-600 dark:border-gray-500 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                >
                  <option value="">Choose an application...</option>
                  {applications.map((app) => (
                    <option key={app.id} value={app.id}>
                      {app.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedApp && (
                <div className="flex space-x-2">
                  <button
                    onClick={fetchUsers}
                    className="px-4 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-all duration-300 flex items-center space-x-2"
                    disabled={loading}
                  >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    <span>Refresh</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="rounded-lg bg-red-900 border border-red-700 p-4 mb-6 text-red-300">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-lg bg-green-900 border border-green-700 p-4 mb-6 text-green-300">
              {success}
            </div>
          )}

          {/* Search and Filters */}
          {selectedApp && (
            <div className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-6 rounded-2xl border border-gray-700 mb-8">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      placeholder="Search by username or HWID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-gray-700 dark:bg-gray-800 border border-gray-600 dark:border-gray-500 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                    />
                  </div>
                </div>
                <div className="text-sm text-gray-400 font-jetbrains-mono">
                  {filteredUsers.length} of {users.length} users
                </div>
              </div>
            </div>
          )}

          {/* Users Table */}
          {selectedApp && (
            <div className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-700 overflow-hidden">
              {loading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="text-center py-16">
                  <Users className="mx-auto mb-4 text-gray-500" size={48} />
                  <h3 className="text-xl font-bold text-gray-300 mb-2 font-jetbrains-mono">
                    {users.length === 0 ? 'No Users Found' : 'No Matching Users'}
                  </h3>
                  <p className="text-gray-400 font-jetbrains-mono">
                    {users.length === 0 
                      ? 'No users have registered for this application yet.' 
                      : 'Try adjusting your search terms.'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-700/50">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 font-jetbrains-mono">
                          Username
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 font-jetbrains-mono">
                          HWID
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 font-jetbrains-mono">
                          Status
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 font-jetbrains-mono">
                          Expires
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 font-jetbrains-mono">
                          Last Login
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300 font-jetbrains-mono">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                      {filteredUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-700/30 transition-colors">
                          <td className="px-6 py-4">
                            <div className="text-white font-jetbrains-mono font-medium">
                              {user.username}
                            </div>
                            <div className="text-xs text-gray-400">
                              ID: {user.id}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <code className="text-green-400 font-jetbrains-mono text-xs bg-gray-700/50 px-2 py-1 rounded">
                              {user.hwid ? user.hwid.substring(0, 16) + '...' : 'Not set'}
                            </code>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              user.is_active 
                                ? 'bg-green-900 text-green-300' 
                                : 'bg-red-900 text-red-300'
                            }`}>
                              {user.is_active ? 'Active' : 'Disabled'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm font-jetbrains-mono">
                              {user.expires_at ? (
                                <>
                                  <div className="text-white">
                                    {new Date(user.expires_at).toLocaleDateString()}
                                  </div>
                                  <div className={`text-xs ${
                                    new Date(user.expires_at) < new Date() 
                                      ? 'text-red-400' 
                                      : 'text-gray-400'
                                  }`}>
                                    {new Date(user.expires_at) < new Date() ? 'Expired' : 'Active'}
                                  </div>
                                </>
                              ) : (
                                <span className="text-gray-400">Never</span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-300 font-jetbrains-mono">
                              {user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => toggleUserStatus(user.id, user.username, user.is_active)}
                                className={`p-2 rounded-lg text-sm font-medium transition-all duration-300 flex items-center space-x-1 ${
                                  user.is_active 
                                    ? 'bg-orange-600 hover:bg-orange-500 text-white' 
                                    : 'bg-green-600 hover:bg-green-500 text-white'
                                }`}
                                title={user.is_active ? 'Disable user' : 'Enable user'}
                              >
                                <Shield size={14} />
                              </button>
                              <button
                                onClick={() => resetHwid(user.id, user.username)}
                                className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-all duration-300"
                                title="Reset HWID"
                              >
                                <RotateCcw size={14} />
                              </button>
                              <button
                                onClick={() => deleteUser(user.id, user.username)}
                                className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-medium transition-all duration-300"
                                title="Delete user"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {!selectedApp && (
            <div className="text-center py-16">
              <div className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-12 rounded-2xl border border-gray-700">
                <Users className="mx-auto mb-4 text-gray-500" size={64} />
                <h3 className="text-2xl font-bold text-gray-300 mb-4 font-jetbrains-mono">
                  Select an Application
                </h3>
                <p className="text-gray-400 font-jetbrains-mono">
                  Choose an application above to view and manage its users
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}