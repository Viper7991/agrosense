"use client";
import { useState } from 'react';

export default function DiseaseDetection() {
  const [formData, setFormData] = useState({
    fname: '',
    lname: '',
    email: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/backend/api/auth/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.msg || 'Failed to submit your query.');
      }

      setResult(data);
      setFormData({ fname: '', lname: '', email: '', message: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-8 font-sans">
      
      <div className="bg-[#111] rounded-2xl shadow-xl shadow-black/50 border border-gray-800 overflow-hidden">
        
        <div className="bg-linear-to-r from-green-900/40 to-[#111] border-b border-gray-800 px-8 py-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Disease Support Query</h1>
          <p className="text-green-400/80 text-sm sm:text-base mt-2">
            Submit a crop disease issue to your backend support route and store the query for follow-up.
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

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400">First Name</label>
                <input
                  type="text"
                  name="fname"
                  value={formData.fname}
                  onChange={handleChange}
                  className="w-full mt-1 bg-[#1a1a1a] border border-gray-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="text-sm text-gray-400">Last Name</label>
                <input
                  type="text"
                  name="lname"
                  value={formData.lname}
                  onChange={handleChange}
                  className="w-full mt-1 bg-[#1a1a1a] border border-gray-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-400">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full mt-1 bg-[#1a1a1a] border border-gray-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="text-sm text-gray-400">Disease Description / Query</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={5}
                className="w-full mt-1 bg-[#1a1a1a] border border-gray-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-green-500/50 focus:border-green-500 outline-none"
                placeholder="Describe symptoms, crop type, and when you observed the issue..."
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full font-bold py-4 px-4 rounded-xl text-lg transition-all duration-300 shadow-md ${
                isSubmitting
                  ? 'bg-green-600/50 text-white cursor-wait'
                    : 'bg-linear-to-r from-green-600 to-emerald-600 text-white hover:from-green-500 hover:to-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_25px_rgba(16,185,129,0.3)] border border-green-500/50'
              }`}
            >
              {isSubmitting ? 'Submitting Query...' : 'Submit Disease Query'}
            </button>
          </form>

          {/* Results Section */}
          {result && (
            <div className="mt-10 border-t border-gray-800 pt-8 animate-fade-in">
              <h2 className="text-2xl font-bold text-white mb-6 tracking-tight">Diagnostic Results</h2>
              
              <div className="space-y-5">
                <div className="bg-green-900/10 border border-green-800/30 p-6 rounded-xl shadow-inner">
                  <h4 className="font-bold text-green-400 mb-2 flex items-center gap-2 text-lg">
                    <span>✅</span> Submission Status
                  </h4>
                  <p className="text-base text-green-200/80 leading-relaxed">{result.msg}</p>
                </div>

                <div className="bg-[#1a1a1a] border border-gray-700 p-6 rounded-xl shadow-inner">
                  <h4 className="font-bold text-gray-200 mb-3 text-lg">Saved Query</h4>
                  <p className="text-gray-300"><span className="text-gray-500">Name:</span> {result.user?.fname} {result.user?.lname}</p>
                  <p className="text-gray-300"><span className="text-gray-500">Email:</span> {result.user?.email}</p>
                  <p className="text-gray-300 mt-2"><span className="text-gray-500">Message:</span> {result.user?.message}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}