"use client";
import { useState } from 'react';

export default function CropPlanning() {
  const [formData, setFormData] = useState({
    nitrogen: '', phosphorus: '', potassium: '', ph: '', latitude: '', longitude: '',
    temperature: '', humidity: '', rainfall: '' // <-- Maintained new state fields
  });

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [selectedCrop, setSelectedCrop] = useState(null); 

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setFormData({
          ...formData,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6)
        });
      }, () => alert("Unable to retrieve location. Please enter manually."));
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setResult(null);
    setSelectedCrop(null);

    try {
      const response = await fetch('http://127.0.0.1:8000/predict-crop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nitrogen: parseInt(formData.nitrogen),
          phosphorus: parseInt(formData.phosphorus),
          potassium: parseInt(formData.potassium),
          ph: parseFloat(formData.ph),
          latitude: parseFloat(formData.latitude),
          longitude: parseFloat(formData.longitude),
          // Send null if the user leaves these blank
          temperature: formData.temperature ? parseFloat(formData.temperature) : null,
          humidity: formData.humidity ? parseFloat(formData.humidity) : null,
          rainfall: formData.rainfall ? parseFloat(formData.rainfall) : null,
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Prediction failed');

      setResult(data);
      
      const firstAvailable = data.categories.grains[0] || data.categories.fruits[0] || data.categories.others[0];
      if (firstAvailable) setSelectedCrop(firstAvailable);

    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const CropColumn = ({ title, icon, crops }) => (
    <div className="bg-[#161616] rounded-xl p-5 border border-gray-800 shadow-inner">
      <h3 className="text-lg font-bold text-gray-100 mb-4 flex items-center gap-3 border-b border-gray-800 pb-3">
        <span className="bg-gray-800/50 p-2 rounded-lg">{icon}</span> {title}
      </h3>
      {crops.length === 0 ? (
        <p className="text-sm text-gray-500 italic text-center py-4">No highly suitable matches in this category.</p>
      ) : (
        <div className="space-y-3">
          {crops.map((crop, index) => (
            <div 
              key={index}
              onClick={() => setSelectedCrop(crop)}
              className={`cursor-pointer rounded-xl border p-4 transition-all duration-200 ${
                selectedCrop?.name === crop.name 
                  ? 'border-green-500 bg-green-900/10 shadow-[0_0_15px_rgba(34,197,94,0.1)] ring-1 ring-green-500' 
                  : 'border-gray-700 bg-[#1a1a1a] hover:border-gray-500 hover:bg-[#222]'
              }`}
            >
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-bold text-gray-100">{crop.name}</h4>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                  crop.match_score >= 80 
                    ? 'bg-green-900/30 text-green-400 border-green-800/50' 
                    : 'bg-yellow-900/30 text-yellow-400 border-yellow-800/50'
                }`}>
                  {crop.match_score}% Match
                </span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-1.5 mt-2 overflow-hidden">
                <div 
                  className={`h-1.5 rounded-full transition-all duration-1000 ${crop.match_score >= 80 ? 'bg-green-500' : 'bg-yellow-500'}`} 
                  style={{ width: `${crop.match_score}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-8 font-sans">
      
      {/* Form Container */}
      <div className="bg-[#111] rounded-2xl shadow-xl shadow-black/50 border border-gray-800 overflow-hidden">
        <div className="bg-gradient-to-r from-green-900/40 to-[#111] border-b border-gray-800 px-8 py-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Pre-Season Strategic Planning</h1>
          <p className="text-green-400/80 text-sm sm:text-base mt-2">Generate absolute suitability scores across different crop categories based on live or simulated data.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-10">
          
          {/* SECTION 1: Soil Data */}
          <div>
            <h2 className="text-lg font-bold text-gray-200 border-b border-gray-800 pb-3 mb-6 flex items-center gap-2">
              <span className="text-green-500">1.</span> Soil Test Results & Location <span className="text-red-400 text-xs font-normal ml-2">*Required</span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 mb-6">
              <div><label className="text-sm font-medium text-gray-400">Nitrogen (N)</label><input type="number" name="nitrogen" value={formData.nitrogen} onChange={handleChange} className="w-full bg-[#1a1a1a] border border-gray-700 rounded-lg p-2.5 mt-1.5 text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-colors outline-none" required /></div>
              <div><label className="text-sm font-medium text-gray-400">Phosphorus (P)</label><input type="number" name="phosphorus" value={formData.phosphorus} onChange={handleChange} className="w-full bg-[#1a1a1a] border border-gray-700 rounded-lg p-2.5 mt-1.5 text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-colors outline-none" required /></div>
              <div><label className="text-sm font-medium text-gray-400">Potassium (K)</label><input type="number" name="potassium" value={formData.potassium} onChange={handleChange} className="w-full bg-[#1a1a1a] border border-gray-700 rounded-lg p-2.5 mt-1.5 text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-colors outline-none" required /></div>
              <div><label className="text-sm font-medium text-gray-400">Soil pH</label><input type="number" step="0.1" name="ph" value={formData.ph} onChange={handleChange} className="w-full bg-[#1a1a1a] border border-gray-700 rounded-lg p-2.5 mt-1.5 text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-colors outline-none" required /></div>
            </div>
            <div className="flex flex-col sm:flex-row gap-5 items-end">
              <div className="flex-1 w-full"><label className="text-sm font-medium text-gray-400">Latitude</label><input type="text" name="latitude" value={formData.latitude} onChange={handleChange} className="w-full bg-[#1a1a1a] border border-gray-700 rounded-lg p-2.5 mt-1.5 text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-colors outline-none" required /></div>
              <div className="flex-1 w-full"><label className="text-sm font-medium text-gray-400">Longitude</label><input type="text" name="longitude" value={formData.longitude} onChange={handleChange} className="w-full bg-[#1a1a1a] border border-gray-700 rounded-lg p-2.5 mt-1.5 text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-colors outline-none" required /></div>
              <button type="button" onClick={handleGetLocation} className="w-full sm:w-auto bg-gray-800 text-gray-200 py-2.5 px-5 border border-gray-700 rounded-lg hover:bg-gray-700 hover:text-white transition-colors whitespace-nowrap flex items-center justify-center gap-2">
                <span>📍</span> Auto-Detect
              </button>
            </div>
          </div>

          {/* SECTION 2: Manual Weather Simulation */}
          <div className="bg-blue-900/10 border border-blue-800/30 rounded-xl p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-500/50"></div>
            <h2 className="text-lg font-bold text-blue-300 mb-2 flex items-center gap-2">
              <span className="text-blue-500">2.</span> Future Season Simulation <span className="text-gray-500 text-xs font-normal ml-2">(Optional Override)</span>
            </h2>
            <p className="text-sm text-gray-400 mb-5 leading-relaxed">
              Leave these blank to use the live OpenWeather API. Fill them out to simulate a specific upcoming season (e.g., testing crops for an upcoming drought).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div><label className="text-sm font-medium text-blue-200/70">Est. Temp (°C)</label><input type="number" step="0.1" name="temperature" value={formData.temperature} onChange={handleChange} className="w-full bg-[#111] border border-blue-900/50 rounded-lg p-2.5 mt-1.5 text-white placeholder-gray-600 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-colors outline-none" placeholder="e.g. 32" /></div>
              <div><label className="text-sm font-medium text-blue-200/70">Est. Humidity (%)</label><input type="number" step="0.1" name="humidity" value={formData.humidity} onChange={handleChange} className="w-full bg-[#111] border border-blue-900/50 rounded-lg p-2.5 mt-1.5 text-white placeholder-gray-600 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-colors outline-none" placeholder="e.g. 60" /></div>
              <div><label className="text-sm font-medium text-blue-200/70">Est. Rainfall (mm)</label><input type="number" step="0.1" name="rainfall" value={formData.rainfall} onChange={handleChange} className="w-full bg-[#111] border border-blue-900/50 rounded-lg p-2.5 mt-1.5 text-white placeholder-gray-600 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-colors outline-none" placeholder="e.g. 150" /></div>
            </div>
          </div>

          <button type="submit" disabled={isLoading} className={`w-full text-white font-bold py-4 text-lg rounded-xl transition-all duration-300 ${isLoading ? 'bg-green-600/50 cursor-not-allowed' : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.15)] hover:shadow-[0_0_25px_rgba(16,185,129,0.3)]'}`}>
            {isLoading ? 'Analyzing Environmental Data...' : 'Generate Ranked Crop Plan'}
          </button>
        </form>
      </div>

      {/* Results Section */}
      {result && (
        <div className="bg-[#111] rounded-2xl shadow-xl shadow-black/50 border border-gray-800 p-8 animate-fade-in">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
            <h2 className="text-2xl font-bold text-white tracking-tight">Categorized Suitability Analysis</h2>
            
            {/* Context Badges */}
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className={`px-3 py-1.5 rounded-full border ${result.weather_context.source === 'Manual Simulation' ? 'bg-purple-900/30 text-purple-300 border-purple-800/50' : 'bg-blue-900/30 text-blue-300 border-blue-800/50'}`}>
                📡 Source: {result.weather_context.source}
              </span>
              <span className="bg-gray-800 text-gray-300 px-3 py-1.5 rounded-full border border-gray-700">🌡️ {result.weather_context.temperature}°C</span>
              <span className="bg-gray-800 text-gray-300 px-3 py-1.5 rounded-full border border-gray-700">💧 {result.weather_context.humidity}%</span>
              <span className="bg-gray-800 text-gray-300 px-3 py-1.5 rounded-full border border-gray-700">🌧️ {result.weather_context.rainfall}mm</span>
              <span className="bg-gray-800 text-gray-300 px-3 py-1.5 rounded-full border border-gray-700">⛰️ {result.weather_context.altitude_detected}</span>
            </div>
          </div>

          {/* The 3 Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <CropColumn title="Grains & Pulses" icon="🌾" crops={result.categories.grains} />
            <CropColumn title="Fruits" icon="🍎" crops={result.categories.fruits} />
            <CropColumn title="Textiles & Cash" icon="🌿" crops={result.categories.others} />
          </div>

          {/* Selected Crop Advisory Panel */}
          {selectedCrop && (
            <div className="bg-gradient-to-r from-blue-900/20 to-transparent border-l-4 border-blue-500 rounded-r-xl p-6 transition-all duration-300">
              <h4 className="text-blue-300 font-bold text-xl mb-3 flex items-center gap-2">
                📋 Farming Advisory: <span className="text-white">{selectedCrop.name}</span>
              </h4>
              <p className="text-gray-300 leading-relaxed text-base">
                {selectedCrop.advisory}
              </p>
              <div className="mt-4 pt-4 border-t border-blue-900/50 flex items-center gap-2 text-sm text-blue-400 font-medium">
                <span className="bg-blue-900/40 px-2 py-1 rounded">Score</span> Absolute Suitability: {selectedCrop.match_score}%
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}