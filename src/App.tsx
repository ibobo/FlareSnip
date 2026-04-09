import React, { useState, useEffect } from "react";
import { ExternalLink, Shield, ArrowRight } from "lucide-react";
import AdminPanel from "./components/AdminPanel";
import { APP_NAME } from "./const";

function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handlePathChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("popstate", handlePathChange);
    return () => window.removeEventListener("popstate", handlePathChange);
  }, []);

  const navigateToAdmin = () => {
    window.history.pushState({}, "", "/admin");
    setCurrentPath("/admin");
  };

  const navigateToHome = () => {
    window.history.pushState({}, "", "/");
    setCurrentPath("/");
  };

  if (currentPath === "/admin" || currentPath === "/auth/callback") {
    return <AdminPanel />;
  }

  // Home/Landing page
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200/50 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-2">
              <ExternalLink className="w-8 h-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">
                {APP_NAME}
              </span>
            </div>
            <button
              onClick={navigateToAdmin}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 hover:shadow-lg hover:scale-105"
            >
              <Shield className="w-4 h-4" />
              Admin Panel
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-20 text-center">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Powerful URL
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                {" "}
                Shortening
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Create custom short links with our intuitive admin interface.
              Perfect for deployment on Cloudflare Pages with automatic redirect
              generation.
            </p>

            <button
              onClick={navigateToAdmin}
              className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 hover:shadow-xl hover:scale-105"
            >
              Get Started
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Features Section */}
        <div className="py-20 grid md:grid-cols-3 gap-8">
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-sm border border-gray-200/50 hover:shadow-lg transition-all duration-200">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <ExternalLink className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">
              Smart URL Generation
            </h3>
            <p className="text-gray-600">
              Auto-generate unique short URLs using secure algorithms with
              customizable parameters and collision prevention.
            </p>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-sm border border-gray-200/50 hover:shadow-lg transition-all duration-200">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-indigo-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">
              Admin Interface
            </h3>
            <p className="text-gray-600">
              Full-featured admin panel with CRUD operations, search
              functionality, and bulk export capabilities.
            </p>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-sm border border-gray-200/50 hover:shadow-lg transition-all duration-200">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <ArrowRight className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">
              Cloudflare Ready
            </h3>
            <p className="text-gray-600">
              Export _redirects files compatible with Cloudflare Pages for
              seamless deployment and hosting.
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="py-20 text-center">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-12 text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Ready to start shortening URLs?
            </h2>
            <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
              Access the admin panel to create and manage your short URLs with
              our intuitive interface.
            </p>
            <button
              onClick={navigateToAdmin}
              className="bg-white text-blue-600 hover:bg-gray-50 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 hover:shadow-lg inline-flex items-center gap-3"
            >
              Open Admin Panel
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/50 backdrop-blur-sm border-t border-gray-200/50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-500">
            Built with React, TypeScript, and Tailwind CSS. Ready for Cloudflare
            Pages deployment.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
