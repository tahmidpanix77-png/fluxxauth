import { useState, useEffect } from "react";
import { Plus, Settings, Book, Key, LogOut, User } from "lucide-react";
import useUser from "@/utils/useUser";
import useAuth from "@/utils/useAuth";

export default function Dashboard() {
  const [theme, setTheme] = useState('dark');
  const { data: user, loading } = useUser();
  const { signOut } = useAuth();

  useEffect(() => {
    // Check if user prefers dark mode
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

  const handleSignOut = async () => {
    await signOut({
      callbackUrl: "/",
      redirect: true,
    });
  };

  // Particle animation effect
  useEffect(() => {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const particleCount = 60;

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

  if (loading) {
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
          <p className="text-gray-400 mb-6">You need to be signed in to access the dashboard.</p>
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

  const dashboardButtons = [
    {
      title: "Create Application",
      description: "Set up a new application with authentication",
      icon: <Plus size={32} />,
      href: "/dashboard/create-app",
      color: "from-green-500 to-green-600"
    },
    {
      title: "Manage Applications",
      description: "View and manage your existing applications",
      icon: <Settings size={32} />,
      href: "/dashboard/manage-apps", 
      color: "from-blue-500 to-blue-600"
    },
    {
      title: "Key Generator",
      description: "Generate random or custom license keys",
      icon: <Key size={32} />,
      href: "/dashboard/key-generator",
      color: "from-purple-500 to-purple-600"
    },
    {
      title: "Documentation",
      description: "API docs and integration guides",
      icon: <Book size={32} />,
      href: "/documentation",
      color: "from-orange-500 to-orange-600"
    }
  ];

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
            {/* Logo */}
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

            {/* User Menu */}
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleTheme}
                className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-all duration-300"
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>
              
              <div className="flex items-center space-x-3 bg-gray-700/50 rounded-lg px-3 py-2">
                <User size={20} />
                <span className="text-sm text-gray-300">{user.email}</span>
              </div>
              
              <button
                onClick={handleSignOut}
                className="p-2 bg-red-600 hover:bg-red-500 rounded-lg transition-all duration-300"
                title="Sign Out"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <main className="relative z-10 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-bold mb-4 font-jetbrains-mono">
              Welcome to Your Dashboard
            </h1>
            <p className="text-xl text-gray-400 font-jetbrains-mono">
              Manage your applications, generate keys, and monitor your authentication system
            </p>
          </div>

          {/* Dashboard Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            {dashboardButtons.map((button, index) => (
              <a
                key={index}
                href={button.href}
                className="group relative overflow-hidden bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-8 rounded-2xl border border-gray-700 hover:border-green-500/50 transition-all duration-500 transform hover:scale-105 hover:bg-gray-800/70"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${button.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>
                
                <div className="relative z-10">
                  <div className="w-16 h-16 bg-gray-700/50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-gray-700/70 transition-all duration-300">
                    <div className="text-green-400 group-hover:scale-110 transition-transform duration-300">
                      {button.icon}
                    </div>
                  </div>
                  
                  <h3 className="text-2xl font-bold text-white mb-3 font-jetbrains-mono group-hover:text-green-400 transition-colors duration-300">
                    {button.title}
                  </h3>
                  
                  <p className="text-gray-400 font-jetbrains-mono group-hover:text-gray-300 transition-colors duration-300">
                    {button.description}
                  </p>
                </div>

                {/* Hover arrow */}
                <div className="absolute top-1/2 right-8 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-300">
                  <div className="text-green-400">→</div>
                </div>
              </a>
            ))}
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
              <div className="text-2xl font-bold text-green-400 mb-2">0</div>
              <div className="text-gray-400 text-sm font-jetbrains-mono">Applications</div>
            </div>
            <div className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
              <div className="text-2xl font-bold text-green-400 mb-2">0</div>
              <div className="text-gray-400 text-sm font-jetbrains-mono">Active Keys</div>
            </div>
            <div className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
              <div className="text-2xl font-bold text-green-400 mb-2">0</div>
              <div className="text-gray-400 text-sm font-jetbrains-mono">Total Users</div>
            </div>
            <div className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
              <div className="text-2xl font-bold text-green-400 mb-2">100%</div>
              <div className="text-gray-400 text-sm font-jetbrains-mono">API Uptime</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}