import React from 'react';
import { 
  Microscope, 
  Clock, 
  ShieldCheck, 
  ArrowRight, 
  Phone, 
  MapPin,
  TestTube2,
  Dna,
  FileText
} from 'lucide-react';
import Link from 'next/link';

// --- Component Blocks ---

// 1. The Modern Hero Section
const Hero = () => (
  <div className="relative bg-slate-900 pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden">
    {/* Abstract Background Image w/ Heavy Overlay */}
    <div className="absolute inset-0 z-0">
      {/* Replace with a high-quality, abstract lab image (e.g., close up of an analyzer or slides) */}
      <img 
        src="/api/placeholder/1920/1080" 
        alt="Advanced Laboratory" 
        className="w-full h-full object-cover opacity-20 grayscale"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-900/90 to-slate-800/90" />
    </div>

    <div className="relative z-10 px-6 max-w-5xl mx-auto text-center md:text-left">
      <span className="inline-block py-1 px-3 rounded-full bg-cyan-500/10 text-cyan-400 text-sm font-bold tracking-wider uppercase mb-6 border border-cyan-500/20">
        The Veterinarian's Choice
      </span>
      <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight leading-tight mb-6">
        World-Class Diagnostics. <br className="hidden md:block"/>
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
          Zero Gimmicks.
        </span>
      </h1>
      <p className="text-lg text-slate-300 mb-8 max-w-2xl mx-auto md:mx-0 leading-relaxed">
        Fast, independent, and vet-owned. We reject corporate contracts and "AI" hype to focus on what matters: reliable results for your patients.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
        <Link href="/workspace" className="bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold py-4 px-8 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95">
          Open Employee Portal <ArrowRight className="w-5 h-5" />
        </Link>
        <Link href="/register" className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold py-4 px-8 rounded-xl text-center transition-all active:scale-95">
          Register
        </Link>
        <Link href="/workspace" className="bg-slate-800 border border-slate-700 text-white font-bold py-4 px-8 rounded-xl hover:bg-slate-700 transition-all active:scale-95 text-center">
          Portal Login
        </Link>
      </div>
    </div>
  </div>
);

// 2. The Value Proposition (Mobile-Friendly Stack)
const ValueProps = () => (
  <section className="py-16 px-6 bg-white">
    <div className="max-w-5xl mx-auto">
      <div className="grid md:grid-cols-3 gap-8">
        {/* Prop 1 */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col items-start">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-4">
            <Clock className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Rapid Turnaround</h3>
          <p className="text-slate-600 leading-relaxed">
            Most routine bloodwork and cytology results delivered same-day. We know waiting isn't an option.
          </p>
        </div>
        {/* Prop 2 */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col items-start">
          <div className="w-12 h-12 bg-cyan-100 text-cyan-600 rounded-xl flex items-center justify-center mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Vet-Owned Independence</h3>
          <p className="text-slate-600 leading-relaxed">
            We answer to vets, not shareholders or corporate quotas.
          </p>
        </div>
        {/* Prop 3 */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col items-start">
          <div className="w-12 h-12 bg-slate-200 text-slate-700 rounded-xl flex items-center justify-center mb-4">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No Contracts. Ever.</h3>
          <p className="text-slate-600 leading-relaxed">
            We earn your business with every test. No points systems, no confusing tiers, just honest pricing.
          </p>
        </div>
      </div>
    </div>
  </section>
);

// 3. Services Overview (Tappable Cards)
const ServiceCard = ({ icon: Icon, title, desc, colorClass }: { icon: React.ComponentType<any>; title: string; desc: string; colorClass: string }) => (
  <div className="relative group overflow-hidden p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer">
    <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${colorClass} opacity-10 rounded-bl-full -mr-6 -mt-6 group-hover:scale-110 transition-transform`} />
    <Icon className={`w-8 h-8 mb-4 ${colorClass.replace('from-', 'text-').replace('to-', '')}`} />
    <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
    <p className="text-sm text-slate-600">{desc}</p>
  </div>
);

const ServicesSection = () => (
  <section className="py-16 px-6 bg-slate-50">
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-extrabold text-slate-900">Comprehensive Core Services</h2>
        <p className="text-slate-600 mt-4 max-w-xl mx-auto">
          Focusing on the essential diagnostic tools veterinary professionals rely on daily.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ServiceCard 
          icon={TestTube2}
          title="Hematology & Chem"
          desc="Complete CBCs and comprehensive chemistry panels with rapid processing."
          colorClass="from-red-500 to-pink-600"
        />
         <ServiceCard 
          icon={Microscope}
          title="Histopathology"
          desc="Expert biopsy review and cytology by experienced pathologists."
          colorClass="from-blue-500 to-indigo-600"
        />
         <ServiceCard 
          icon={Dna}
          title="Microbiology"
          desc="Accurate cultures and sensitivity testing for targeted treatment."
          colorClass="from-green-500 to-emerald-600"
        />
         <ServiceCard 
          icon={Microscope} // Custom icon below
          title="Equine Services"
          desc="Specialized panels including Coggins testing and equine profiles."
          colorClass="from-amber-500 to-orange-600"
        />
      </div>
    </div>
  </section>
);


// --- Main Page Assembly ---

export default function NewLandingPage() {
  return (
    <div className="min-h-screen font-sans bg-slate-50 selection:bg-cyan-200 selection:text-slate-900">
      
      {/* Sticky Header */}
      <header className="fixed w-full top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="font-extrabold text-xl tracking-tight text-white">
            Pet<span className="text-cyan-400">labs</span> Diagnostics
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/register"
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 text-sm font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Register
            </Link>
            <Link
              href="/workspace"
              className="bg-slate-700 hover:bg-slate-600 text-white text-sm font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Portal Login
            </Link>
          </div>
        </div>
      </header>

      <main>
        <Hero />
        <ValueProps />
        <ServicesSection />

        {/* Trust Anchor Section (Reference to Dr. Stromberg) */}
        <section className="py-16 px-6 bg-white border-t border-slate-100">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">
              "World Class results."
            </h2>
            <p className="text-slate-600 leading-relaxed mb-8">
              Petlabsprovides an alternative to the impersonal corporate labs. We believe in direct access to your pathologist and results you can trust, without the gimmicks.
            </p>
            <div className="inline-flex items-center gap-3">
              <div className="w-12 h-12 bg-slate-200 rounded-full"></div>
              <div className="text-left">
                
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="font-extrabold text-xl tracking-tight text-white mb-4">
              Pet<span className="text-cyan-500">labs</span>
            </div>
            <p className="text-sm">Providing independent diagnostic excellence to veterinarians nationwide.</p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-cyan-500" /> 1-800-PET-LABS
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-cyan-500" /> (Local) 555-0192
              </li>
            </ul>
          </div>
          <div>
             <h4 className="text-white font-bold mb-4">Location</h4>
             <li className="flex items-start gap-2 text-sm list-none">
                <MapPin className="w-4 h-4 text-cyan-500 mt-1 shrink-0" /> 
                123 Example Science Park<br />Medina, OH 44256
              </li>
          </div>
        </div>
        <div className="border-t border-slate-800 pt-8 text-sm text-center">
          © {new Date().getFullYear()} Petlabs Diagnostics. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
