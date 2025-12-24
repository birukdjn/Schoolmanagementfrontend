import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-black text-white overflow-hidden relative">
      {/* Background Shapes */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>

      <header className="container mx-auto px-6 py-8 flex justify-between items-center relative z-10">
        <div className="text-2xl font-bold tracking-tighter">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
            Student
          </span>
          Manager
        </div>
        <nav className="space-x-6 hidden md:block">
          <Link href="/login" className="hover:text-gray-300 transition-colors">
            Login
          </Link>
          <Link href="/register" className="hover:text-gray-300 transition-colors">
            Register
          </Link>
        </nav>
      </header>

      <main className="container mx-auto px-6 pt-20 pb-32 relative z-10 flex flex-col items-center text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
            Manage Your Institution <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
              With Elegance & Power
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-2xl mx-auto">
            A comprehensive solution for students, faculty, and administrators. 
            Experience the future of educational management today.
          </p>
          
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <Link
              href="/login"
              className="px-8 py-4 bg-white text-indigo-900 font-bold rounded-full hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg"
            >
              Get Started
            </Link>
            <Link
              href="/about"
              className="px-8 py-4 border border-white/30 backdrop-blur-sm bg-white/10 text-white font-bold rounded-full hover:bg-white/20 transition-all"
            >
              Learn More
            </Link>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-3 gap-8 mt-32 w-full max-w-6xl">
          <div className="p-8 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/20 transition-all">
            <div className="text-4xl mb-4">🎓</div>
            <h3 className="text-xl font-bold mb-2">Student Portal</h3>
            <p className="text-gray-400">
              Seamless course enrollment, grade tracking, and profile management.
            </p>
          </div>
          <div className="p-8 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/20 transition-all">
            <div className="text-4xl mb-4">👨‍🏫</div>
            <h3 className="text-xl font-bold mb-2">Faculty Tools</h3>
            <p className="text-gray-400">
              Efficiently manage courses, view student rosters, and more.
            </p>
          </div>
          <div className="p-8 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/20 transition-all">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="text-xl font-bold mb-2">Admin Dashboard</h3>
            <p className="text-gray-400">
              Complete control over users, departments, and system settings.
            </p>
          </div>
        </div>
      </main>

      <footer className="container mx-auto px-6 py-8 text-center text-gray-500 relative z-10">
        &copy; {new Date().getFullYear()} Student Management System. All rights reserved.
      </footer>
    </div>
  );
}
