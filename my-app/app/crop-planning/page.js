"use client";
import { useState } from 'react';

export default function CropPlanning() {
  const [cropName, setCropName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [cropResult, setCropResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!cropName.trim()) {
      setError('Please enter a crop name.');
      return;
    }

    setIsLoading(true);
    setError('');
    setCropResult(null);

    try {
      const response = await fetch(`/api/backend/api/auth/getcrop/${encodeURIComponent(cropName.trim())}`, {
        method: 'GET',
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to fetch crop details');

      setCropResult(data.data);

    } catch (error) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-8 font-sans">
      
      {/* Form Container */}
      <div className="bg-[#111] rounded-2xl shadow-xl shadow-black/50 border border-gray-800 overflow-hidden">
        <div className="bg-linear-to-r from-green-900/40 to-[#111] border-b border-gray-800 px-8 py-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Crop Pesticide Planner</h1>
          <p className="text-green-400/80 text-sm sm:text-base mt-2">Search a crop name to retrieve suitable and unsuitable pesticide guidance from your Node server.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-400">Crop Name</label>
            <input
              type="text"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              placeholder="e.g. rice, wheat, cotton"
              className="w-full bg-[#1a1a1a] border border-gray-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 transition-colors outline-none"
              required
            />
          </div>

          <button type="submit" disabled={isLoading} className={`w-full text-white font-bold py-4 text-lg rounded-xl transition-all duration-300 ${isLoading ? 'bg-green-600/50 cursor-not-allowed' : 'bg-linear-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.15)] hover:shadow-[0_0_25px_rgba(16,185,129,0.3)]'}`}>
            {isLoading ? 'Fetching Crop Guidance...' : 'Get Crop Guidance'}
          </button>

          {error && (
            <p className="text-red-300 text-sm bg-red-900/20 border border-red-900/40 rounded-lg px-4 py-3">{error}</p>
          )}
        </form>
      </div>

      {/* Results Section */}
      {cropResult && (
        <div className="bg-[#111] rounded-2xl shadow-xl shadow-black/50 border border-gray-800 p-8 animate-fade-in">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white tracking-tight">Guidance for {cropResult.name}</h2>
            <p className="text-gray-400 mt-2">Data served from your Node backend route: <span className="text-green-400">/api/auth/getcrop/:name</span></p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-green-900/10 border border-green-800/30 rounded-xl p-6">
              <h3 className="text-lg font-bold text-green-300 mb-4">Suitable Pesticides</h3>
              <ul className="space-y-2 text-gray-200">
                {cropResult.suitable_pesticides?.length ? (
                  cropResult.suitable_pesticides.map((item, index) => (
                    <li key={`${item}-${index}`} className="bg-[#1a1a1a] border border-green-900/40 rounded-lg px-3 py-2">{item}</li>
                  ))
                ) : (
                  <li className="text-gray-500">No records available.</li>
                )}
              </ul>
            </div>

            <div className="bg-red-900/10 border border-red-800/30 rounded-xl p-6">
              <h3 className="text-lg font-bold text-red-300 mb-4">Not Suitable Pesticides</h3>
              <ul className="space-y-2 text-gray-200">
                {cropResult.not_suitable_pesticides?.length ? (
                  cropResult.not_suitable_pesticides.map((item, index) => (
                    <li key={`${item}-${index}`} className="bg-[#1a1a1a] border border-red-900/40 rounded-lg px-3 py-2">{item}</li>
                  ))
                ) : (
                  <li className="text-gray-500">No records available.</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}