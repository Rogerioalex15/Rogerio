import React, { useState } from 'react';
import { Search, Clock, Sparkles, SlidersHorizontal, X } from 'lucide-react';
import { Service } from '../types';

interface ServicesSectionProps {
  services: Service[];
  onBookService: (service: Service) => void;
}

export default function ServicesSection({ services, onBookService }: ServicesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const categories = [
    { id: 'all', name: 'Todos os Serviços' },
    { id: 'manicure', name: 'Manicure' },
    { id: 'pedicure', name: 'Pedicure' },
    { id: 'alongamento', name: 'Alongamento' },
    { id: 'blindagem', name: 'Blindagem & Proteção' }
  ];

  const filteredServices = services.filter((srv) => {
    const srvCategoryLower = (srv.category || '').toLowerCase().trim();
    const matchesCategory = activeCategory === 'all' || srvCategoryLower === activeCategory.toLowerCase().trim();
    
    // Get corresponding category name to search by treatment type and handle case mismatch
    const categoryObj = categories.find(c => c.id.toLowerCase() === srvCategoryLower);
    const categoryName = categoryObj ? categoryObj.name : srv.category;
    
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch = 
      srv.name.toLowerCase().includes(term) || 
      (srv.description || '').toLowerCase().includes(term) ||
      srvCategoryLower.includes(term) ||
      (categoryName || '').toLowerCase().includes(term);
      
    return matchesCategory && matchesSearch;
  });

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hrs}h ${mins}min` : `${hrs}h`;
  };

  const handleClearSearch = () => {
    setSearchTerm('');
  };

  return (
    <div className="py-16 px-4 md:px-8 max-w-7xl mx-auto" id="services-section">
      <div className="text-center mb-8">
        <span className="text-stone-500 uppercase tracking-widest text-xs font-semibold">Nosso Menu</span>
        <h2 className="text-3xl font-serif text-stone-900 mt-1">Serviços Exclusivos e Valores</h2>
        <p className="text-stone-500 text-sm max-w-md mx-auto mt-2 text-balance">
          Tratamentos modernos e materiais importados para a saúde de suas unhas, cutilagem impecável e esmaltação duradoura.
        </p>
        <div className="h-1 bg-amber-400 w-16 mx-auto mt-4 rounded-full"></div>
      </div>

      {/* Prominent Search Banner Container */}
      <div className="max-w-3xl mx-auto bg-stone-50 border border-stone-200/60 p-6 rounded-3xl mb-10 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-center">
          {/* Enhanced Search Input */}
          <div className="relative w-full flex-grow">
            <input
              type="text"
              placeholder="Pesquisar por nome ou tipo de tratamento (ex: gel, blindagem, manicure, spa)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs bg-white border border-stone-200 rounded-2xl py-3.5 pl-11 pr-11 focus:outline-none focus:ring-2 focus:ring-amber-400/40 focus:border-amber-400 text-stone-800 placeholder-stone-400 shadow-inner"
            />
            <Search className="absolute left-4 top-3.5 text-stone-400" size={16} />
            {searchTerm && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-4 top-3.5 text-stone-400 hover:text-stone-600 transition"
                title="Limpar pesquisa"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Quick Suggestion Tags inside Search Area */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[10px] text-stone-400 uppercase font-bold tracking-wider mr-1">Sugestões:</span>
          {[
            { label: 'Gel', query: 'gel' },
            { label: 'Fibra', query: 'fibra' },
            { label: 'Spa dos Pés', query: 'spa' },
            { label: 'Blindagem', query: 'blindagem' },
            { label: 'Combo Múltiplo', query: 'combo' }
          ].map((tag) => (
            <button
              key={tag.label}
              onClick={() => setSearchTerm(tag.query)}
              className={`px-3 py-1 rounded-lg text-[10px] font-semibold transition ${
                searchTerm.toLowerCase() === tag.query
                  ? 'bg-amber-400 text-stone-900 border border-amber-500'
                  : 'bg-white hover:bg-stone-100 text-stone-500 border border-stone-150'
              }`}
            >
              #{tag.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Navigation */}
      <div className="flex flex-wrap gap-2 items-center justify-center mb-10 pb-6 border-b border-rose-100/50">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeCategory === cat.id
                ? 'bg-stone-900 border border-stone-900 text-amber-100 shadow-md scale-102 font-extrabold'
                : 'bg-white border border-stone-200 text-stone-600 hover:border-stone-400 hover:text-stone-900'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Services Grid */}
      {filteredServices.length === 0 ? (
        <div className="text-center py-16 text-stone-400">
          Nenhum serviço correspondente encontrado para sua busca. tente outro termo.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredServices.map((srv) => (
            <div
              key={srv.id}
              className="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl border border-rose-50/50 transition-all duration-300 flex flex-col h-full"
            >
              {/* Product Image */}
              <div className="relative h-56 overflow-hidden">
                <img
                  src={srv.imageUrl}
                  alt={srv.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 to-transparent"></div>
                
                {/* Category Badge */}
                <span className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-stone-900 text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full shadow-sm border border-rose-100">
                  {(() => {
                    const srvCategoryLower = (srv.category || '').toLowerCase().trim();
                    const catObj = categories.find(c => c.id.toLowerCase() === srvCategoryLower);
                    return catObj ? catObj.name : srv.category;
                  })()}
                </span>

                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                  <span className="text-xl font-serif font-bold text-amber-100">
                    R$ {srv.price.toFixed(2).replace('.', ',')}
                  </span>
                  <span className="text-xs font-semibold flex items-center gap-1 bg-stone-950/40 py-1 px-2.5 rounded-lg border border-white/25">
                    <Clock size={13} />
                    {formatDuration(srv.duration)}
                  </span>
                </div>
              </div>

              {/* Product Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-lg font-bold text-stone-900 group-hover:text-rose-600 transition-colors">
                    {srv.name}
                  </h3>
                  <p className="text-stone-500 text-xs mt-2.5 leading-relaxed line-clamp-3">
                    {srv.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-rose-50/40 pt-4 flex items-center justify-between">
                  <span className="text-[10px] text-stone-400 uppercase tracking-widest flex items-center gap-1">
                    <Sparkles size={11} className="text-amber-500 fill-amber-500" />
                    Material Esterilizado
                  </span>
                  
                  <button
                    onClick={() => onBookService(srv)}
                    className="px-5 py-2 bg-stone-900 hover:bg-stone-800 text-amber-100 text-xs font-medium rounded-full uppercase tracking-wider shadow-sm hover:shadow-md transition-all cursor-pointer"
                  >
                    Agendar Horário
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
