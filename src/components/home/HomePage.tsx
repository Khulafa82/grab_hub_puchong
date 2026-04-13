import { Car, Users, Shield, Clock, TrendingUp, FileText, BookOpen, ArrowRight } from 'lucide-react';

interface HomePageProps {
  onNavigateToRegister: () => void;
  onNavigateToAdmin: () => void;
}

export default function HomePage({ onNavigateToRegister, onNavigateToAdmin }: HomePageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
                <Car className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  Grab Hub Puchong
                </h1>
                <p className="text-xs text-gray-600">Official Partner Center</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={onNavigateToRegister}
                className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg font-semibold hover:from-emerald-600 hover:to-teal-700 transition-all shadow-md hover:shadow-lg transform hover:scale-105"
              >
                Register Now
              </button>
              <button
                onClick={onNavigateToAdmin}
                className="px-6 py-2.5 bg-white border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:border-blue-500 hover:text-blue-600 transition-all"
              >
                Admin Portal
              </button>
            </div>
          </div>
        </div>
      </nav>

      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 opacity-5"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-6">
              Start Earning with Grab Today
            </h2>
            <p className="text-xl text-gray-700 mb-8 leading-relaxed">
              Join thousands of drivers in Puchong who are earning flexible income on their own schedule.
              Whether you want to drive passengers or deliver food, we'll help you get started.
            </p>
            <button
              onClick={onNavigateToRegister}
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-bold text-lg hover:from-emerald-600 hover:to-teal-700 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105"
            >
              Start Your Application
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center mb-12 text-gray-800">Why Choose Grab Hub Puchong?</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl border-2 border-blue-200 hover:border-blue-400 transition-all">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 shadow-lg">
                <Clock className="w-7 h-7 text-white" />
              </div>
              <h4 className="text-xl font-bold text-gray-800 mb-2">Fast Registration</h4>
              <p className="text-gray-700">Complete your application in just 6 simple steps. Get approved quickly and start earning.</p>
            </div>

            <div className="p-6 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl border-2 border-emerald-200 hover:border-emerald-400 transition-all">
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center mb-4 shadow-lg">
                <Users className="w-7 h-7 text-white" />
              </div>
              <h4 className="text-xl font-bold text-gray-800 mb-2">Expert Support</h4>
              <p className="text-gray-700">Our dedicated team provides personalized guidance throughout your journey.</p>
            </div>

            <div className="p-6 bg-gradient-to-br from-teal-50 to-teal-100 rounded-2xl border-2 border-teal-200 hover:border-teal-400 transition-all">
              <div className="w-14 h-14 bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl flex items-center justify-center mb-4 shadow-lg">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <h4 className="text-xl font-bold text-gray-800 mb-2">Secure Process</h4>
              <p className="text-gray-700">Your information is protected with industry-standard security measures.</p>
            </div>

            <div className="p-6 bg-gradient-to-br from-cyan-50 to-cyan-100 rounded-2xl border-2 border-cyan-200 hover:border-cyan-400 transition-all">
              <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center mb-4 shadow-lg">
                <TrendingUp className="w-7 h-7 text-white" />
              </div>
              <h4 className="text-xl font-bold text-gray-800 mb-2">Flexible Earnings</h4>
              <p className="text-gray-700">Work on your own schedule and maximize your earning potential.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-br from-gray-50 to-slate-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-3xl font-bold text-gray-800 mb-2">Helpful Guides</h3>
              <p className="text-gray-600">Everything you need to know about becoming a Grab driver</p>
            </div>
            <BookOpen className="w-12 h-12 text-emerald-600" />
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-1">
              <div className="h-2 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-emerald-600" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-800">Getting Started</h4>
                </div>
                <p className="text-gray-700 mb-4">Learn the basic requirements and steps to become a GrabCar or GrabFood partner.</p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 mt-1">•</span>
                    <span>Valid Malaysian IC and driving license</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 mt-1">•</span>
                    <span>PSV license for GrabCar drivers</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 mt-1">•</span>
                    <span>Vehicle or motorcycle registration</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 mt-1">•</span>
                    <span>Clean criminal record</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-1">
              <div className="h-2 bg-gradient-to-r from-blue-500 to-cyan-500"></div>
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Shield className="w-5 h-5 text-blue-600" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-800">PSV License Guide</h4>
                </div>
                <p className="text-gray-700 mb-4">Complete guide on obtaining your Public Service Vehicle license for GrabCar.</p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span>Required documents and eligibility</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span>Application process walkthrough</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span>JPJ test preparation tips</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span>Renewal procedures and timelines</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-1">
              <div className="h-2 bg-gradient-to-r from-teal-500 to-emerald-500"></div>
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-teal-600" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-800">Maximizing Earnings</h4>
                </div>
                <p className="text-gray-700 mb-4">Tips and strategies to increase your income as a Grab driver or rider.</p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <span className="text-teal-600 mt-1">•</span>
                    <span>Peak hours and high-demand areas</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-teal-600 mt-1">•</span>
                    <span>Incentive programs and bonuses</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-teal-600 mt-1">•</span>
                    <span>Customer service best practices</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-teal-600 mt-1">•</span>
                    <span>Fuel efficiency and maintenance</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-3xl font-bold text-center mb-8 text-gray-800">Frequently Asked Questions</h3>
            <div className="space-y-4">
              <details className="group bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl p-6 border-2 border-gray-200 hover:border-emerald-400 transition-all">
                <summary className="font-bold text-lg text-gray-800 cursor-pointer list-none flex items-center justify-between">
                  <span>How long does the registration process take?</span>
                  <span className="transform group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="mt-4 text-gray-700 leading-relaxed">
                  The online registration takes about 10-15 minutes to complete. After submission, our team will review your application within 24-48 hours and contact you via WhatsApp to proceed with the next steps.
                </p>
              </details>

              <details className="group bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl p-6 border-2 border-gray-200 hover:border-emerald-400 transition-all">
                <summary className="font-bold text-lg text-gray-800 cursor-pointer list-none flex items-center justify-between">
                  <span>Do I need my own vehicle?</span>
                  <span className="transform group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="mt-4 text-gray-700 leading-relaxed">
                  No, you don't necessarily need your own vehicle. We offer flexible options including vehicle rental programs for qualified drivers. During registration, you can indicate whether you have your own vehicle or need rental assistance.
                </p>
              </details>

              <details className="group bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl p-6 border-2 border-gray-200 hover:border-emerald-400 transition-all">
                <summary className="font-bold text-lg text-gray-800 cursor-pointer list-none flex items-center justify-between">
                  <span>What are the requirements for GrabFood riders?</span>
                  <span className="transform group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="mt-4 text-gray-700 leading-relaxed">
                  GrabFood riders need a valid Malaysian IC, motorcycle license (Class B2 or B), registered motorcycle, and a clean criminal record. You don't need a PSV license for GrabFood. Currently, only Klang Valley area is supported.
                </p>
              </details>

              <details className="group bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl p-6 border-2 border-gray-200 hover:border-emerald-400 transition-all">
                <summary className="font-bold text-lg text-gray-800 cursor-pointer list-none flex items-center justify-between">
                  <span>Can I work part-time or full-time?</span>
                  <span className="transform group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="mt-4 text-gray-700 leading-relaxed">
                  Absolutely! One of the biggest advantages of being a Grab partner is flexibility. You can choose to work part-time around your schedule or commit full-time to maximize your earnings. You're in complete control of your working hours.
                </p>
              </details>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-4xl font-bold text-white mb-4">Ready to Get Started?</h3>
          <p className="text-xl text-emerald-50 mb-8 max-w-2xl mx-auto">
            Join the Grab community today and start your journey towards flexible, rewarding income.
          </p>
          <button
            onClick={onNavigateToRegister}
            className="inline-flex items-center gap-2 px-10 py-4 bg-white text-emerald-600 rounded-xl font-bold text-lg hover:bg-gray-100 transition-all shadow-2xl transform hover:scale-105"
          >
            Begin Registration
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      <footer className="bg-slate-900 text-gray-300 py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
              <Car className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-white">Grab Hub Puchong</span>
          </div>
          <p className="text-sm text-gray-400">Official Grab Partner Center</p>
          <p className="text-xs text-gray-500 mt-4">Puchong, Selangor, Malaysia</p>
        </div>
      </footer>
    </div>
  );
}
