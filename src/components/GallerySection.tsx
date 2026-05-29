import React, { useState } from 'react';
import { Columns, Play, Image, Sparkles, Upload, CheckCircle2 } from 'lucide-react';
import { GalleryItem } from '../types';

interface GallerySectionProps {
  galleryItems: GalleryItem[];
  onUploadItem?: (item: GalleryItem) => void;
  isAdmin?: boolean;
}

export default function GallerySection({ galleryItems, onUploadItem, isAdmin = false }: GallerySectionProps) {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [uploadedBeforeUrl, setUploadedBeforeUrl] = useState('');
  const [uploadedAfterUrl, setUploadedAfterUrl] = useState('');
  const [uploadedTitle, setUploadedTitle] = useState('');
  const [uploadedCategory, setUploadedCategory] = useState('Alongamento');
  
  const [showSliderId, setShowSliderId] = useState<string | null>(null);
  const [sliderPosition, setSliderPosition] = useState(50); // 0 to 100
  const [addMsg, setAddMsg] = useState('');

  const categories = ['all', 'Alongamento', 'Nail Art', 'Blindagem', 'Manicure'];

  const filteredItems = galleryItems.filter((item) => {
    return activeTab === 'all' || item.category.toLowerCase() === activeTab.toLowerCase();
  });

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedAfterUrl || !uploadedTitle) return;

    if (onUploadItem) {
      onUploadItem({
        id: `g_uploaded_${Date.now()}`,
        title: uploadedTitle,
        category: uploadedCategory,
        afterUrl: uploadedAfterUrl,
        beforeUrl: uploadedBeforeUrl ? uploadedBeforeUrl : undefined
      });
    }

    setUploadedTitle('');
    setUploadedAfterUrl('');
    setUploadedBeforeUrl('');
    setAddMsg('Foto publicada com sucesso na galeria do Studio Larissa!');
    setTimeout(() => setAddMsg(''), 3000);
  };

  return (
    <div className="py-16 px-4 md:px-8 max-w-7xl mx-auto" id="gallery-section">
      <div className="text-center mb-12">
        <span className="text-stone-500 uppercase tracking-widest text-xs font-semibold">Portfólio Studio Larissa</span>
        <h2 className="text-3xl font-serif text-stone-900 mt-1">Nossa Galeria e Transformações</h2>
        <p className="text-stone-500 text-sm max-w-md mx-auto mt-2">
          Compare transformações de “Antes e Depois” e inspire-se com as mais belas artes esculpidas com absoluto zelo.
        </p>
        <div className="h-1 bg-amber-400 w-16 mx-auto mt-4 rounded-full"></div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 justify-center mb-10 pb-4 border-b border-rose-100">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveTab(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === cat
                ? 'bg-amber-400/25 border border-amber-500/50 text-amber-950 font-bold'
                : 'bg-white border border-stone-200 text-stone-500 hover:border-stone-400'
            }`}
          >
            {cat === 'all' ? 'Ver Todos' : cat}
          </button>
        ))}
      </div>

      {/* Before & After highlighting */}
      <div className="mb-10 p-6 bg-gradient-to-r from-rose-50/40 via-stone-50/50 to-amber-50/40 rounded-3xl border border-rose-105 border-stone-200/50">
        <h3 className="font-serif text-lg font-bold text-stone-800 mb-4 text-center flex items-center justify-center gap-2">
          <Columns size={18} className="text-amber-500" />
          Destaque: Interativo Antes & Depois
        </h3>
        
        <div className="grid md:grid-cols-2 gap-8 items-center justify-center max-w-4xl mx-auto">
          {/* Interactive slider */}
          <div className="relative h-80 rounded-2xl overflow-hidden shadow-xl border border-stone-300 mx-auto w-full max-w-md group bg-stone-100">
            {/* After Image */}
            <img
              src="https://images.unsplash.com/photo-1632345031435-8797b2d58045?q=80&w=500" 
              alt="Depois"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <span className="absolute bottom-4 right-4 bg-stone-900/90 text-amber-100 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest border border-stone-800 z-10">
              Pronto: Fibra de Vidros
            </span>

            {/* Before image wrapper with sliding clip */}
            <div 
              className="absolute inset-0 w-full h-full overflow-hidden" 
              style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
            >
              <img
                src="https://images.unsplash.com/photo-1519014816548-bf5fe059798b?q=80&w=500"
                alt="Antes"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover filter saturate-50"
              />
              <span className="absolute bottom-4 left-4 bg-rose-900/90 text-rose-100 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest border border-rose-800 z-10">
                Unha Sem Tratamento
              </span>
            </div>

            {/* Slide Controller Handle */}
            <div 
              className="absolute top-0 bottom-0 w-1 bg-amber-400 cursor-ew-resize flex items-center justify-center pointer-events-none"
              style={{ left: `${sliderPosition}%` }}
            >
              <div className="w-8 h-8 rounded-full bg-stone-900 text-amber-100 border border-amber-400 flex items-center justify-center shadow-lg font-bold text-xs">
                ↔
              </div>
            </div>

            {/* Invisible Input slider overlay */}
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPosition}
              onChange={(e) => setSliderPosition(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
            />
          </div>

          <div className="text-center md:text-left flex flex-col gap-3">
            <span className="text-rose-500 font-bold uppercase tracking-widest text-[10px] flex items-center justify-center md:justify-start gap-1">
              <Sparkles size={12} className="text-amber-500 fill-amber-500" />
              Nail Art Visagismo
            </span>
            <h4 className="font-serif text-2xl text-stone-800 font-semibold leading-snug">Visualizador Deslizante de Acabamento</h4>
            <p className="text-xs text-stone-500 leading-relaxed">
              Arraste o cursor horizontal sobre a imagem para contrastar o estado de desgaste inicial e a cutilagem profunda final acompanhada de nosso alongamento de gel estrutural.
            </p>
            <div className="text-xs text-stone-400 italic">
              *Arraste de um lado ao outro para brincar!
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="group bg-white rounded-2xl overflow-hidden border border-stone-200/50 shadow-sm hover:shadow-lg transition-all duration-300"
          >
            <div className="relative h-64 overflow-hidden bg-stone-50">
              <img
                src={item.afterUrl}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              
              {/* Category Badge */}
              <span className="absolute bottom-4 left-4 bg-stone-900/90 text-white text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 rounded border border-stone-800">
                {item.category}
              </span>

              {item.beforeUrl && (
                <button
                  onClick={() => {
                    setShowSliderId(showSliderId === item.id ? null : item.id);
                  }}
                  className="absolute bottom-4 right-4 bg-white/95 text-stone-900 text-[10px] font-semibold tracking-wider px-3 py-1 rounded-full shadow border hover:bg-stone-50 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Columns size={12} />
                  {showSliderId === item.id ? 'Fechar Antes' : 'Revelar Antes'}
                </button>
              )}

              {/* Before Overlay slide when triggered */}
              {showSliderId === item.id && item.beforeUrl && (
                <div className="absolute inset-0 z-10 transition-all duration-500 bg-stone-900">
                  <img
                    src={item.beforeUrl}
                    alt="Antes"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-stone-950/20"></div>
                  <span className="absolute top-4 left-4 bg-rose-900 text-white text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 rounded border border-rose-800">
                    Antes do Tratamento
                  </span>
                  <button
                    onClick={() => setShowSliderId(null)}
                    className="absolute bottom-4 right-4 bg-stone-950 text-white text-[10px] font-semibold tracking-wider px-3 py-1 rounded-full shadow border border-stone-800 hover:bg-stone-900 cursor-pointer"
                  >
                    Voltar pro Depois
                  </button>
                </div>
              )}
            </div>

            <div className="p-4">
              <h4 className="font-serif text-sm font-semibold text-stone-800 leading-snug line-clamp-2">
                {item.title}
              </h4>
            </div>
          </div>
        ))}
      </div>

      {/* Admin quick add to gallery */}
      {isAdmin && (
        <div className="mt-12 bg-white rounded-2xl p-6 shadow-md border border-amber-200">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-3 mb-4">
            <Upload className="text-amber-500" size={18} />
            <h3 className="font-serif text-stone-900 font-semibold text-md">Painel Admin: Adicionar Foto ao Portfólio</h3>
          </div>

          {addMsg && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center gap-1.5">
              <CheckCircle2 size={16} />
              {addMsg}
            </div>
          )}

          <form onSubmit={handleUploadSubmit} className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-[10px] uppercase font-bold text-stone-500 mb-1">Título da Foto</label>
              <input
                type="text"
                required
                placeholder="Ex: Banho de Gel Vermelho Matte"
                value={uploadedTitle}
                onChange={(e) => setUploadedTitle(e.target.value)}
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-stone-500 mb-1">URL da Imagem (Depois)</label>
              <input
                type="url"
                required
                placeholder="https://images.unsplash.com..."
                value={uploadedAfterUrl}
                onChange={(e) => setUploadedAfterUrl(e.target.value)}
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-stone-500 mb-1">URL da Imagem Antes (Opcional)</label>
              <input
                type="url"
                placeholder="https://..."
                value={uploadedBeforeUrl}
                onChange={(e) => setUploadedBeforeUrl(e.target.value)}
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <label className="block text-[10px] uppercase font-bold text-stone-500 mb-1">Categoria</label>
                <select
                  value={uploadedCategory}
                  onChange={(e) => setUploadedCategory(e.target.value)}
                  className="w-full text-xs bg-stone-50 border border-stone-200 rounded-lg p-2.5 focus:outline-none focus:border-amber-400"
                >
                  <option value="Alongamento">Alongamento</option>
                  <option value="Nail Art">Nail Art</option>
                  <option value="Blindagem">Blindagem</option>
                  <option value="Manicure">Manicure</option>
                </select>
              </div>

              <button
                type="submit"
                className="px-4 py-2.5 bg-stone-900 border border-stone-900 hover:bg-stone-800 text-amber-100 rounded-lg text-xs uppercase font-extrabold tracking-widest cursor-pointer self-end"
              >
                Postar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
