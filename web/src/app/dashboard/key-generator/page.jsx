import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Key,
  Copy,
  Plus,
  Trash2,
  Calendar,
  RefreshCw,
} from "lucide-react";
import useUser from "@/utils/useUser";

export default function KeyGenerator() {
  const [theme, setTheme] = useState("dark");
  const [loading, setLoading] = useState(false);
  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState("");
  const [mode, setMode] = useState("random"); // 'random' or 'custom'
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [generatedKeys, setGeneratedKeys] = useState([]);
  const [existingKeys, setExistingKeys] = useState([]);
  const [loadingKeys, setLoadingKeys] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    count: 1,
    expires_at: "",
    custom_keys: [""],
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

  // Fetch applications
  useEffect(() => {
    if (user) {
      fetchApplications();
    }
  }, [user]);

  // Get app from URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const appId = urlParams.get("app");
    if (appId) {
      setSelectedApp(appId);
    }
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await fetch("/api/applications");
      if (!response.ok) throw new Error("Failed to fetch applications");
      const apps = await response.json();
      setApplications(apps);
    } catch (err) {
      console.error("Error fetching applications:", err);
      setError("Failed to load applications");
    }
  };

  // Fetch existing keys for selected application
  const fetchExistingKeys = async (appId) => {
    if (!appId) return;

    try {
      setLoadingKeys(true);
      const response = await fetch(`/api/licenses?application_id=${appId}`);
      if (!response.ok) throw new Error("Failed to fetch keys");
      const keys = await response.json();
      setExistingKeys(keys);
    } catch (err) {
      console.error("Error fetching keys:", err);
      setError("Failed to load existing keys");
    } finally {
      setLoadingKeys(false);
    }
  };

  // When selected app changes, fetch its keys
  useEffect(() => {
    if (selectedApp) {
      fetchExistingKeys(selectedApp);
    } else {
      setExistingKeys([]);
    }
  }, [selectedApp]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedApp) {
      setError("Please select an application");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        application_id: selectedApp,
        mode,
        expires_at: formData.expires_at || null,
      };

      if (mode === "random") {
        payload.count = parseInt(formData.count);
      } else {
        payload.custom_keys = formData.custom_keys.filter((key) => key.trim());
        if (payload.custom_keys.length === 0) {
          throw new Error("Please enter at least one custom key");
        }
      }

      const response = await fetch("/api/licenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate keys");
      }

      const result = await response.json();
      setGeneratedKeys(result.licenses);
      setSuccess(`Successfully generated ${result.licenses.length} key(s)!`);

      // Refresh existing keys list
      fetchExistingKeys(selectedApp);

      // Reset form
      setFormData({
        count: 1,
        expires_at: "",
        custom_keys: [""],
      });
    } catch (err) {
      console.error("Error generating keys:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteKey = async (keyId) => {
    if (!confirm("Are you sure you want to delete this key?")) return;

    try {
      const response = await fetch(`/api/licenses/${keyId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete key");

      // Refresh the keys list
      fetchExistingKeys(selectedApp);
      setSuccess("Key deleted successfully");
    } catch (err) {
      console.error("Error deleting key:", err);
      setError("Failed to delete key");
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  const copyAllKeys = () => {
    const allKeys = generatedKeys
      .map((license) => license.license_key)
      .join("\n");
    navigator.clipboard.writeText(allKeys);
    alert("All keys copied to clipboard!");
  };

  const addCustomKeyInput = () => {
    setFormData((prev) => ({
      ...prev,
      custom_keys: [...prev.custom_keys, ""],
    }));
  };

  const removeCustomKeyInput = (index) => {
    if (formData.custom_keys.length > 1) {
      setFormData((prev) => ({
        ...prev,
        custom_keys: prev.custom_keys.filter((_, i) => i !== index),
      }));
    }
  };

  const updateCustomKey = (index, value) => {
    setFormData((prev) => ({
      ...prev,
      custom_keys: prev.custom_keys.map((key, i) =>
        i === index ? value : key,
      ),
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
            You need to be signed in to generate keys.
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
        <div className="max-w-6xl mx-auto">
          {/* Page Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-bold mb-4 font-jetbrains-mono">
              Key Generator
            </h1>
            <p className="text-xl text-gray-400 font-jetbrains-mono">
              Generate random or custom license keys for your applications
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Generator Form */}
            <div className="lg:col-span-1 bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-6 rounded-2xl border border-gray-700">
              <h3 className="text-xl font-bold text-white mb-6 font-jetbrains-mono">
                Generate New Keys
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Application Selection */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Select Application *
                  </label>
                  <select
                    value={selectedApp}
                    onChange={(e) => setSelectedApp(e.target.value)}
                    required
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

                {/* Mode Selection */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Generation Mode
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="random"
                        checked={mode === "random"}
                        onChange={(e) => setMode(e.target.value)}
                        className="mr-2 text-green-500 focus:ring-green-500"
                      />
                      <span className="text-gray-300">Random Keys</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="custom"
                        checked={mode === "custom"}
                        onChange={(e) => setMode(e.target.value)}
                        className="mr-2 text-green-500 focus:ring-green-500"
                      />
                      <span className="text-gray-300">Custom Keys</span>
                    </label>
                  </div>
                </div>

                {/* Random Keys Options */}
                {mode === "random" && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Number of Keys
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={formData.count}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          count: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 bg-gray-700 dark:bg-gray-800 border border-gray-600 dark:border-gray-500 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                    />
                  </div>
                )}

                {/* Custom Keys Options */}
                {mode === "custom" && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Custom Keys
                    </label>
                    <div className="space-y-3">
                      {formData.custom_keys.map((key, index) => (
                        <div key={index} className="flex space-x-2">
                          <input
                            type="text"
                            value={key}
                            onChange={(e) =>
                              updateCustomKey(index, e.target.value)
                            }
                            placeholder={`Enter custom key ${index + 1}`}
                            className="flex-1 px-4 py-3 bg-gray-700 dark:bg-gray-800 border border-gray-600 dark:border-gray-500 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                          />
                          {formData.custom_keys.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeCustomKeyInput(index)}
                              className="px-3 py-3 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-all duration-300"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={addCustomKeyInput}
                        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-all duration-300"
                      >
                        <Plus size={16} />
                        <span>Add Another Key</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Expiration Date */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Expiration Date (Optional)
                  </label>
                  <div className="relative">
                    <input
                      type="datetime-local"
                      value={formData.expires_at}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          expires_at: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 bg-gray-700 dark:bg-gray-800 border border-gray-600 dark:border-gray-500 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                    />
                    <Calendar
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"
                      size={16}
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    Leave empty for keys that never expire
                  </p>
                </div>

                {/* Error/Success Messages */}
                {error && (
                  <div className="rounded-lg bg-red-900 border border-red-700 p-3 text-sm text-red-300">
                    {error}
                  </div>
                )}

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
                  {loading
                    ? "Generating..."
                    : `Generate ${mode === "random" ? "Random" : "Custom"} Keys`}
                </button>
              </form>
            </div>

            {/* Existing Keys List */}
            <div className="lg:col-span-1 bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-6 rounded-2xl border border-gray-700">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white font-jetbrains-mono">
                  Existing Keys ({existingKeys.length})
                </h3>
                <button
                  onClick={() => fetchExistingKeys(selectedApp)}
                  className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all duration-300"
                  disabled={loadingKeys}
                >
                  <RefreshCw
                    size={16}
                    className={loadingKeys ? "animate-spin" : ""}
                  />
                </button>
              </div>

              {loadingKeys ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
                </div>
              ) : existingKeys.length === 0 ? (
                <div className="text-center py-8">
                  <Key className="mx-auto mb-4 text-gray-500" size={32} />
                  <p className="text-gray-500 font-jetbrains-mono text-sm">
                    {selectedApp
                      ? "No keys found for this application"
                      : "Select an application to view keys"}
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {existingKeys.map((license) => (
                    <div
                      key={license.id}
                      className="flex items-center justify-between bg-gray-700/50 p-3 rounded-lg"
                    >
                      <div className="flex-1 min-w-0">
                        <code className="text-green-400 font-jetbrains-mono text-xs block truncate">
                          {license.license_key}
                        </code>
                        {license.expires_at && (
                          <span className="text-xs text-gray-500">
                            Expires:{" "}
                            {new Date(license.expires_at).toLocaleDateString()}
                          </span>
                        )}
                        {license.is_used && (
                          <span className="text-xs text-yellow-400 block">
                            Used by:{" "}
                            {license.used_by_username || license.used_by_hwid}
                          </span>
                        )}
                      </div>
                      <div className="flex space-x-1 ml-2">
                        <button
                          onClick={() => copyToClipboard(license.license_key)}
                          className="p-1 hover:bg-gray-600 rounded transition-colors"
                          title="Copy key"
                        >
                          <Copy size={12} />
                        </button>
                        <button
                          onClick={() => deleteKey(license.id)}
                          className="p-1 hover:bg-red-600 rounded transition-colors"
                          title="Delete key"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recently Generated Keys */}
            <div className="lg:col-span-1 bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-6 rounded-2xl border border-gray-700">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white font-jetbrains-mono">
                  Recently Generated ({generatedKeys.length})
                </h3>
                {generatedKeys.length > 0 && (
                  <button
                    onClick={copyAllKeys}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-all duration-300 flex items-center space-x-1"
                  >
                    <Copy size={12} />
                    <span>Copy All</span>
                  </button>
                )}
              </div>

              {generatedKeys.length === 0 ? (
                <div className="text-center py-8">
                  <Key className="mx-auto mb-4 text-gray-500" size={32} />
                  <p className="text-gray-500 font-jetbrains-mono text-sm">
                    Generated keys will appear here
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {generatedKeys.map((license) => (
                    <div
                      key={license.id}
                      className="flex items-center justify-between bg-green-900/20 p-3 rounded-lg border border-green-500/30"
                    >
                      <code className="text-green-400 font-jetbrains-mono text-xs flex-1 truncate">
                        {license.license_key}
                      </code>
                      <button
                        onClick={() => copyToClipboard(license.license_key)}
                        className="ml-2 p-1 hover:bg-gray-600 rounded transition-colors"
                        title="Copy key"
                      >
                        <Copy size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
