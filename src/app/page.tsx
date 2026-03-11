'use client';
import Link from "next/link";
import { ArrowRight, CheckCircle, ShieldCheck, TrendingUp } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white text-gray-900">

      {/* Navbar */}
      <nav className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
        <div className="text-2xl font-black text-[#0f6cbd]">CA Vaibhav</div>
        <div className="space-x-4">
          <Link href="/login" className="px-6 py-2.5 font-bold text-gray-600 hover:text-gray-900 transition-colors">Login</Link>
          <Link href="/register" className="px-6 py-2.5 bg-[#0f6cbd] text-white font-bold rounded-full hover:bg-blue-700 transition-transform hover:scale-105 shadow-md">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-5xl mx-auto px-6 py-20 text-center">
        <div className="inline-block px-4 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-bold mb-6 border border-blue-100">
          AI-Powered Audit Automation
        </div>
        <h1 className="text-5xl md:text-7xl font-black mb-8 leading-tight text-gray-900">
          The Future of <span className="text-[#0f6cbd]">Auditing</span> is Here.
        </h1>
        <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
          Meet <span className="font-bold text-gray-800">CA Vaibhav</span>, your AI auditor. Automated PBC collection, intelligent math checks, and precise verification procedures—all in one chat.
        </p>
        <div className="flex flex-col md:flex-row justify-center items-center space-y-4 md:space-y-0 md:space-x-4">
          <Link href="/register" className="px-8 py-4 bg-[#0f6cbd] text-white text-lg font-bold rounded-xl hover:bg-blue-700 transition-all shadow-xl hover:shadow-2xl flex items-center">
            Start My Audit <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
          <Link href="/login" className="px-8 py-4 bg-white text-gray-700 text-lg font-bold rounded-xl border border-gray-200 hover:bg-gray-50 transition-all">
            Client Login
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-3 gap-8">

        <div className="p-8 bg-white rounded-3xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
          <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-bold mb-3">PBC List Automation</h3>
          <p className="text-gray-500 leading-relaxed">
            Automatically collects Trial Balances, Ledgers, and GST Returns. Checks for completeness instantly.
          </p>
        </div>

        <div className="p-8 bg-white rounded-3xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
          <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center mb-6">
            <TrendingUp className="w-8 h-8 text-purple-600" />
          </div>
          <h3 className="text-xl font-bold mb-3">Smart Calculations</h3>
          <p className="text-gray-500 leading-relaxed">
            Recalculates Depreciation (Companies Act vs IT Act) and Interest to find hidden discrepancies.
          </p>
        </div>

        <div className="p-8 bg-white rounded-3xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
          <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center mb-6">
            <ShieldCheck className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-xl font-bold mb-3">Procedures & Vouching</h3>
          <p className="text-gray-500 leading-relaxed">
            Performs external confirmations and debtor vouching to ensure every number reflects reality.
          </p>
        </div>

      </div>

    </div>
  );
}
