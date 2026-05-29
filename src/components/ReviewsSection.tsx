import React, { useState } from 'react';
import { Star, MessageSquare, Award, CheckCircle } from 'lucide-react';
import { Review } from '../types';

interface ReviewsSectionProps {
  reviews: Review[];
  onAddReview: (review: Omit<Review, 'id' | 'date'>) => void;
  currentUser: any;
  services: any[];
}

export default function ReviewsSection({ reviews, onAddReview, currentUser, services }: ReviewsSectionProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [selectedService, setSelectedService] = useState(services[0]?.name || 'Alongamento em Gel');
  const [showForm, setShowForm] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const averageRating = (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    onAddReview({
      userName: currentUser ? currentUser.name : 'Cliente Anônima',
      rating,
      comment,
      serviceName: selectedService
    });

    setComment('');
    setRating(5);
    setShowForm(false);
    setSuccessMsg('Obrigada! Sua avaliação foi enviada para moderação e publicada com sucesso.');
    setTimeout(() => {
      setSuccessMsg('');
    }, 4000);
  };

  return (
    <div className="bg-rose-50/30 py-12 px-4 md:px-8 border-y border-rose-100" id="reviews-section">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-stone-500 uppercase tracking-widest text-xs font-semibold">Depoimentos</span>
          <h2 className="text-3xl font-serif text-stone-900 mt-1">O que dizem nossas clientes</h2>
          <div className="h-1 bg-amber-400 w-16 mx-auto mt-4 rounded-full"></div>
        </div>

        {/* Global Stats */}
        <div className="grid md:grid-cols-3 gap-6 bg-white p-6 rounded-2xl shadow-xl border border-rose-100/50 mb-10">
          <div className="flex flex-col items-center justify-center text-center p-4 border-r border-stone-100 last:border-0 md:border-r">
            <span className="text-5xl font-serif font-bold text-stone-900">{averageRating}</span>
            <div className="flex items-center gap-1 my-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} size={16} className={`${s <= Math.round(Number(averageRating)) ? 'fill-amber-400 text-amber-400' : 'text-stone-200'}`} />
              ))}
            </div>
            <span className="text-xs text-stone-500 font-medium">Avaliação de {reviews.length} clientes</span>
          </div>

          <div className="flex flex-col items-center justify-center text-center p-4 border-r border-stone-100 last:border-0 md:border-r">
            <span className="text-lg font-serif font-semibold text-stone-800 flex items-center gap-1">
              <Award className="text-amber-500" size={18} />
              100% Premium
            </span>
            <p className="text-xs text-stone-500 mt-2 max-w-xs leading-relaxed">
              Materiais esterilizados em autoclave e produtos de marcas importadas renomadas internacionalmente.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center text-center p-4">
            <span className="text-stone-800 text-sm font-semibold flex items-center gap-2">
              <CheckCircle className="text-emerald-500" size={18} /> Recomendações
            </span>
            <button
              onClick={() => setShowForm(!showForm)}
              className="mt-4 px-5 py-2 bg-stone-950 hover:bg-stone-800 text-white rounded-full text-xs font-medium tracking-wider transition-all shadow-md uppercase"
            >
              {showForm ? 'Fechar Avaliação' : 'Deixar Avaliação'}
            </button>
          </div>
        </div>

        {successMsg && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm flex items-center gap-2">
            <CheckCircle size={18} />
            {successMsg}
          </div>
        )}

        {/* Review Form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-lg border-2 border-stone-100 mb-10 transition-all duration-300">
            <h3 className="font-serif text-lg text-stone-900 mb-4 font-semibold">Faça sua avaliação</h3>
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-widest mb-1">Qual o serviço realizado?</label>
                <select
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="w-full text-sm bg-stone-50 border border-stone-200/80 rounded-xl p-3 focus:outline-none focus:border-rose-300 text-stone-800"
                >
                  {services.map((srv) => (
                    <option key={srv.id} value={srv.name}>{srv.name}</option>
                  ))}
                  <option value="Outro Serviço">Outro Serviço</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-widest mb-1">Nota (1 a 5 Estrelas)</label>
                <div className="flex items-center gap-2 py-3">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      className="hover:scale-125 transition-transform"
                    >
                      <Star size={24} className={`${s <= rating ? 'fill-amber-400 text-amber-400' : 'text-stone-300'}`} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-widest mb-1">Seu Comentário</label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Conte para nós como foi sua experiência no Studio Larissa..."
                className="w-full text-sm bg-stone-50 border border-stone-200/80 rounded-xl p-3 focus:outline-none focus:border-rose-300 text-stone-800"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-medium rounded-full text-xs uppercase tracking-wider transition-all"
            >
              Publicar Avaliação
            </button>
          </form>
        )}

        {/* Existing Reviews list */}
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm hover:shadow-md transition-all">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-semibold text-stone-800 text-sm">{r.userName}</h4>
                  <span className="text-xs text-rose-500/80 font-medium tracking-wide bg-rose-50/50 py-0.5 px-2 rounded-full border border-rose-100/35 inline-block mt-1">
                    {r.serviceName}
                  </span>
                </div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={14} className={`${star <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-stone-200'}`} />
                  ))}
                </div>
              </div>
              <p className="text-stone-600 text-sm leading-relaxed italic">
                "{r.comment}"
              </p>
              <div className="flex justify-end mt-2">
                <span className="text-[10px] text-stone-400">{new Date(r.date).toLocaleDateString('pt-BR')}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
