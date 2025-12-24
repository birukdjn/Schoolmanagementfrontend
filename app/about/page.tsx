// app/about/page.tsx

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar (Simplified for this page) */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl font-extrabold text-indigo-600">
              🎓 StudentManager
            </span>
          </Link>
          <nav className="space-x-6 hidden md:block">
            <Link href="/" className="text-gray-600 hover:text-indigo-600 transition-colors font-medium">
              Home
            </Link>
            <Link href="/login" className="text-gray-600 hover:text-indigo-600 transition-colors font-medium">
              Login
            </Link>
            <Link 
              href="/register" 
              className="px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-full hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden bg-indigo-900 text-white">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-1/2 -right-1/2 w-[1000px] h-[1000px] bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-1/2 -left-1/2 w-[1000px] h-[1000px] bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        </div>
        
        <div className="container mx-auto px-6 relative z-10 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
            Empowering the Future of <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-pink-400">
              Education Management
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-indigo-100 max-w-3xl mx-auto leading-relaxed">
            We believe that education should be seamless, accessible, and efficient. 
            Our platform bridges the gap between administration, faculty, and students.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="w-full md:w-1/2">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl transform hover:scale-[1.02] transition-transform duration-500">
                <div className="aspect-video bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-gray-400">
                   {/* Placeholder for an actual image */}
                   <span className="text-6xl">🏫</span>
                </div>
              </div>
            </div>
            <div className="w-full md:w-1/2 space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                Our Mission
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                At StudentManager, our mission is to simplify the complexities of academic administration. 
                We provide a unified platform that handles everything from course enrollment to grade tracking, 
                allowing educators to focus on what they do best: <strong>teaching</strong>.
              </p>
              <div className="grid grid-cols-2 gap-6 pt-4">
                <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                  <div className="text-3xl font-bold text-indigo-600 mb-1">10k+</div>
                  <div className="text-sm text-gray-600 font-medium">Students Managed</div>
                </div>
                <div className="p-4 bg-purple-50 rounded-xl border border-purple-100">
                  <div className="text-3xl font-bold text-purple-600 mb-1">500+</div>
                  <div className="text-sm text-gray-600 font-medium">Institutions</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Us?
            </h2>
            <p className="text-lg text-gray-600">
              Built with modern technologies to ensure speed, security, and reliability.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: "🚀",
                title: "Lightning Fast",
                desc: "Optimized performance ensures that your dashboard loads instantly, every time."
              },
              {
                icon: "🛡️",
                title: "Secure & Private",
                desc: "Enterprise-grade security protects sensitive student and faculty data."
              },
              {
                icon: "📱",
                title: "Mobile First",
                desc: "Fully responsive design allows you to manage your institution from any device."
              }
            ].map((feature, idx) => (
              <div key={idx} className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1">
                <div className="text-4xl mb-6 bg-indigo-50 w-16 h-16 flex items-center justify-center rounded-2xl">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-white border-t border-gray-100">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-12">
            Meet the Team
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="group">
                <div className="w-32 h-32 mx-auto bg-gray-200 rounded-full mb-4 overflow-hidden relative shadow-md group-hover:shadow-lg transition-all">
                   <div className="absolute inset-0 flex items-center justify-center bg-indigo-100 text-4xl">
                     👤
                   </div>
                </div>
                <h3 className="text-lg font-bold text-gray-900">Team Member {i}</h3>
                <p className="text-indigo-600 font-medium text-sm">Co-Founder</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 border-t border-gray-800">
        <div className="container mx-auto px-6 text-center">
          <p>&copy; {new Date().getFullYear()} Student Management System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
