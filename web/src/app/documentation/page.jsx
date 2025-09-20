import { useState, useEffect } from "react";
import { ArrowLeft, Copy, Code, Shield, Zap } from "lucide-react";

export default function Documentation() {
  const [theme, setTheme] = useState('dark');
  const [activeTab, setActiveTab] = useState('overview');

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

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Code copied to clipboard!');
  };

  // Particle animation effect
  useEffect(() => {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const particleCount = 30;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.2 + 0.1,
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

  const CodeBlock = ({ code, language = 'javascript' }) => (
    <div className="relative bg-gray-900 rounded-lg border border-gray-600 overflow-hidden">
      <div className="flex justify-between items-center px-4 py-2 bg-gray-800 border-b border-gray-600">
        <span className="text-xs text-gray-400 font-jetbrains-mono">{language}</span>
        <button
          onClick={() => copyToClipboard(code)}
          className="p-1 hover:bg-gray-700 rounded transition-colors"
        >
          <Copy size={16} />
        </button>
      </div>
      <pre className="p-4 text-sm font-jetbrains-mono text-green-400 overflow-x-auto">
        <code>{code}</code>
      </pre>
    </div>
  );

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <Shield size={18} /> },
    { id: 'csharp', label: 'C# Integration', icon: <Code size={18} /> },
    { id: 'api', label: 'API Reference', icon: <Zap size={18} /> }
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
              API Documentation
            </h1>
            <p className="text-xl text-gray-400 font-jetbrains-mono">
              Learn how to integrate NOCXAuth into your applications
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="flex justify-center mb-8">
            <div className="bg-gray-800/50 p-1 rounded-lg border border-gray-700">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-md font-medium transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'bg-green-600 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="bg-gray-800/50 dark:bg-gray-900/50 backdrop-blur-sm p-8 rounded-2xl border border-gray-700">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold mb-4 font-jetbrains-mono">Getting Started</h2>
                  <p className="text-gray-300 font-jetbrains-mono leading-relaxed mb-6">
                    NOCXAuth provides a simple REST API for authenticating users and validating license keys. 
                    The authentication flow involves verifying a license key with a hardware ID (HWID) to ensure 
                    each license can only be used on one machine.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-4 text-green-400 font-jetbrains-mono">Basic Flow</h3>
                  <div className="bg-gray-700/50 p-6 rounded-lg">
                    <ol className="list-decimal list-inside space-y-3 text-gray-300 font-jetbrains-mono">
                      <li>User enters their license key in your application</li>
                      <li>Your app generates a hardware ID (HWID) for the user's machine</li>
                      <li>Send both the license key and HWID to NOCXAuth API</li>
                      <li>NOCXAuth validates the license and registers the user</li>
                      <li>Your application receives a success/failure response</li>
                    </ol>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-4 text-green-400 font-jetbrains-mono">Key Concepts</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-700/50 p-4 rounded-lg">
                      <h4 className="font-semibold text-green-400 mb-2">API Key</h4>
                      <p className="text-sm text-gray-300 font-jetbrains-mono">
                        Unique identifier for your application. Keep this secret!
                      </p>
                    </div>
                    <div className="bg-gray-700/50 p-4 rounded-lg">
                      <h4 className="font-semibold text-green-400 mb-2">License Key</h4>
                      <p className="text-sm text-gray-300 font-jetbrains-mono">
                        User's access key. Can be random or custom generated.
                      </p>
                    </div>
                    <div className="bg-gray-700/50 p-4 rounded-lg">
                      <h4 className="font-semibold text-green-400 mb-2">HWID</h4>
                      <p className="text-sm text-gray-300 font-jetbrains-mono">
                        Hardware identifier that uniquely identifies a machine.
                      </p>
                    </div>
                    <div className="bg-gray-700/50 p-4 rounded-lg">
                      <h4 className="font-semibold text-green-400 mb-2">Actions</h4>
                      <p className="text-sm text-gray-300 font-jetbrains-mono">
                        'activate' for new users, 'validate' for returning users.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* C# Integration Tab */}
            {activeTab === 'csharp' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold mb-4 font-jetbrains-mono">C# Integration Guide</h2>
                  <p className="text-gray-300 font-jetbrains-mono leading-relaxed mb-6">
                    Complete example of integrating NOCXAuth into your C# application with hardware ID generation.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-4 text-green-400 font-jetbrains-mono">Step 1: Create NOCXAuth Class</h3>
                  <CodeBlock 
                    language="csharp"
                    code={`using System;
using System.Text;
using System.Net.Http;
using System.Threading.Tasks;
using System.Management;
using System.Security.Cryptography;
using Newtonsoft.Json;

public class NOCXAuth
{
    private readonly string apiKey;
    private readonly HttpClient httpClient;
    private const string API_BASE_URL = "https://your-domain.com/api";

    public NOCXAuth(string apiKey)
    {
        this.apiKey = apiKey;
        this.httpClient = new HttpClient();
    }

    // Generate hardware ID based on machine characteristics
    private string GenerateHWID()
    {
        string hwid = "";
        
        // Get CPU ID
        ManagementObjectSearcher searcher = new ManagementObjectSearcher("select ProcessorId from Win32_Processor");
        foreach (ManagementObject obj in searcher.Get())
        {
            hwid += obj["ProcessorId"].ToString();
        }

        // Get Motherboard Serial
        searcher = new ManagementObjectSearcher("select SerialNumber from Win32_BaseBoard");
        foreach (ManagementObject obj in searcher.Get())
        {
            hwid += obj["SerialNumber"].ToString();
        }

        // Hash the combined string
        using (SHA256 sha256Hash = SHA256.Create())
        {
            byte[] bytes = sha256Hash.ComputeHash(Encoding.UTF8.GetBytes(hwid));
            return Convert.ToBase64String(bytes);
        }
    }

    public async Task<AuthResult> ActivateUser(string licenseKey, string username = null)
    {
        return await AuthenticateUser(licenseKey, username, "activate");
    }

    public async Task<AuthResult> ValidateUser(string licenseKey, string username = null)
    {
        return await AuthenticateUser(licenseKey, username, "validate");
    }

    private async Task<AuthResult> AuthenticateUser(string licenseKey, string username, string action)
    {
        try
        {
            var request = new
            {
                api_key = apiKey,
                license_key = licenseKey,
                hwid = GenerateHWID(),
                username = username,
                action = action
            };

            string jsonContent = JsonConvert.SerializeObject(request);
            var content = new StringContent(jsonContent, Encoding.UTF8, "application/json");

            HttpResponseMessage response = await httpClient.PostAsync($"{API_BASE_URL}/auth-api/validate", content);
            string responseBody = await response.Content.ReadAsStringAsync();

            var result = JsonConvert.DeserializeObject<AuthResponse>(responseBody);
            
            return new AuthResult
            {
                Success = result.success,
                Message = result.message,
                Error = result.error,
                User = result.user
            };
        }
        catch (Exception ex)
        {
            return new AuthResult
            {
                Success = false,
                Error = $"Connection error: {ex.Message}"
            };
        }
    }
}`}
                  />
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-4 text-green-400 font-jetbrains-mono">Step 2: Create Data Models</h3>
                  <CodeBlock 
                    language="csharp"
                    code={`public class AuthResult
{
    public bool Success { get; set; }
    public string Message { get; set; }
    public string Error { get; set; }
    public User User { get; set; }
}

public class AuthResponse
{
    public bool success { get; set; }
    public string message { get; set; }
    public string error { get; set; }
    public User user { get; set; }
}

public class User
{
    public string username { get; set; }
    public string hwid { get; set; }
    public DateTime created_at { get; set; }
    public DateTime? expires_at { get; set; }
    public DateTime last_login { get; set; }
}`}
                  />
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-4 text-green-400 font-jetbrains-mono">Step 3: Usage Example</h3>
                  <CodeBlock 
                    language="csharp"
                    code={`class Program
{
    static async Task Main(string[] args)
    {
        // Replace with your actual API key from dashboard
        string apiKey = "your_api_key_here";
        NOCXAuth auth = new NOCXAuth(apiKey);

        Console.WriteLine("Enter your license key:");
        string licenseKey = Console.ReadLine();

        Console.WriteLine("Enter your username (optional):");
        string username = Console.ReadLine();

        // Try to activate first (for new users)
        AuthResult result = await auth.ActivateUser(licenseKey, username);

        if (result.Success)
        {
            Console.WriteLine($"✅ {result.Message}");
            Console.WriteLine($"Welcome, {result.User.username}!");
            
            if (result.User.expires_at.HasValue)
            {
                Console.WriteLine($"License expires: {result.User.expires_at.Value}");
            }
            else
            {
                Console.WriteLine("License never expires");
            }
        }
        else
        {
            Console.WriteLine($"❌ {result.Error}");
            
            // If activation fails, try validation (returning user)
            result = await auth.ValidateUser(licenseKey, username);
            
            if (result.Success)
            {
                Console.WriteLine($"✅ Welcome back, {result.User.username}!");
            }
            else
            {
                Console.WriteLine($"❌ Authentication failed: {result.Error}");
                Environment.Exit(1);
            }
        }

        Console.WriteLine("Authentication successful! Your application can now continue...");
        Console.ReadKey();
    }
}`}
                  />
                </div>

                <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-blue-400 mb-3 font-jetbrains-mono">
                    💡 Pro Tips
                  </h4>
                  <ul className="space-y-2 text-gray-300 text-sm font-jetbrains-mono">
                    <li>• Store the API key securely (use environment variables or encrypted config)</li>
                    <li>• Always validate returning users to check for account status changes</li>
                    <li>• Handle network errors gracefully with retry logic</li>
                    <li>• Consider caching successful validations for offline scenarios</li>
                    <li>• Never store license keys in plain text</li>
                  </ul>
                </div>
              </div>
            )}

            {/* API Reference Tab */}
            {activeTab === 'api' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold mb-4 font-jetbrains-mono">API Reference</h2>
                  <p className="text-gray-300 font-jetbrains-mono leading-relaxed mb-6">
                    Complete API documentation for the NOCXAuth authentication endpoint.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold mb-4 text-green-400 font-jetbrains-mono">Authentication Endpoint</h3>
                  <div className="bg-gray-700/50 p-4 rounded-lg mb-6">
                    <code className="text-green-400 font-jetbrains-mono">
                      POST /api/auth-api/validate
                    </code>
                  </div>

                  <h4 className="text-lg font-semibold mb-3 text-gray-200 font-jetbrains-mono">Request Body</h4>
                  <CodeBlock 
                    language="json"
                    code={`{
  "api_key": "your_application_api_key",
  "license_key": "user_license_key", 
  "hwid": "hardware_identifier",
  "username": "optional_username",
  "action": "activate" // or "validate"
}`}
                  />
                </div>

                <div>
                  <h4 className="text-lg font-semibold mb-3 text-gray-200 font-jetbrains-mono">Success Response</h4>
                  <CodeBlock 
                    language="json"
                    code={`{
  "success": true,
  "message": "User activated successfully",
  "user": {
    "username": "john_doe",
    "hwid": "abc123...",
    "created_at": "2025-01-16T10:30:00Z",
    "expires_at": "2025-12-31T23:59:59Z", // or null
    "last_login": "2025-01-16T10:30:00Z"
  }
}`}
                  />
                </div>

                <div>
                  <h4 className="text-lg font-semibold mb-3 text-gray-200 font-jetbrains-mono">Error Response</h4>
                  <CodeBlock 
                    language="json"
                    code={`{
  "success": false,
  "error": "Invalid license key"
}`}
                  />
                </div>

                <div>
                  <h4 className="text-lg font-semibold mb-3 text-gray-200 font-jetbrains-mono">Possible Error Messages</h4>
                  <div className="bg-gray-700/50 p-6 rounded-lg">
                    <ul className="space-y-2 text-gray-300 font-jetbrains-mono text-sm">
                      <li>• <code className="text-red-400">"API key, license key, and HWID are required"</code></li>
                      <li>• <code className="text-red-400">"Invalid API key"</code></li>
                      <li>• <code className="text-red-400">"Invalid license key"</code></li>
                      <li>• <code className="text-red-400">"License has expired"</code></li>
                      <li>• <code className="text-red-400">"License has reached maximum uses"</code></li>
                      <li>• <code className="text-red-400">"User account is disabled"</code></li>
                      <li>• <code className="text-red-400">"User account has expired"</code></li>
                      <li>• <code className="text-red-400">"User not found. Please activate first."</code></li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="text-lg font-semibold mb-3 text-gray-200 font-jetbrains-mono">HTTP Status Codes</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-700/50 p-4 rounded-lg">
                      <h5 className="font-semibold text-green-400 mb-2">200 OK</h5>
                      <p className="text-sm text-gray-300 font-jetbrains-mono">
                        Request successful, user authenticated
                      </p>
                    </div>
                    <div className="bg-gray-700/50 p-4 rounded-lg">
                      <h5 className="font-semibold text-yellow-400 mb-2">400 Bad Request</h5>
                      <p className="text-sm text-gray-300 font-jetbrains-mono">
                        Invalid request data or license issues
                      </p>
                    </div>
                    <div className="bg-gray-700/50 p-4 rounded-lg">
                      <h5 className="font-semibold text-red-400 mb-2">401 Unauthorized</h5>
                      <p className="text-sm text-gray-300 font-jetbrains-mono">
                        Invalid or missing API key
                      </p>
                    </div>
                    <div className="bg-gray-700/50 p-4 rounded-lg">
                      <h5 className="font-semibold text-red-400 mb-2">404 Not Found</h5>
                      <p className="text-sm text-gray-300 font-jetbrains-mono">
                        User not found (for validate action)
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-orange-900/20 border border-orange-700/50 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-orange-400 mb-3 font-jetbrains-mono">
                    🔒 Security Best Practices
                  </h4>
                  <ul className="space-y-2 text-gray-300 text-sm font-jetbrains-mono">
                    <li>• Always use HTTPS for API requests</li>
                    <li>• Never expose your API key in client-side code</li>
                    <li>• Implement rate limiting in your application</li>
                    <li>• Validate user input before sending to API</li>
                    <li>• Store sensitive data securely</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}