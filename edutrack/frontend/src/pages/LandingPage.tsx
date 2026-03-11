import { Link } from "react-router-dom";
import { GraduationCap, Map, Briefcase, BarChart3, ArrowRight, Star, Users, Zap, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const features = [
  { icon: Map, title: "AI Career Roadmaps", desc: "12-week personalized learning paths for 6+ tech domains with curated resources.", color: "from-brand-500 to-purple-600" },
  { icon: Briefcase, title: "Internship Tracking", desc: "End-to-end internship workflow from application to completion with approvals.", color: "from-emerald-500 to-teal-600" },
  { icon: BarChart3, title: "Skill Analytics", desc: "Visual dashboards tracking skill growth, weekly progress, and roadmap completion.", color: "from-amber-500 to-orange-600" },
  { icon: Users, title: "Mentor Connect", desc: "Dedicated portals for faculty and company mentors with real-time oversight.", color: "from-pink-500 to-rose-600" },
];

const stats = [{ n: "10K+", l: "Students" }, { n: "500+", l: "Mentors" }, { n: "200+", l: "Companies" }, { n: "95%", l: "Placement Rate" }];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 overflow-hidden">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 border-b border-slate-800/40 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
              <GraduationCap className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="font-display font-bold text-white text-lg">EduTrack AI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-ghost text-sm">Sign In</Link>
            <Link to="/register" className="btn-primary text-sm">Get Started →</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-brand-500/10 rounded-full blur-3xl" />
          <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-purple-500/8 rounded-full blur-3xl" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-medium mb-8">
              <Zap className="w-3.5 h-3.5" /> AI-Powered Education Platform
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-extrabold text-white leading-[1.05] mb-6">
              Shape Your<br />
              <span className="bg-gradient-to-r from-brand-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Future Career
              </span>
            </h1>
            <p className="text-slate-400 text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
              AI-driven career roadmaps, seamless internship tracking, and real-time skill analytics — everything students and mentors need in one platform.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link to="/register" className="btn-primary text-base px-8 py-3.5 flex items-center gap-2">
                Start For Free <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/login" className="btn-secondary text-base px-8 py-3.5">Sign In</Link>
            </div>
          </motion.div>
        </div>

        {/* Stats */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }} className="max-w-3xl mx-auto mt-20 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(({ n, l }) => (
            <div key={l} className="card text-center py-6">
              <p className="font-display text-3xl font-bold text-white mb-1">{n}</p>
              <p className="text-sm text-slate-500">{l}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-white mb-4">Everything You Need</h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">A complete platform for students, faculty mentors, and companies — all working together.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {features.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="card-hover p-8 group cursor-pointer">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-display text-xl font-bold text-white mb-2">{title}</h3>
                <p className="text-slate-400 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="card p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-500/10 to-purple-600/10" />
            <div className="relative">
              <h2 className="font-display text-3xl font-bold text-white mb-4">Ready to shape your future?</h2>
              <p className="text-slate-400 mb-8">Join thousands of students already building their careers with EduTrack AI.</p>
              <Link to="/register" className="btn-primary text-base px-10 py-3.5 inline-flex items-center gap-2">
                Get Started Free <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/60 py-8 px-6 text-center text-slate-600 text-sm">
        <p>© 2026 EduTrack AI. All rights reserved.</p>
      </footer>
    </div>
  );
}
