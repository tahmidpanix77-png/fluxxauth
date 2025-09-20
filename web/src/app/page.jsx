import { useState, useEffect } from "react";
import { Shield, Lock, Code, Zap, Users, Server } from "lucide-react";

export default function HomePage() {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    // Check if user prefers dark mode
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      setTheme("dark");
      document.documentElement.classList.add("dark");
    } else {
      setTheme("light");
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    if (theme === "dark") {
      setTheme("light");
      document.documentElement.classList.remove("dark");
    } else {
      setTheme("dark");
      document.documentElement.classList.add("dark");
    }
  };

  // Particle animation effect
  useEffect(() => {
    const canvas = document.getElementById("particle-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const particleCount = 80;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 1,
        vy: (Math.random() - 0.5) * 1,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.2,
      });
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((particle) => {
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

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [theme]);

  const features = [
    {
      icon: <Shield size={24} />,
      title: "Secure Authentication",
      description:
        "Hardware ID based authentication with advanced security features",
    },
    {
      icon: <Lock size={24} />,
      title: "License Management",
      description:
        "Generate and manage custom license keys with expiration controls",
    },
    {
      icon: <Code size={24} />,
      title: "Easy API Integration",
      description: "Simple REST API that works with any programming language",
    },
    {
      icon: <Zap size={24} />,
      title: "Real-time Validation",
      description: "Instant license validation and user authentication",
    },
    {
      icon: <Users size={24} />,
      title: "User Management",
      description: "Complete user lifecycle management with HWID tracking",
    },
    {
      icon: <Server size={24} />,
      title: "Reliable Infrastructure",
      description: "99.9% uptime with global CDN and redundant systems",
    },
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

            {/* Navigation */}
            <div className="flex items-center space-x-6">
              <button
                onClick={toggleTheme}
                className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-all duration-300"
              >
                {theme === "dark" ? "☀️" : "🌙"}
              </button>

              <a
                href="/account/signin"
                className="px-6 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium transition-all duration-300 transform hover:scale-105"
              >
                Sign In
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 font-jetbrains-mono">
            <span className="text-white">Secure</span>{" "}
            <span className="text-green-400">Authentication</span>
            <br />
            <span className="text-white">Made Simple</span>
          </h1>

          <p className="text-xl text-gray-400 mb-12 max-w-3xl mx-auto font-jetbrains-mono">
            Professional license management and authentication system for
            developers. Protect your software with hardware ID validation,
            custom license keys, and real-time API.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <a
              href="/account/signup"
              className="px-8 py-3 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Get Started Free
            </a>
            <a
              href="/documentation"
              className="px-8 py-3 bg-transparent border border-gray-600 hover:border-green-500 text-white hover:text-green-400 rounded-lg font-medium transition-all duration-300"
            >
              View Documentation
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 font-jetbrains-mono">
              Everything You Need
            </h2>
            <p className="text-xl text-gray-400 font-jetbrains-mono">
              Comprehensive authentication and license management platform
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700 hover:border-green-500/50 transition-all duration-300 transform hover:scale-105 hover:bg-gray-800/70"
              >
                <div className="w-12 h-12 bg-green-600/20 rounded-lg flex items-center justify-center mb-4">
                  <div className="text-green-400">{feature.icon}</div>
                </div>
                <h3 className="text-xl font-semibold text-white mb-3 font-jetbrains-mono">
                  {feature.title}
                </h3>
                <p className="text-gray-400 font-jetbrains-mono">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
              <div className="text-3xl font-bold text-green-400 mb-2">
                99.9%
              </div>
              <div className="text-gray-400 font-jetbrains-mono">
                Uptime Guarantee
              </div>
            </div>
            <div className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
              <div className="text-3xl font-bold text-green-400 mb-2">50ms</div>
              <div className="text-gray-400 font-jetbrains-mono">
                Average Response Time
              </div>
            </div>
            <div className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
              <div className="text-3xl font-bold text-green-400 mb-2">24/7</div>
              <div className="text-gray-400 font-jetbrains-mono">
                Developer Support
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6 font-jetbrains-mono">
            Ready to Secure Your Software?
          </h2>
          <p className="text-xl text-gray-400 mb-8 font-jetbrains-mono">
            Join thousands of developers who trust NOCXAuth for their
            authentication needs.
          </p>
          <a
            href="/account/signup"
            className="inline-block px-8 py-3 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            Start Building Today
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 bg-gray-800/50 dark:bg-black/50 backdrop-blur-sm border-t border-gray-700 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <img
                src="https://ucarecdn.com/5937f9b7-0b4d-4f0f-9bc1-24e3464975c7/-/format/auto/"
                alt="NOCXAuth Logo"
                className="w-6 h-6"
              />
              <span className="text-lg font-semibold text-white font-jetbrains-mono">
                NOCXAuth
              </span>
            </div>
            <div className="text-gray-400 text-sm font-jetbrains-mono">
              © 2025 NOCXAuth. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
