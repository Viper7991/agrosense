"use client";
import { useState, useRef } from 'react';

export default function DiseaseDetection() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [location, setLocation] = useState({ latitude: '', longitude: '' });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null); // <-- NEW: State to track errors
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setSelectedImage(URL.createObjectURL(file));
      setResult(null);
      setError(null); // Clear errors when user uploads a new image
    }
  };

  const handleGetLocation = () => {
    setError(null); // Clear previous errors
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude.toFixed(6),
            longitude: position.coords.longitude.toFixed(6)
          });
        }, 
        () => setError("Unable to retrieve location. Please check browser permissions.") // <-- Replaced alert
      );
    } else {
      setError("Geolocation is not supported by your browser."); // <-- Replaced alert
    }
  };

  const handleAnalyze = async () => {
    setError(null); // Clear previous errors before starting
    
    if (!imageFile || !location.latitude) {
      setError("Please upload an image AND auto-detect your location first."); // <-- Replaced alert
      return;
    }
    
    setIsAnalyzing(true);
    setResult(null);

    const formData = new FormData();
    formData.append('file', imageFile);
    formData.append('latitude', location.latitude);
    formData.append('longitude', location.longitude);

    try {
      const response = await fetch('http://127.0.0.1:8000/predict-disease', {
        method: 'POST',
        body: formData, 
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.detail || 'Failed to analyze image on the server.');
      }

      setResult(data);

    } catch (err) {
      setError(err.message); // <-- Replaced alert
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-8 font-sans">
      
      <div className="bg-[#111] rounded-2xl shadow-xl shadow-black/50 border border-gray-800 overflow-hidden">
        
        <div className="bg-gradient-to-r from-green-900/40 to-[#111] border-b border-gray-800 px-8 py-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Crop Disease Detection</h1>
          <p className="text-green-400/80 text-sm sm:text-base mt-2">
            Take a photo of a sick leaf. Our AI analyzes it locally and checks live weather data to assess risks.
          </p>
        </div>

        <div className="p-8 space-y-8">
          
          {/* NEW: In-Page Error Banner */}
          {error && (
            <div className="bg-red-900/20 border-l-4 border-red-500 p-4 rounded-r-xl flex justify-between items-start animate-fade-in">
              <div className="flex items-center gap-3">
                <span className="text-red-400 text-xl">⚠️</span>
                <p className="text-red-200 text-sm font-medium">{error}</p>
              </div>
              <button 
                onClick={() => setError(null)} 
                className="text-red-400/60 hover:text-red-300 transition-colors"
                aria-label="Dismiss error"
              >
                ✖
              </button>
            </div>
          )}

          {/* Step 1: Location Auto-Detect */}
          <div className="bg-[#1a1a1a] border border-gray-700 rounded-2xl p-6">
            <h2 className="text-sm font-bold text-gray-300 mb-3 uppercase tracking-wider">Step 1: Weather Context</h2>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <button 
                onClick={handleGetLocation}
                className="bg-gray-800 border border-gray-600 text-gray-200 text-sm font-bold py-2.5 px-5 rounded-xl hover:bg-gray-700 hover:text-white transition-all shadow-sm"
              >
                📍 Auto-Detect Location
              </button>
              <div className="text-sm text-gray-400">
                {location.latitude 
                  ? <span className="text-green-400 font-medium">✅ Coordinates secured: {location.latitude}, {location.longitude}</span> 
                  : "Required to assess climate risks (humidity & temp)."}
              </div>
            </div>
          </div>

          {/* Step 2: Image Upload / Capture Section */}
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-700 rounded-2xl p-8 bg-[#1a1a1a] hover:border-green-500/50 hover:bg-[#1f1f1f] transition-all duration-300 group">
            {selectedImage ? (
              <div className="space-y-5 w-full flex flex-col items-center animate-fade-in">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={selectedImage} 
                  alt="Selected crop leaf" 
                  className="max-h-72 object-contain rounded-xl shadow-lg border border-gray-700"
                />
                <button 
                  onClick={() => {
                    setSelectedImage(null);
                    setImageFile(null);
                    setResult(null);
                    setError(null); // Clear errors if they remove the image
                  }}
                  className="text-sm text-red-400 hover:text-red-300 font-semibold px-4 py-2 rounded-lg hover:bg-red-900/20 transition-colors"
                >
                  🗑️ Remove and take another photo
                </button>
              </div>
            ) : (
              <div className="text-center w-full max-w-sm mx-auto">
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform duration-300 drop-shadow-lg">📷</div>
                <p className="text-gray-200 font-bold text-lg mb-2">Upload or capture a leaf image</p>
                <p className="text-sm text-gray-500 mb-8">
                  Ensure the affected area is clearly visible and well-lit for the best AI accuracy.
                </p>
                <input 
                  type="file" 
                  accept="image/*" 
                  capture="environment"
                  onChange={handleImageChange}
                  className="hidden" 
                  ref={fileInputRef}
                />
                <button 
                  onClick={() => fileInputRef.current.click()}
                  className="w-full bg-[#111] border border-gray-600 text-gray-200 font-bold py-3 px-6 rounded-xl shadow-sm hover:bg-gray-800 hover:border-gray-500 hover:text-white transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <span>+</span> Open Camera / Gallery
                </button>
              </div>
            )}
          </div>

          {/* Action Button */}
          <button 
            onClick={handleAnalyze}
            disabled={!selectedImage || !location.latitude || isAnalyzing}
            className={`w-full font-bold py-4 px-4 rounded-xl text-lg transition-all duration-300 shadow-md ${
              (!selectedImage || !location.latitude)
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700' :
              isAnalyzing 
                ? 'bg-green-600/50 text-white cursor-wait' : 
                'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-500 hover:to-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_25px_rgba(16,185,129,0.3)] border border-green-500/50'
            }`}
          >
            {isAnalyzing ? 'Analyzing Image & Weather Data...' : 'Analyze Crop Health'}
          </button>

          {/* Results Section */}
          {result && (
            <div className="mt-10 border-t border-gray-800 pt-8 animate-fade-in">
              <h2 className="text-2xl font-bold text-white mb-6 tracking-tight">Diagnostic Results</h2>
              
              <div className="space-y-5">
                {/* Diagnosis Alert */}
                <div className={`${result.diagnosis.includes("Healthy") ? "bg-green-900/10 border-green-500" : "bg-red-900/10 border-red-500"} border-l-4 p-6 rounded-r-xl shadow-inner relative overflow-hidden`}>
                  <div className={`absolute top-0 right-0 w-32 h-32 rounded-full -mr-10 -mt-10 blur-2xl ${result.diagnosis.includes("Healthy") ? "bg-green-500/5" : "bg-red-500/5"}`}></div>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
                    <div>
                      <h3 className={`${result.diagnosis.includes("Healthy") ? "text-green-400" : "text-red-400"} font-extrabold text-xl mb-1`}>{result.diagnosis}</h3>
                      <p className={`${result.diagnosis.includes("Healthy") ? "text-green-300/80" : "text-red-300/80"} text-sm font-medium`}>AI Confidence Score: <span className={`${result.diagnosis.includes("Healthy") ? "text-green-300" : "text-red-300"} font-bold`}>{result.confidence}%</span></p>
                    </div>
                    {!result.diagnosis.includes("Healthy") && (
                      <span className="bg-red-900/40 border border-red-800/50 text-red-300 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                        Action Required
                      </span>
                    )}
                  </div>
                </div>

                {/* Climate Risk Assessment */}
                <div className="bg-blue-900/10 border border-blue-800/30 p-6 rounded-xl shadow-inner">
                  <h4 className="font-bold text-blue-300 mb-2 flex items-center gap-2 text-lg">
                    <span>🌦️</span> Climate Risk Assessment: 
                    <span className={result.weatherRisk === "High" ? "text-red-400" : result.weatherRisk === "Moderate" ? "text-yellow-400" : "text-green-400"}>{result.weatherRisk}</span>
                  </h4>
                  <p className="text-base text-blue-200/80 leading-relaxed">{result.weatherContext}</p>
                </div>

                {/* Recommended Action */}
                <div className="bg-green-900/10 border border-green-800/30 p-6 rounded-xl shadow-inner">
                  <h4 className="font-bold text-green-400 mb-2 flex items-center gap-2 text-lg">
                    <span>📋</span> Recommended Action
                  </h4>
                  <p className="text-base text-green-200/80 leading-relaxed">{result.action}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}