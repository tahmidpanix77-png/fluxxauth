import { useState, useEffect } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import useUser from "@/utils/useUser";

export default function CreateApp() {
  const [theme, setTheme] = useState("dark");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const { data: user, loading: userLoading } = useUser();

  useEffect(() => {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create application");
      }

      const app = await response.json();
      setSuccess("Application created successfully!");

      // Redirect to manage apps page after 2 seconds
      setTimeout(() => {
        window.location.href = "/dashboard/manage-apps";
      }, 2000);
    } catch (err) {
      console.error("Error creating application:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Particle animation effect
  useEffect(() => {
    const canvas = document.getElementById("particle-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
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
          <p className="text-gray-400 mb-6">
            You need to be signed in to create applications.
          </p>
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
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          {/* Page Title */}
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-bold mb-4 font-jetbrains-mono">
              Create New Application
            </h1>
            <p className="text-xl text-gray-400 font-jetbrains-mono">
              Set up a new application with authentication and licensing
            </p>
          </div>

          {/* Form */}
          <div className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-8 rounded-2xl border border-gray-700">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Application Name */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Application Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter application name"
                  className="w-full px-4 py-3 bg-gray-700 dark:bg-gray-800 border border-gray-600 dark:border-gray-500 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Description (Optional)
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe what this application does..."
                  className="w-full px-4 py-3 bg-gray-700 dark:bg-gray-800 border border-gray-600 dark:border-gray-500 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 resize-none"
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="rounded-lg bg-red-900 border border-red-700 p-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              {/* Success Message */}
              {success && (
                <div className="rounded-lg bg-green-900 border border-green-700 p-3 text-sm text-green-300">
                  {success}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-green-600 hover:bg-green-500 disabled:bg-gray-600 text-white rounded-lg font-medium transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <Loader2 className="animate-spin h-5 w-5 mr-2" />
                    Creating Application...
                  </div>
                ) : (
                  "Create Application"
                )}
              </button>
            </form>
          </div>

          {/* Info Box */}
          <div className="mt-8 bg-blue-900/20 border border-blue-700/50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-400 mb-3 font-jetbrains-mono">
              What happens next?
            </h3>
            <ul className="space-y-2 text-gray-300 text-sm font-jetbrains-mono">
              <li>• A unique API key will be generated for your application</li>
              <li>• You can start generating license keys immediately</li>
              <li>• Use the API to authenticate users in your software</li>
              <li>• Monitor usage and manage users from the dashboard</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
