import Link from 'next/link';

export default function Home() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-16 sm:px-6 lg:px-8 space-y-16 font-sans">
      
      {/* Header Section */}
      <header className="text-center max-w-3xl mx-auto">
        <span className="inline-block py-1 px-4 rounded-full bg-green-900/30 border border-green-700/50 text-green-400 text-sm font-semibold tracking-wide mb-4">
          Smart Farming Assistant
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-6 tracking-tight">
          Welcome to <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">AgroSense</span>
        </h1>
        <p className="text-lg sm:text-xl text-gray-400 leading-relaxed">
          Your IoT-free, climate-aware assistant for precision agriculture. Get data-driven insights tailored to your farm without expensive hardware.
        </p>
      </header>

      {/* Feature Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Phase 1: Crop Planning */}
        <div className="group relative bg-[#111] rounded-2xl shadow-sm hover:shadow-xl hover:shadow-green-900/10 border border-gray-800 p-8 transition-all duration-300 hover:-translate-y-1 hover:border-green-800 flex flex-col">
          <div className="w-14 h-14 bg-green-900/20 border border-green-800/50 rounded-xl flex items-center justify-center text-2xl mb-6 group-hover:scale-110 group-hover:bg-green-900/40 transition-all duration-300">
            📊
          </div>
          <h2 className="text-xl font-bold text-gray-100 mb-3">Pre-Season Planning</h2>
          <p className="text-gray-400 mb-8 leading-relaxed flex-grow">
            Input your soil test results (N, P, K, pH) and location to get optimal crop recommendations based on seasonal weather forecasts.
          </p>
          <Link 
            href="/crop-planning" 
            className="inline-flex items-center text-green-400 font-semibold group-hover:text-green-300 transition-colors"
          >
            Start Planning 
            <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </div>

        {/* Phase 2: Disease Detection */}
        <div className="group relative bg-[#111] rounded-2xl shadow-sm hover:shadow-xl hover:shadow-green-900/10 border border-gray-800 p-8 transition-all duration-300 hover:-translate-y-1 hover:border-green-800 flex flex-col">
          <div className="w-14 h-14 bg-green-900/20 border border-green-800/50 rounded-xl flex items-center justify-center text-2xl mb-6 group-hover:scale-110 group-hover:bg-green-900/40 transition-all duration-300">
            🌿
          </div>
          <h2 className="text-xl font-bold text-gray-100 mb-3">Disease Detection</h2>
          <p className="text-gray-400 mb-8 leading-relaxed flex-grow">
            Upload a photo of a crop leaf. Our mobile-optimized AI will diagnose diseases and assess risks using real-time weather data.
          </p>
          <Link 
            href="/disease-detection" 
            className="inline-flex items-center text-green-400 font-semibold group-hover:text-green-300 transition-colors"
          >
            Analyze Crop 
            <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </div>

        {/* Phase 3: Fertilization */}
        <div className="group relative bg-[#111] rounded-2xl shadow-sm hover:shadow-xl hover:shadow-green-900/10 border border-gray-800 p-8 transition-all duration-300 hover:-translate-y-1 hover:border-green-800 flex flex-col">
          <div className="w-14 h-14 bg-green-900/20 border border-green-800/50 rounded-xl flex items-center justify-center text-2xl mb-6 group-hover:scale-110 group-hover:bg-green-900/40 transition-all duration-300">
            🌦️
          </div>
          <h2 className="text-xl font-bold text-gray-100 mb-3">Fertilization Advisor</h2>
          <p className="text-gray-400 mb-8 leading-relaxed flex-grow">
            Stop relying on fixed schedules. Get dynamic fertilizer application windows based on live temperature, humidity, and rainfall predictions.
          </p>
          <Link 
            href="/fertilization" 
            className="inline-flex items-center text-green-400 font-semibold group-hover:text-green-300 transition-colors"
          >
            Get Advisory 
            <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </div>

      </div>
    </div>
  );
}