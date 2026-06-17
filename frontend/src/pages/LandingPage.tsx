import { Link } from 'react-router-dom';
import {
  Sparkles,
  MessageSquare,
  Upload,
  Calendar,
  GraduationCap,
  ArrowRight,
  Star,
  ChevronRight,
  BrainCircuit,
  FileSearch,
  UploadCloud,
  CheckCircle2,
  FileText,
  User,
  Layout,
  TrendingUp,
  Search,
} from 'lucide-react';

const features = [
  {
    icon: FileSearch,
    title: 'AI Note Analysis',
    desc: 'Extract, summarize, and cross-reference key concepts from all your study notes instantly.',
    badge: 'Popular',
  },
  {
    icon: MessageSquare,
    title: 'Smart Q&A Assistant',
    desc: 'Ask complex academic questions and receive structured explanations with citations from your own files.',
    badge: 'RAG-Powered',
  },
  {
    icon: Calendar,
    title: 'Adaptive Study Planner',
    desc: 'AI generates dynamic, daily agendas based on your upcoming exams, courses, and learning pace.',
    badge: 'AI Coach',
  },
  {
    icon: GraduationCap,
    title: 'Exam Preparation & Quizzes',
    desc: 'Auto-generate mock multiple-choice, short-answer questions, and flashcards directly from lecture PDFs.',
    badge: 'Instant Prep',
  },
  {
    icon: UploadCloud,
    title: 'Multi-Format Doc Upload',
    desc: 'Upload files (PDF, DOCX, TXT) seamlessly. Our background processing chunks and indexes them.',
    badge: 'Fast Indexing',
  },
  {
    icon: BrainCircuit,
    title: 'Personalized Insights',
    desc: 'Analytics identify your knowledge gaps, suggesting topics that require review before exam day.',
    badge: 'New',
  },
];

const testimonials = [
  {
    name: 'Sarah Montgomery',
    role: 'Computer Science, 3rd Year',
    text: 'Academic Guide AI completely transformed my exam prep. Ask AI questions from my lecture PDFs, and it cites the exact pages. Absolutely stellar UI.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
  },
  {
    name: 'James Liang',
    role: 'Biomedical Engineering, 2nd Year',
    text: 'The study planner automatically handles scheduling across my 5 engineering courses. It saves me at least 4 hours of organization a week.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
  },
  {
    name: 'Priya Kapoor',
    role: 'Theoretical Physics, Graduate Student',
    text: 'I uploaded 200 pages of advanced quantum mechanics notes, and the AI was able to summarize and quiz me on complex derivations without missing a beat.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#050816] text-white font-inter relative overflow-hidden select-none">
      {/* ===== Background Glowing Orbs ===== */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-br from-[#8B5CF6]/10 to-transparent blur-[130px] pointer-events-none z-0"></div>
      <div className="absolute top-[40%] right-[-10%] w-[45vw] h-[45vw] rounded-full bg-gradient-to-bl from-[#B794F6]/10 to-transparent blur-[150px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] left-[10%] w-[40vw] h-[40vw] rounded-full bg-gradient-to-tr from-[#8B5CF6]/8 to-transparent blur-[120px] pointer-events-none z-0"></div>

      {/* ===== Navbar ===== */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.06] bg-[#050816]/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-[#8B5CF6] to-[#B794F6] flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.3)]">
              <Sparkles size={18} className="text-white" />
            </div>
            <span className="font-geist text-xl font-bold tracking-tight bg-gradient-to-r from-white to-[#B794F6] bg-clip-text text-transparent">
              Academic Guide AI
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-zinc-400 hover:text-white transition-colors duration-200">
              Features
            </a>
            <a href="#testimonials" className="text-sm text-zinc-400 hover:text-white transition-colors duration-200">
              Testimonials
            </a>
            <Link 
              to="/dashboard" 
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#8B5CF6] hover:bg-[#7c4fe3] text-white shadow-[0_0_20px_rgba(139,92,246,0.25)] hover:shadow-[0_0_25px_rgba(139,92,246,0.4)] border border-white/10 transition-all duration-300 flex items-center gap-2"
            >
              Get Started <ArrowRight size={15} />
            </Link>
          </div>

          <Link 
            to="/dashboard" 
            className="md:hidden px-4 py-2 rounded-lg text-sm font-semibold bg-[#8B5CF6] text-white"
          >
            Start
          </Link>
        </div>
      </nav>

      {/* ===== Hero Section ===== */}
      <section className="relative pt-32 pb-24 lg:pt-48 lg:pb-32 px-6 z-10">
        <div className="max-w-6xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] mb-8 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-[#B794F6] animate-pulse" />
            <span className="text-xs font-semibold text-zinc-300 tracking-wide">
              Powered by GPT-4 & RAG
            </span>
          </div>

          {/* Heading */}
          <h1 className="font-geist text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-8 leading-[1.15]">
            Learn Smarter with{' '}
            <span className="bg-gradient-to-r from-[#B794F6] via-[#a380eb] to-[#8B5CF6] bg-clip-text text-transparent">
              AI
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-lg md:text-xl text-zinc-400 max-w-3xl mx-auto mb-12 leading-relaxed">
            Your personal AI-powered learning assistant. Upload your notes, ask questions, 
            plan your study schedule, and ace your exams — all in one unified, high-performance platform.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-5 mb-20">
            <Link
              to="/dashboard"
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-semibold bg-[#8B5CF6] hover:bg-[#7c4fe3] text-white shadow-[0_0_30px_rgba(139,92,246,0.3)] hover:shadow-[0_0_40px_rgba(139,92,246,0.45)] border border-white/10 transition-all duration-300 flex items-center justify-center gap-3"
            >
              Get Started Free <ArrowRight size={18} />
            </Link>
            <a
              href="#features"
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-semibold bg-white/[0.03] hover:bg-white/[0.08] text-[#B794F6] hover:text-white border border-[#B794F6]/25 hover:border-[#B794F6]/50 transition-all duration-300 flex items-center justify-center"
            >
              Explore Features
            </a>
          </div>

          {/* Visual Hero Area - Dashboard Frameo-like Preview */}
          <div className="relative mt-12 max-w-5xl mx-auto animate-slide-up">
            {/* Ambient Card Shadow Glow */}
            <div className="absolute inset-0 rounded-[24px] bg-gradient-to-b from-[#8B5CF6]/10 to-[#B794F6]/5 filter blur-[30px] -z-10"></div>
            
            {/* Dashboard Mock Container */}
            <div className="bg-[#0b0c16]/80 backdrop-blur-md rounded-[24px] border border-white/[0.08] border-t-white/[0.15] shadow-2xl overflow-hidden aspect-[16/10] flex flex-row text-left font-inter">
              
              {/* Mock Sidebar */}
              <div className="w-[22%] bg-[#080911] border-r border-white/[0.05] p-5 hidden md:flex flex-col justify-between">
                <div className="space-y-6">
                  {/* Sidebar Brand */}
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-[#8B5CF6] flex items-center justify-center">
                      <Sparkles size={12} className="text-white" />
                    </div>
                    <span className="text-xs font-bold text-white tracking-wider uppercase">ACADEMIC.AI</span>
                  </div>

                  {/* Sidebar Navigation */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/[0.06] text-white text-xs font-semibold">
                      <Layout size={14} className="text-[#B794F6]" />
                      <span>Dashboard</span>
                    </div>
                    <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-zinc-500 hover:text-zinc-300 text-xs font-medium transition-colors">
                      <MessageSquare size={14} />
                      <span>AI Chat</span>
                    </div>
                    <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-zinc-500 hover:text-zinc-300 text-xs font-medium transition-colors">
                      <Upload size={14} />
                      <span>Study Materials</span>
                    </div>
                    <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-zinc-500 hover:text-zinc-300 text-xs font-medium transition-colors">
                      <Calendar size={14} />
                      <span>Study Planner</span>
                    </div>
                    <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-zinc-500 hover:text-zinc-300 text-xs font-medium transition-colors">
                      <GraduationCap size={14} />
                      <span>Exam Prep</span>
                    </div>
                  </div>
                </div>

                {/* Sidebar footer user profile */}
                <div className="flex items-center gap-2 border-t border-white/[0.05] pt-4">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#B794F6] flex items-center justify-center text-xs font-semibold text-white">AJ</div>
                  <div className="truncate">
                    <p className="text-[10px] font-bold text-zinc-300 leading-none">Alex Johnson</p>
                    <span className="text-[8px] text-zinc-500">alex.j@university.edu</span>
                  </div>
                </div>
              </div>

              {/* Mock Main Panel */}
              <div className="flex-1 bg-[#0b0c16]/40 p-6 lg:p-8 flex flex-col justify-between relative overflow-hidden">
                {/* Dashboard top header */}
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-4 mb-4">
                  <div>
                    <h4 className="text-xs text-zinc-500 font-semibold leading-none">Good morning, Alex</h4>
                    <p className="text-sm font-bold text-white mt-1">Neuroscience Study Space</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="px-2 py-1 rounded bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 text-[10px] font-semibold text-[#B794F6]">
                      AI Session Active
                    </div>
                    <div className="w-7 h-7 rounded-full bg-white/[0.03] border border-white/[0.08] flex items-center justify-center text-zinc-400">
                      <Search size={12} />
                    </div>
                  </div>
                </div>

                {/* Dashboard grid cards */}
                <div className="flex-1 grid grid-cols-2 gap-4 mb-6">
                  {/* Upload Card */}
                  <div className="bg-[#0f1120]/60 border border-white/[0.06] rounded-xl p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] text-zinc-400 font-bold uppercase">Study Files</span>
                        <UploadCloud size={14} className="text-[#B794F6]" />
                      </div>
                      <p className="text-xs font-bold text-white truncate">Neuroscience_Ch7.pdf</p>
                      <span className="text-[10px] text-zinc-500">Added just now • 14.2 MB</span>
                    </div>
                    <div className="flex gap-1.5 mt-2">
                      <span className="text-[8px] px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-zinc-400">RAG Indexed</span>
                      <span className="text-[8px] px-2 py-0.5 rounded-full bg-[#8B5CF6]/15 text-[#B794F6]">Ready</span>
                    </div>
                  </div>

                  {/* Planner Card */}
                  <div className="bg-[#0f1120]/60 border border-white/[0.06] rounded-xl p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] text-zinc-400 font-bold uppercase">Schedule</span>
                        <Calendar size={14} className="text-[#8B5CF6]" />
                      </div>
                      <p className="text-xs font-bold text-white">Daily Review: Action Potentials</p>
                      <span className="text-[10px] text-zinc-500">Today, 2:00 PM - 3:30 PM</span>
                    </div>
                    <div className="w-full bg-white/[0.04] h-1 rounded-full overflow-hidden mt-2">
                      <div className="bg-gradient-to-r from-[#8B5CF6] to-[#B794F6] w-[65%] h-full rounded-full"></div>
                    </div>
                  </div>

                  {/* AI Response Card (Full Width) */}
                  <div className="col-span-2 bg-gradient-to-br from-[#8B5CF6]/5 to-[#B794F6]/0 border border-white/[0.08] rounded-xl p-4 flex gap-3.5 items-start">
                    <div className="w-7 h-7 rounded-lg bg-[#8B5CF6]/15 flex items-center justify-center text-[#B794F6] flex-shrink-0 mt-0.5">
                      <Sparkles size={14} />
                    </div>
                    <div>
                      <span className="text-[10px] text-[#B794F6] font-semibold uppercase tracking-wider">AI Insight</span>
                      <p className="text-xs text-zinc-300 leading-relaxed mt-1">
                        "Based on your notes, mitochondrial dysfunction plays a key role in neurodegenerative diseases through oxidative stress pathways. Shall I generate a practice quiz on this?"
                      </p>
                      <div className="flex gap-2 mt-3">
                        <button className="text-[9px] px-2.5 py-1 rounded bg-[#8B5CF6] text-white font-semibold shadow-md">Generate Quiz</button>
                        <button className="text-[9px] px-2.5 py-1 rounded bg-white/[0.04] text-zinc-400 font-semibold border border-white/[0.08]">Ignore</button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Frameo-style Prompt Bar */}
                <div className="bg-[#080911]/90 rounded-xl border border-white/[0.08] px-4 py-3.5 flex items-center justify-between gap-3 shadow-lg">
                  <div className="flex items-center gap-3 flex-1">
                    <BrainCircuit size={16} className="text-zinc-500" />
                    <input 
                      type="text" 
                      readOnly 
                      value="Summarize mitochondrial dysfunction in my Neuroscience notes..." 
                      className="bg-transparent text-xs text-zinc-300 focus:outline-none w-full cursor-default"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] text-zinc-500 font-medium">Ctrl + Enter</span>
                    <div className="w-6 h-6 rounded-md bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 flex items-center justify-center text-[#B794F6]">
                      <ArrowRight size={12} />
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ===== Features Grid Section ===== */}
      <section id="features" className="py-24 lg:py-32 px-6 relative z-10 border-t border-white/[0.04] bg-[#0A0F1F]/40">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-20">
            <span className="px-3 py-1 rounded-full bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 text-xs font-semibold text-[#B794F6] tracking-wide mb-4 inline-block">
              Premium Features
            </span>
            <h2 className="font-geist text-3xl md:text-5xl font-extrabold tracking-tight text-white mb-6">
              Everything You Need to Excel
            </h2>
            <p className="text-base md:text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
              A comprehensive suite of AI capabilities designed to speed up your learning curve and make study organization effortless.
            </p>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <div
                key={f.title}
                className="group relative bg-white/[0.02] hover:bg-white/[0.04] backdrop-blur-md rounded-2xl p-8 border border-white/[0.06] hover:border-[#B794F6]/25 transition-all duration-300 flex flex-col justify-between shadow-xl hover:shadow-[0_0_35px_rgba(139,92,246,0.12)] overflow-hidden"
              >
                {/* Hover gradient background mask */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#8B5CF6]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
                
                <div>
                  <div className="flex items-center justify-between mb-6">
                    {/* Icon container */}
                    <div className="w-12 h-12 rounded-xl bg-[#8B5CF6]/10 group-hover:bg-[#8B5CF6]/20 border border-[#8B5CF6]/15 flex items-center justify-center text-[#B794F6] transition-all duration-300">
                      <f.icon size={22} />
                    </div>
                    {/* Tag badge */}
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest bg-white/[0.04] border border-white/[0.08] px-2 py-0.5 rounded">
                      {f.badge}
                    </span>
                  </div>
                  <h3 className="font-geist text-xl font-bold text-white mb-3 tracking-tight group-hover:text-[#B794F6] transition-colors duration-300">
                    {f.title}
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed mb-6">
                    {f.desc}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold text-[#B794F6] group-hover:text-white transition-colors duration-300 mt-2">
                  <span>Learn More</span>
                  <ChevronRight size={14} className="transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Testimonials Section ===== */}
      <section id="testimonials" className="py-24 lg:py-32 px-6 relative z-10 border-t border-white/[0.04]">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-20">
            <span className="px-3 py-1 rounded-full bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 text-xs font-semibold text-[#B794F6] tracking-wide mb-4 inline-block">
              Reviews
            </span>
            <h2 className="font-geist text-3xl md:text-5xl font-extrabold tracking-tight text-white mb-6">
              Loved by Academic Achievers
            </h2>
            <p className="text-base md:text-lg text-zinc-400 max-w-xl mx-auto">
              See how students from leading universities around the world are scaling their study output.
            </p>
          </div>

          {/* Reviews Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <div 
                key={i} 
                className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-8 backdrop-blur-md flex flex-col justify-between hover:border-white/10 transition-all duration-300"
              >
                <div>
                  {/* Rating Stars */}
                  <div className="flex gap-1 mb-6">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} size={15} className="fill-[#B794F6] text-[#B794F6]" />
                    ))}
                  </div>
                  {/* Testimonial Text */}
                  <p className="text-sm text-zinc-300 leading-relaxed italic mb-8">
                    "{t.text}"
                  </p>
                </div>

                {/* User Info */}
                <div className="flex items-center gap-3.5 border-t border-white/[0.05] pt-6">
                  <img 
                    src={t.avatar} 
                    alt={t.name} 
                    className="w-10 h-10 rounded-full object-cover border border-white/[0.1] bg-zinc-800"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-white">{t.name}</h4>
                    <p className="text-[11px] text-zinc-500 font-medium">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Premium CTA Section ===== */}
      <section className="py-24 px-6 relative z-10 border-t border-white/[0.04]">
        <div className="max-w-4xl mx-auto relative rounded-3xl overflow-hidden bg-gradient-to-b from-white/[0.02] to-transparent border border-white/[0.06] p-12 md:p-16 text-center shadow-2xl">
          {/* Subtle inside glow */}
          <div className="absolute inset-0 bg-[#8B5CF6]/5 filter blur-2xl -z-10"></div>
          
          <h2 className="font-geist text-3xl md:text-5xl font-extrabold tracking-tight text-white mb-6">
            Ready to Study Smarter?
          </h2>
          <p className="text-base md:text-lg text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Join thousands of university students and researchers leverage AI to optimize note digestion, study planning, and exam scores.
          </p>
          
          <Link
            to="/dashboard"
            className="px-8 py-4 rounded-xl text-base font-semibold bg-[#8B5CF6] hover:bg-[#7c4fe3] text-white shadow-[0_0_30px_rgba(139,92,246,0.3)] hover:shadow-[0_0_40px_rgba(139,92,246,0.45)] border border-white/10 transition-all duration-300 inline-flex items-center gap-3"
          >
            Start Learning Now <ChevronRight size={18} />
          </Link>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer className="border-t border-white/[0.06] py-12 px-6 relative z-10 bg-[#04050d]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <Sparkles size={16} className="text-[#B794F6]" />
            <span className="text-xs font-semibold text-zinc-500">
              © 2026 Academic Guide AI. Crafted for elite learning speed.
            </span>
          </div>
          <div className="flex gap-6 text-xs font-semibold text-zinc-500">
            <a href="#" className="hover:text-white transition-colors duration-200">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors duration-200">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors duration-200">Contact Us</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
