import React, { useState, useEffect } from 'react';
import {  useNavigate } from 'react-router-dom';

const ExpemLandingPage = () => {
  const navigate = useNavigate(); 
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [currentPrice, setCurrentPrice] = useState(15420.50);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const rect = document.querySelector('.card-container')?.getBoundingClientRect();
      if (rect) {
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20;
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * -20;
        setMousePosition({ x, y });
      }
    };

    // Simulate live price updates
    const priceInterval = setInterval(() => {
      setCurrentPrice(prev => prev + (Math.random() - 0.5) * 10);
    }, 2000);

    document.addEventListener('mousemove', handleMouseMove);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      clearInterval(priceInterval);
    };
  }, []);

const stockData = [
  { symbol: 'NIFTY 50', price: '₹24,567.89', change: '+2.3%', color: 'text-green-400' },
  { symbol: 'SENSEX', price: '₹81,234.56', change: '+1.8%', color: 'text-green-400' },
  { symbol: 'BANKNIFTY', price: '₹52,789.34', change: '-0.5%', color: 'text-red-400' },
  { symbol: 'RELIANCE', price: '₹2,456.78', change: '+3.2%', color: 'text-green-400' },
  { symbol: 'TCS', price: '₹3,789.45', change: '+1.1%', color: 'text-green-400' },
  { symbol: 'INFY', price: '₹1,678.90', change: '-0.8%', color: 'text-red-400' },
  { symbol: 'HDFCBANK', price: '₹1,234.56', change: '+2.5%', color: 'text-green-400' },
  { symbol: 'ICICIBANK', price: '₹987.65', change: '-1.2%', color: 'text-red-400' },
  { symbol: 'MARUTI', price: '₹12,345.67', change: '+4.1%', color: 'text-green-400' },
  { symbol: 'WIPRO', price: '₹567.89', change: '+0.9%', color: 'text-green-400' }
];


  return (
    
    <div className="min-h-screen bg-black text-white overflow-hidden relative">
      {/* Live Financial Wallpaper Elements */}

      {/* Animated Stock Ticker */}
      <div className="fixed top-0 left-0 right-0 bg-black/80 backdrop-blur-md border-b border-gray-800/30 z-40 overflow-hidden">
        <div className="animate-scroll whitespace-nowrap py-2 text-sm">
          {[...stockData, ...stockData, ...stockData].map((stock, index) => (
            <span key={index} className="inline-block mx-8">
              <span className="text-gray-300">{stock.symbol}</span>
              <span className="mx-2 text-white">{stock.price}</span>
              <span className={stock.color}>{stock.change}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Floating Financial Data Points */}
      <div className="fixed inset-0 pointer-events-none z-10">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute animate-float-data opacity-20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 10}s`,
              animationDuration: `${15 + Math.random() * 10}s`
            }}
          >
            <div className="text-xs text-blue-400 font-mono">
              {Math.random() > 0.5 ? `₹${(Math.random() * 1000).toFixed(2)}` : `${(Math.random() * 100).toFixed(1)}%`}
            </div>
          </div>
        ))}
      </div>

      {/* Animated Chart Lines Background */}
      <div className="fixed inset-0 pointer-events-none z-5 opacity-10">
        <svg className="w-full h-full" viewBox="0 0 1920 1080">
          {/* Rising Chart Line 1 */}
          <path 
            d="M0,800 Q400,600 800,400 T1600,200" 
            stroke="url(#chartGradient1)" 
            strokeWidth="2" 
            fill="none" 
            className="animate-draw-line"
            strokeDasharray="2000"
            strokeDashoffset="2000"
          />
          {/* Fluctuating Chart Line 2 */}
          <path 
            d="M0,900 Q300,700 600,500 Q900,300 1200,600 Q1500,400 1800,200" 
            stroke="url(#chartGradient2)" 
            strokeWidth="2" 
            fill="none" 
            className="animate-draw-line-delayed"
            strokeDasharray="3000"
            strokeDashoffset="3000"
          />
          {/* Background Grid */}
          <defs>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#333" strokeWidth="0.5" opacity="0.3"/>
            </pattern>
            <linearGradient id="chartGradient1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="50%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
            <linearGradient id="chartGradient2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="50%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Floating Currency Symbols */}
      <div className="fixed inset-0 pointer-events-none z-10">
        {['₹', '$', '€', '£', '¥'].map((symbol, index) => (
          <div
            key={symbol}
            className="absolute text-6xl opacity-5 animate-float-currency"
            style={{
              left: `${20 + index * 20}%`,
              top: `${30 + (index % 2) * 40}%`,
              animationDelay: `${index * 2}s`,
              animationDuration: `${20 + index * 2}s`
            }}
          >
            {symbol}
          </div>
        ))}
      </div>

      {/* Particle System for Growth */}
      <div className="fixed inset-0 pointer-events-none z-10">
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-green-400 rounded-full animate-particle-rise opacity-40"
            style={{
              left: `${Math.random() * 100}%`,
              bottom: '0px',
              animationDelay: `${Math.random() * 20}s`,
              animationDuration: `${15 + Math.random() * 10}s`
            }}
          />
        ))}
      </div>

      {/* Header */}
      <header className="fixed top-12 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-gray-800/50">
        <div className="container mx-auto px-6 py-4">
          <nav className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-400 via-yellow-300 to-amber-600 rounded-lg flex items-center justify-center shadow-lg shadow-amber-500/30">
                <span className="text-black font-bold text-lg">E</span>
              </div>
              <span className="text-2xl font-light tracking-wide">expem</span>
            </div>

            <div className="flex items-center space-x-6">
              <button  onClick={() => navigate("/login")} className="text-gray-300 hover:text-white transition-all duration-300 font-light tracking-wide px-4 py-2 hover:bg-white/5 rounded-lg">
                Sign In To Expem
              </button>
              <button onClick={()=>navigate("/register")} className="bg-white text-black px-6 py-2.5 rounded-lg font-medium tracking-wide hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105">
                Register
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-32">
        {/* Dynamic Background Gradient */}
        <div className="absolute inset-0 bg-gradient-radial from-blue-900/20 via-transparent to-green-900/20 animate-gradient-shift"></div>

        <div className="container mx-auto px-6 relative z-20">
          <div className="text-center space-y-8">
            {/* Live Market Indicator */}
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-green-500/10 border border-green-500/30 rounded-full mb-8">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-400 text-sm">Markets are LIVE</span>
              <span className="text-white text-sm font-mono">NIFTY ₹{currentPrice.toFixed(2)}</span>
            </div>

            {/* Main Heading */}
            <div className="space-y-4">
              <h1 className="text-6xl md:text-8xl font-light tracking-tight leading-tight">
                Your key to
              </h1>
              <h1 className="text-6xl md:text-8xl font-light tracking-tight leading-tight bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 bg-clip-text text-transparent animate-gradient-text">
                financial freedom.
              </h1>
            </div>

            {/* Subtitle */}
            <p className="text-xl md:text-2xl text-gray-300 font-light max-w-2xl mx-auto leading-relaxed">
              Smart portfolio management, exclusive investment opportunities, and premium financial tools.
            </p>

            {/* 3D Card Container */}
            <div className="card-container relative py-16">
              <div 
                className="relative mx-auto w-96 h-60 perspective-1000"
                style={{
                  transform: `rotateX(${mousePosition.y}deg) rotateY(${mousePosition.x}deg)`,
                  transition: 'transform 0.1s ease-out'
                }}
              >
                {/* Main Card */}
                <div className="relative w-full h-full rounded-2xl transform-gpu preserve-3d">
                  {/* Card Front */}
                  <div className="absolute inset-0 w-full h-full rounded-2xl bg-gradient-to-br from-gray-800 via-gray-900 to-black border border-gray-700/50 shadow-2xl shadow-black/50 preserve-3d">
                    {/* Live Data Stream Effect */}
                    <div className="absolute inset-0 overflow-hidden rounded-2xl">
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-green-400 to-transparent animate-scan-line"></div>
                      <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-transparent to-blue-500/5 animate-pulse"></div>
                    </div>

                    {/* Metallic Overlay Effect */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent rounded-2xl opacity-30"></div>
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/20 rounded-2xl"></div>

                    {/* Card Content */}
                    <div className="relative h-full p-8 flex flex-col justify-between text-left z-10">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="w-14 h-10 bg-gradient-to-r from-amber-400 to-yellow-300 rounded-md mb-3 flex items-center justify-center">
                            <span className="text-black font-bold text-sm">EXPEM</span>
                          </div>
                          <div className="text-sm text-gray-400 tracking-wider">PORTFOLIO CARD</div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-lg">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-yellow-300 to-amber-400 animate-pulse"></div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-3xl font-light tracking-wider text-white">₹24,56,789</div>
                        <div className="text-sm text-gray-400">TOTAL PORTFOLIO VALUE</div>
                        <div className="flex items-center space-x-3 text-xs">
                          <span className="text-green-400 font-medium animate-pulse">+18.5% YTD</span>
                          <span className="text-gray-500">•</span>
                          <span className="text-gray-400">PREMIUM TIER</span>
                          <div className="w-2 h-2 bg-green-400 rounded-full animate-ping"></div>
                        </div>
                      </div>
                    </div>

                    {/* Holographic Effect */}
                    <div className="absolute inset-0 rounded-2xl opacity-30 bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-green-500/20 animate-hologram"></div>
                  </div>

                  {/* Card Reflection */}
                  <div className="absolute -bottom-32 left-0 right-0 h-32 bg-gradient-to-b from-gray-900/20 to-transparent rounded-2xl transform rotateX-180 opacity-40 blur-sm"></div>
                </div>
              </div>

              {/* Enhanced Floating Elements */}
              <div className="absolute top-0 left-1/4 w-3 h-3 bg-gradient-to-r from-green-400 to-blue-400 rounded-full animate-float-up"></div>
              <div className="absolute bottom-0 right-1/4 w-2 h-2 bg-gradient-to-r from-yellow-400 to-amber-400 rounded-full animate-float-down"></div>
              <div className="absolute top-1/2 right-0 w-2.5 h-2.5 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full animate-orbit"></div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button onClick={()=>navigate("/register")} className="bg-white text-black px-6 py-2.5 rounded-lg font-medium tracking-wide hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105">
                Register
              </button>
              <p className="text-gray-500 text-sm">
                Expem membership is invite-only. Join the<br className="hidden sm:block" />
                waitlist and we'll contact you if it's a fit.
              </p>
            </div>
          </div>
        </div>

        {/* Enhanced Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-amber-500/10 via-yellow-400/10 to-amber-500/10 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full blur-3xl animate-float-glow"></div>
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-full blur-3xl animate-float-glow-reverse"></div>
      </section>

      {/* Features Grid */}
      <section className="py-32 relative z-20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-light mb-6">Access coveted investments,<br />exclusive deals, and premium tools.</h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              With Expem, you can finally access high-yield opportunities, get preferred rates on premium services, 
              secure allocations in exclusive deals—and much more.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Feature 1 */}
            <div className="group relative">
              <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-gray-900 to-black border border-gray-800 overflow-hidden relative">
                {/* Animated Chart Background */}
                <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 400 300">
                  <path d="M0,250 Q100,150 200,100 T400,50" stroke="#10B981" strokeWidth="3" fill="none" className="animate-draw-chart"/>
                  <path d="M0,280 Q100,200 200,150 T400,100" stroke="#3B82F6" strokeWidth="2" fill="none" className="animate-draw-chart-delayed"/>
                </svg>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                <div className="absolute bottom-6 left-6 right-6 z-10">
                  <h3 className="text-xl font-medium mb-2">Smart Portfolio Management</h3>
                  <p className="text-sm text-gray-400">AI-powered investment strategies with real-time market analysis.</p>
                </div>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="group relative">
              <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-gray-900 to-black border border-gray-800 overflow-hidden relative">
                {/* Animated Circles Background */}
                <div className="absolute inset-0">
                  <div className="absolute top-1/4 left-1/4 w-16 h-16 border border-amber-400/30 rounded-full animate-ping"></div>
                  <div className="absolute top-1/2 right-1/4 w-12 h-12 border border-blue-400/30 rounded-full animate-pulse"></div>
                  <div className="absolute bottom-1/4 left-1/2 w-8 h-8 border border-green-400/30 rounded-full animate-ping delay-1000"></div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                <div className="absolute bottom-6 left-6 right-6 z-10">
                  <h3 className="text-xl font-medium mb-2">Exclusive Investment Deals</h3>
                  <p className="text-sm text-gray-400">Access to pre-IPO opportunities and private placement rounds.</p>
                </div>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="group relative">
              <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-gray-900 to-black border border-gray-800 overflow-hidden relative">
                {/* Animated Data Points */}
                <div className="absolute inset-0 overflow-hidden">
                  {Array.from({ length: 15 }).map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-1 h-1 bg-purple-400 rounded-full animate-data-point"
                      style={{
                        left: `${Math.random() * 80 + 10}%`,
                        top: `${Math.random() * 80 + 10}%`,
                        animationDelay: `${i * 0.5}s`
                      }}
                    />
                  ))}
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                <div className="absolute bottom-6 left-6 right-6 z-10">
                  <h3 className="text-xl font-medium mb-2">Premium Financial Tools</h3>
                  <p className="text-sm text-gray-400">Advanced analytics, tax optimization, and wealth management.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-b from-transparent to-gray-900/50 relative z-20">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center max-w-4xl mx-auto">
            <div className="space-y-3">
              <div className="text-3xl md:text-4xl font-light animate-count-up">₹500Cr+</div>
              <div className="text-gray-400 text-sm tracking-wide">Assets Under Management</div>
            </div>
            <div className="space-y-3">
              <div className="text-3xl md:text-4xl font-light animate-count-up delay-500">2.5K+</div>
              <div className="text-gray-400 text-sm tracking-wide">Premium Members</div>
            </div>
            <div className="space-y-3">
              <div className="text-3xl md:text-4xl font-light animate-count-up delay-1000">24.8%</div>
              <div className="text-gray-400 text-sm tracking-wide">Average Annual Return</div>
            </div>
            <div className="space-y-3">
              <div className="text-3xl md:text-4xl font-light animate-count-up delay-1500">99.9%</div>
              <div className="text-gray-400 text-sm tracking-wide">Platform Uptime</div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32 relative z-20">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-6xl font-light mb-8 leading-tight">
            Begin your journey<br />with Expem.
          </h2>
          <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
            Take your next step towards financial freedom—with access to exclusive opportunities, 
            premium tools, and exceptional service.
          </p>

          <div className="space-y-6">
            <button onClick={()=>navigate("/register")} className="bg-white text-black px-6 py-2.5 rounded-lg font-medium tracking-wide hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105">
                Register
              </button>
            <div className="text-2xl font-light text-gray-300">
              ₹50,000/yr.
            </div>
          </div>
        </div>

        {/* Background Glow */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-t from-amber-500/10 to-transparent blur-3xl"></div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-12 relative z-20">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-lg flex items-center justify-center">
                <span className="text-black font-bold text-sm">E</span>
              </div>
              <span className="text-xl font-light tracking-wide">expem</span>
            </div>

            <div className="flex items-center space-x-8 text-sm text-gray-400">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
            © 2024 Expem. All rights reserved. • Made with precision in India.
          </div>
        </div>
      </footer>

      <style jsx>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .transform-gpu { transform: translate3d(0, 0, 0); }
        .rotateX-180 { transform: rotateX(180deg); }

        @keyframes scroll {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }

        @keyframes float-data {
          0%, 100% { transform: translateY(0px) translateX(0px); opacity: 0.2; }
          50% { transform: translateY(-20px) translateX(10px); opacity: 0.8; }
        }

        @keyframes draw-line {
          0% { stroke-dashoffset: 2000; }
          100% { stroke-dashoffset: 0; }
        }

        @keyframes draw-line-delayed {
          0% { stroke-dashoffset: 3000; }
          100% { stroke-dashoffset: 0; }
        }

        @keyframes float-currency {
          0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.05; }
          25% { transform: translateY(-30px) rotate(90deg); opacity: 0.1; }
          50% { transform: translateY(-15px) rotate(180deg); opacity: 0.05; }
          75% { transform: translateY(-40px) rotate(270deg); opacity: 0.08; }
        }

        @keyframes particle-rise {
          0% { transform: translateY(0px); opacity: 0; }
          10% { opacity: 0.4; }
          90% { opacity: 0.4; }
          100% { transform: translateY(-100vh); opacity: 0; }
        }

        @keyframes scan-line {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(400px); }
        }

        @keyframes hologram {
          0%, 100% { background: linear-gradient(90deg, rgba(147, 51, 234, 0.2), rgba(59, 130, 246, 0.2), rgba(16, 185, 129, 0.2)); }
          25% { background: linear-gradient(90deg, rgba(59, 130, 246, 0.2), rgba(16, 185, 129, 0.2), rgba(245, 158, 11, 0.2)); }
          50% { background: linear-gradient(90deg, rgba(16, 185, 129, 0.2), rgba(245, 158, 11, 0.2), rgba(239, 68, 68, 0.2)); }
          75% { background: linear-gradient(90deg, rgba(245, 158, 11, 0.2), rgba(239, 68, 68, 0.2), rgba(147, 51, 234, 0.2)); }
        }

        @keyframes gradient-text {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        @keyframes float-up {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }

        @keyframes float-down {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(20px); }
        }

        @keyframes orbit {
          0% { transform: rotate(0deg) translateX(30px) rotate(0deg); }
          100% { transform: rotate(360deg) translateX(30px) rotate(-360deg); }
        }

        @keyframes pulse-slow {
          0%, 100% { opacity: 0.1; transform: scale(1); }
          50% { opacity: 0.2; transform: scale(1.05); }
        }

        @keyframes float-glow {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          33% { transform: translateY(-10px) translateX(5px); }
          66% { transform: translateY(5px) translateX(-3px); }
        }

        @keyframes float-glow-reverse {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          33% { transform: translateY(5px) translateX(-5px); }
          66% { transform: translateY(-10px) translateX(3px); }
        }

        @keyframes draw-chart {
          0% { stroke-dashoffset: 1000; }
          100% { stroke-dashoffset: 0; }
        }

        @keyframes draw-chart-delayed {
          0% { stroke-dashoffset: 1000; }
          100% { stroke-dashoffset: 0; }
        }

        @keyframes data-point {
          0%, 100% { opacity: 0.2; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.5); }
        }

        @keyframes count-up {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }

        .animate-scroll { animation: scroll 30s linear infinite; }
        .animate-float-data { animation: float-data 15s ease-in-out infinite; }
        .animate-draw-line { animation: draw-line 8s ease-out forwards; stroke-dasharray: 2000; stroke-dashoffset: 2000; }
        .animate-draw-line-delayed { animation: draw-line-delayed 10s ease-out 2s forwards; stroke-dasharray: 3000; stroke-dashoffset: 3000; }
        .animate-float-currency { animation: float-currency 20s ease-in-out infinite; }
        .animate-particle-rise { animation: particle-rise 15s linear infinite; }
        .animate-scan-line { animation: scan-line 3s ease-in-out infinite; }
        .animate-hologram { animation: hologram 8s ease-in-out infinite; }
        .animate-gradient-text { animation: gradient-text 6s ease-in-out infinite; background-size: 200% 200%; }
        .animate-gradient-shift { animation: gradient-shift 10s ease-in-out infinite; background-size: 200% 200%; }
        .animate-float-up { animation: float-up 4s ease-in-out infinite; }
        .animate-float-down { animation: float-down 5s ease-in-out infinite; }
        .animate-orbit { animation: orbit 15s linear infinite; }
        .animate-pulse-slow { animation: pulse-slow 8s ease-in-out infinite; }
        .animate-float-glow { animation: float-glow 12s ease-in-out infinite; }
        .animate-float-glow-reverse { animation: float-glow-reverse 14s ease-in-out infinite; }
        .animate-draw-chart { animation: draw-chart 6s ease-out forwards; stroke-dasharray: 1000; stroke-dashoffset: 1000; }
        .animate-draw-chart-delayed { animation: draw-chart-delayed 6s ease-out 2s forwards; stroke-dasharray: 1000; stroke-dashoffset: 1000; }
        .animate-data-point { animation: data-point 3s ease-in-out infinite; }
        .animate-count-up { animation: count-up 1s ease-out forwards; }

        .bg-gradient-radial { background: radial-gradient(ellipse at center, var(--tw-gradient-stops)); }
        .delay-500 { animation-delay: 0.5s; }
        .delay-1000 { animation-delay: 1s; }
        .delay-1500 { animation-delay: 1.5s; }
      `}</style>
    </div>
  );
};

export default ExpemLandingPage;