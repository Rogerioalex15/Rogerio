import React from 'react';
import { Calendar, Sparkles, MessageCircle, Clock, ShieldCheck, Heart } from 'lucide-react';

interface HeroProps {
  onStartBooking: () => void;
  onGoToAi: () => void;
}

export default function Hero({ onStartBooking, onGoToAi }: HeroProps) {
  return (
    <div className="relative bg-gradient-to-br from-rose-50/70 via-stone-50 to-amber-50/50 py-16 md:py-24 border-b border-rose-100" id="hero-component">
      
      {/* Decorative Blur Spheres */}
      <div className="absolute top-10 left-1/4 w-72 h-72 bg-rose-200/30 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-amber-200/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 grid lg:grid-cols-12 gap-12 items-center relative z-10">
        
        {/* Left Column: Typography Greeting */}
        <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
          
          <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-200/60 px-3.5 py-1.5 rounded-full text-rose-600 text-[10px] font-bold uppercase tracking-widest leading-none">
            <Sparkles size={11} className="text-amber-500 fill-amber-500 animate-spin" />
            Experiência Nail Estética Premium em Itajubá
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-stone-900 tracking-tight font-extrabold leading-tight">
            Sua beleza esculpida em <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-amber-500 to-rose-600">detalhes de luxo</span>
          </h1>

          <p className="text-stone-500 text-sm sm:text-md max-w-xl mx-auto lg:mx-0 leading-relaxed text-balance">
            No <strong>Studio Larissa</strong>, transformamos o cuidado das suas mãos e pés em um ritual de bem-estar. Especialistas em alongamentos de alta resistência, fibra de vidro ultrafina, blindagens e nail art personalizada.
          </p>

          {/* Action Call for Bookings & AI Consultation */}
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-3">
            <button
              onClick={onStartBooking}
              className="w-full sm:w-auto px-8 py-4 bg-stone-900 border border-stone-800 hover:bg-stone-800 text-amber-100 text-xs font-black uppercase tracking-widest rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] cursor-pointer"
            >
              Agendar Online Agora
            </button>
            <button
              onClick={onGoToAi}
              className="w-full sm:w-auto px-6 py-4 bg-white hover:bg-rose-50/50 text-stone-800 text-xs font-black uppercase tracking-widest rounded-full shadow-sm hover:shadow border border-rose-200/60 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles size={14} className="text-amber-500 fill-amber-500" />
              Sugestão Virtual I.A.
            </button>
          </div>

          {/* Core visual certifications */}
          <div className="grid grid-cols-3 gap-4 pt-8 border-t border-rose-100 max-w-md mx-auto lg:mx-0">
            <div className="text-center lg:text-left space-y-1">
              <span className="block text-lg font-bold text-stone-800 font-mono">100%</span>
              <span className="text-[9px] uppercase tracking-wider text-stone-400 font-semibold block">Esterilizado</span>
            </div>
            <div className="text-center lg:text-left space-y-1">
              <span className="block text-lg font-bold text-stone-800 font-mono">OPI</span>
              <span className="text-[9px] uppercase tracking-wider text-stone-400 font-semibold block">Esmaltes Importados</span>
            </div>
            <div className="text-center lg:text-left space-y-1">
              <span className="block text-lg font-bold text-stone-800 font-mono">4.9★</span>
              <span className="text-[9px] uppercase tracking-wider text-stone-400 font-semibold block">Satisfação Clientes</span>
            </div>
          </div>

        </div>

        {/* Right Column: Imagery grid layout */}
        <div className="lg:col-span-5 relative">
          
          <div className="relative mx-auto w-full max-w-sm">
            
            {/* Visual background frame */}
            <div className="absolute inset-x-0 -bottom-6 -left-6 w-full h-full border-2 border-stone-800 rounded-3xl translate-x-3 translate-y-3 pointer-events-none"></div>

            {/* Main Luxury Portrait */}
            <div className="relative h-[26rem] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-stone-200">
              <img
                src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=600&auto=format&fit=crop"
                alt="Studio Larissa Nails Highlight"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 via-transparent to-transparent"></div>

              {/* Floating testimonial card right inside the image */}
              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm p-3.5 rounded-2xl shadow-lg border border-rose-100 flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-amber-100 border-2 border-white overflow-hidden shrink-0">
                  <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=120" alt="Amanda" className="h-full w-full object-cover" />
                </div>
                <div className="text-[10px]">
                  <div className="flex items-center gap-1">
                    <span className="font-bold text-stone-900">Amanda Silva</span>
                    <span className="text-amber-500 font-bold">★★★★★</span>
                  </div>
                  <p className="text-stone-500 italic mt-0.5 leading-snug">“A Larissa esculpe de forma impecável, minhas unhas duram 30 dias intactas!”</p>
                </div>
              </div>
            </div>

            {/* Tiny accent chip left */}
            <div className="absolute -top-4 -left-4 bg-amber-400 text-stone-950 font-bold uppercase text-[9px] py-1 px-3 rounded-full border border-amber-500 shadow-md flex items-center gap-1 select-none">
              <Heart size={10} className="fill-stone-950" />
              Exclusividade
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
