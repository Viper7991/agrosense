"use client";
import { useState } from 'react';
import Link from 'next/link';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-[#111]/80 backdrop-blur-md border-b border-gray-800 shadow-sm font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-wider group">
              <span className="text-2xl group-hover:scale-110 transition-transform duration-300 drop-shadow-sm">🌱</span>
              <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                AgroSense
              </span>
            </Link>
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-2 lg:space-x-6">
              <Link href="/crop-planning" className="text-gray-300 hover:text-green-400 hover:bg-green-900/20 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-300">
                Crop Planning
              </Link>
              <Link href="/disease-detection" className="text-gray-300 hover:text-green-400 hover:bg-green-900/20 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-300">
                Disease Detection
              </Link>
              <Link href="/fertilization" className="text-gray-300 hover:text-green-400 hover:bg-green-900/20 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-300">
                Fertilization Advisor
              </Link>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="-mr-2 flex md:hidden">
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2.5 rounded-lg text-gray-400 hover:text-green-400 hover:bg-green-900/20 focus:outline-none transition-colors"
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="md:hidden bg-[#161616] border-b border-gray-800 shadow-xl">
          <div className="px-4 pt-2 pb-4 space-y-2 sm:px-3">
            <Link 
              href="/crop-planning" 
              onClick={() => setIsOpen(false)}
              className="block text-gray-300 hover:text-green-400 hover:bg-green-900/20 px-4 py-3 rounded-lg text-base font-medium transition-colors"
            >
              Crop Planning
            </Link>
            <Link 
              href="/disease-detection" 
              onClick={() => setIsOpen(false)}
              className="block text-gray-300 hover:text-green-400 hover:bg-green-900/20 px-4 py-3 rounded-lg text-base font-medium transition-colors"
            >
              Disease Detection
            </Link>
            <Link 
              href="/fertilization" 
              onClick={() => setIsOpen(false)}
              className="block text-gray-300 hover:text-green-400 hover:bg-green-900/20 px-4 py-3 rounded-lg text-base font-medium transition-colors"
            >
              Fertilization Advisor
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}