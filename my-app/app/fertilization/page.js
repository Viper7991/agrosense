"use client";
import { useState } from 'react';

export default function FertilizationAdvisor() {
    const [isFetching, setIsFetching] = useState(false);
    const [advisory, setAdvisory] = useState(null);
    const [pincode, setPincode] = useState('');
    const [activeLocation, setActiveLocation] = useState('');

    // Extracted logic to handle both Pincode and GPS requests
    const fetchAdvisoryData = async (queryType, queryValue) => {
        setIsFetching(true);
        setAdvisory(null);

        try {
            let url = '/api/weather?';
            let locationLabel = '';

            if (queryType === 'pincode') {
                url += `pincode=${queryValue}`;
                locationLabel = `Pincode: ${queryValue}`;
            } else if (queryType === 'gps') {
                url += `lat=${queryValue.lat}&lon=${queryValue.lon}`;
                locationLabel = "Current GPS Location";
            }

            const res = await fetch(url);
            const data = await res.json();

            if (!res.ok) throw new Error(data.error || 'Failed to fetch advisory');

            // Update the UI with real data
            setActiveLocation(`${locationLabel} (${data.locationName || 'Unknown City'})`);
            setAdvisory({
                currentStatus: data.currentStatus,
                recommendation: data.recommendation,
                forecast: data.forecast
            });

        } catch (error) {
            alert(`Error: ${error.message}`);
        } finally {
            setIsFetching(false);
        }
    };

    // Update the submit handler for the Pincode form
    const handlePincodeSubmit = (e) => {
        e.preventDefault();
        if (pincode.trim().length < 4) {
            alert("Please enter a valid pincode.");
            return;
        }
        fetchAdvisoryData('pincode', pincode.trim());
    };

    // Update the GPS auto-detect handler
    const handleAutoDetect = () => {
        setPincode('');
        if (navigator.geolocation) {
            setIsFetching(true); // Show loading state while waiting for GPS permission
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    fetchAdvisoryData('gps', {
                        lat: position.coords.latitude,
                        lon: position.coords.longitude
                    });
                },
                (error) => {
                    setIsFetching(false);
                    alert("Unable to retrieve your location. Please check browser permissions or use a pincode.");
                }
            );
        } else {
            alert("Geolocation is not supported by your browser.");
        }
    };

    return (
        <div className="max-w-5xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-8 font-sans">
            
            {/* Main Container */}
            <div className="bg-[#111] rounded-2xl shadow-xl shadow-black/50 border border-gray-800 overflow-hidden">
                <div className="bg-gradient-to-r from-green-900/40 to-[#111] border-b border-gray-800 px-8 py-6">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Climate-Aware Fertilization Advisor</h1>
                    <p className="text-green-400/80 text-sm sm:text-base mt-2">
                        Plan your nutrient application based on live weather parameters to maximize efficiency and minimize waste.
                    </p>
                </div>

                <div className="p-8 space-y-8">
                    {/* Input/Action Section */}
                    <div className="bg-[#1a1a1a] border border-gray-800 rounded-xl p-6 space-y-5 shadow-inner">
                        <div>
                            <h2 className="text-lg font-bold text-gray-200">Check Application Window</h2>
                            <p className="text-sm text-gray-400 mt-1">
                                Enter a specific pincode or use your GPS location to fetch real-time weather data for fertilization planning.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                            {/* Pincode Search Form */}
                            <form onSubmit={handlePincodeSubmit} className="flex-1 flex gap-3">
                                <input
                                    type="text"
                                    value={pincode}
                                    onChange={(e) => setPincode(e.target.value)}
                                    placeholder="Enter Pincode (e.g., 110001)"
                                    className="flex-1 bg-[#111] border border-gray-700 text-white placeholder-gray-500 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500/50 focus:border-green-500 min-w-0 transition-colors outline-none"
                                />
                                <button
                                    type="submit"
                                    disabled={isFetching || !pincode.trim()}
                                    className={`px-6 py-2.5 font-bold rounded-lg transition-all duration-300 whitespace-nowrap shadow-md ${
                                        !pincode.trim() 
                                            ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700' 
                                            : isFetching 
                                                ? 'bg-green-600/50 text-white cursor-wait' 
                                                : 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-500 hover:to-emerald-500 hover:shadow-[0_0_15px_rgba(16,185,129,0.2)] border border-green-500/50'
                                    }`}
                                >
                                    Search
                                </button>
                            </form>

                            <span className="text-gray-600 font-bold text-center sm:px-2 text-sm">OR</span>

                            {/* Auto-Detect Button */}
                            <button
                                onClick={handleAutoDetect}
                                disabled={isFetching}
                                className={`px-6 py-2.5 font-bold rounded-lg border transition-all duration-300 whitespace-nowrap flex items-center justify-center gap-2 ${
                                    isFetching 
                                        ? 'bg-gray-800 text-gray-500 border-gray-700 cursor-wait' 
                                        : 'bg-[#111] text-gray-200 border-gray-700 hover:bg-gray-800 hover:text-white hover:border-gray-500 shadow-sm'
                                }`}
                            >
                                <span>📍</span> Use Current Location
                            </button>
                        </div>
                    </div>

                    {/* Results Section */}
                    {advisory && (
                        <div className="space-y-8 animate-fade-in pt-4 border-t border-gray-800">
                            {/* Location Indicator */}
                            <div className="inline-flex items-center gap-2 text-sm text-gray-300 bg-[#1a1a1a] px-4 py-2 rounded-lg border border-gray-800">
                                <span className="font-bold text-gray-100">Showing advisory for:</span> {activeLocation}
                            </div>

                            {/* Top Level Recommendation Banner */}
                            <div className={`p-6 rounded-xl border-l-4 shadow-lg ${
                                advisory.currentStatus === 'Optimal' ? 'bg-green-900/10 border-green-500 shadow-green-900/5' :
                                advisory.currentStatus === 'Avoid' ? 'bg-red-900/10 border-red-500 shadow-red-900/5' :
                                'bg-yellow-900/10 border-yellow-500 shadow-yellow-900/5'
                            }`}>
                                <h3 className="text-xl font-bold text-gray-100 mb-2 flex items-center gap-2">
                                    Actionable Insight:
                                    <span className={
                                        advisory.currentStatus === 'Optimal' ? 'text-green-400' :
                                        advisory.currentStatus === 'Avoid' ? 'text-red-400' :
                                        'text-yellow-400'
                                    }>{advisory.currentStatus}</span>
                                </h3>
                                <p className="text-gray-300 leading-relaxed text-base">{advisory.recommendation}</p>
                            </div>

                            {/* 3-Day Forecast Grid */}
                            <div>
                                <h3 className="text-xl font-bold text-gray-100 mb-5 border-b border-gray-800 pb-3">3-Day Application Forecast</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {advisory.forecast.map((day, index) => (
                                        <div key={index} className="border border-gray-800 rounded-xl p-5 bg-[#161616] shadow-inner hover:border-gray-600 transition-colors duration-300">
                                            <div className="flex justify-between items-center mb-5 border-b border-gray-800 pb-3">
                                                <span className="font-bold text-gray-200 text-lg">{day.day}</span>
                                                <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                                                    day.suitability === 'Optimal' ? 'bg-green-900/30 text-green-400 border-green-800/50' :
                                                    day.suitability === 'Avoid' ? 'bg-red-900/30 text-red-400 border-red-800/50' :
                                                    'bg-yellow-900/30 text-yellow-400 border-yellow-800/50'
                                                }`}>
                                                    {day.suitability}
                                                </span>
                                            </div>

                                            <div className="space-y-3 text-sm text-gray-400">
                                                <div className="flex justify-between items-center">
                                                    <span>🌡️ Temp:</span> <span className="font-medium text-gray-200">{day.temp}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span>💧 Humidity:</span> <span className="font-medium text-gray-200">{day.humidity}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span>💨 Wind:</span> <span className="font-medium text-gray-200">{day.wind}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span>🌧️ Rain:</span> <span className="font-medium text-gray-200">{day.rain}</span>
                                                </div>
                                            </div>

                                            <div className="mt-5 pt-4 border-t border-gray-800 text-xs italic text-gray-500 text-center leading-relaxed">
                                                "{day.reason}"
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}