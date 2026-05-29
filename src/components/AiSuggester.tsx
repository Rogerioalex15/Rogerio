import React, { useState } from 'react';
import { Sparkles, Loader2, ArrowRight, Check, Calendar, Heart, Eye } from 'lucide-react';

interface AiSuggesterProps {
  onQuickBook: (serviceId: string) => void;
  isLoadingService?: boolean;
}

export default function AiSuggester({ onQuickBook }: AiSuggesterProps) {
  const [occasion, setOccasion] = useState('Dia a dia');
  const [style, setStyle] = useState('Elegante / Clássico');
  const [skinTone, setSkinTone] = useState('Claro / Neutro');
  const [habits, setHabits] = useState('Digito muito em computador');
  const [favoriteColors, setFavoriteColors] = useState('Tons nude, rosa e dourado delicado');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchNailSuggestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/gemini/suggest-nail', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          occasion,
          style,
          skinTone,
          habits,
          favoriteColors,
        }),
      });

      if (!response.ok) {
        throw new Error('Falha ao obter conselho do servidor local.');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError('Desculpe, ocorreu um erro ao gerar suas sugestões. Verifique se o seu GEMINI_API_KEY foi adicionado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-stone-50 py-12 px-4 md:px-8" id="ai-suggester-component">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-stone-500 uppercase tracking-widest text-xs font-semibold flex items-center justify-center gap-2">
            <Sparkles size={16} className="text-amber-500 fill-amber-500 animate-spin" />
            Inteligência Artificial
          </span>
          <h2 className="text-3xl font-serif text-stone-900 mt-1">Estilista Virtual Studio Larissa</h2>
          <p className="text-stone-500 text-sm max-w-md mx-auto mt-2">
            Nossa Inteligência Artificial sugere as unhas perfeitas com base no seu ritmo de vida, tom de pele e ocasiões especiais.
          </p>
          <div className="h-1 bg-amber-400 w-16 mx-auto mt-4 rounded-full"></div>
        </div>

        <div className="grid md:grid-cols-12 gap-8 items-start">
          {/* Form Area */}
          <form
            onSubmit={fetchNailSuggestion}
            className="md:col-span-5 bg-white p-6 rounded-2xl shadow-xl border border-rose-100 flex flex-col gap-5"
          >
            <h3 className="font-serif text-stone-900 font-semibold flex items-center gap-2 text-md border-b border-rose-100 pb-2">
              Seu Estilo e Ritmo
            </h3>

            <div>
              <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-widest mb-1.5">
                Para qual Ocasião?
              </label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full text-sm bg-stone-50 border border-stone-200/80 rounded-xl p-3 focus:outline-none focus:border-rose-300 text-stone-800"
              >
                <option value="Dia a dia profissional">Dia a dia / Trabalho</option>
                <option value="Casamento (Noiva)">Casamento (Sou a Noiva)</option>
                <option value="Casamento (Madrinha / Convidada)">Casamento (Madrinha ou Convidada)</option>
                <option value="Formatura / Evento de gala">Formatura ou Gala</option>
                <option value="Festa descontraída / Balada">Festa descontraída ou Balada</option>
                <option value="Encontro romântico especial">Encontro romântico especial</option>
                <option value="Viagem de Férias e Praia">Viagem de Férias e Praia</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-widest mb-1.5">
                Seu Estilo Pessoal
              </label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full text-sm bg-stone-50 border border-stone-200/80 rounded-xl p-3 focus:outline-none focus:border-rose-300 text-stone-800"
              >
                <option value="Elegante / Clássico discreto">Clássico Elegante (Discreto)</option>
                <option value="Minimalista Moderno e sofisticado">Minimalista Moderno</option>
                <option value="Extravagante / Ousado com muita presença">Extravagante e Ousado</option>
                <option value="Delicada, Romântica e floral">Romântica e Delicada</option>
                <option value="Glamour brilhante com glitter e joias">Glamour e Sparkle</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-widest mb-1.5">
                Seu tom de pele dominante
              </label>
              <select
                value={skinTone}
                onChange={(e) => setSkinTone(e.target.value)}
                className="w-full text-sm bg-stone-50 border border-stone-200/80 rounded-xl p-3 focus:outline-none focus:border-rose-300 text-stone-800"
              >
                <option value="Pele muito clara com subtom frio">Claro / Frio</option>
                <option value="Pele clara com subtom quente ou neutro">Claro / Quente</option>
                <option value="Pele morena clara levemente bronzeada">Morena Clara</option>
                <option value="Pele morena escura com subtom dourado">Morena Escura</option>
                <option value="Pele negra com subtom avermelhado ou neutro">Negra / Retinta</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-widest mb-1.5">
                Seus Hábitos de Mão
              </label>
              <select
                value={habits}
                onChange={(e) => setHabits(e.target.value)}
                className="w-full text-sm bg-stone-50 border border-stone-200/80 rounded-xl p-3 focus:outline-none focus:border-rose-300 text-stone-800"
              >
                <option value="Digito muito no computador e celular regulamente">Digito muito o dia todo</option>
                <option value="Trabalho manual frequente (limpeza, cosméticos, cozinha)">Serviços manuais domésticos/comerciais</option>
                <option value="Pratico esportes de impacto (musculação, crossfit, vôlei)">Pratico musculação ou esportes</option>
                <option value="Trabalho normal sem atrito e com rotina tranquila">Mãos livres de atrito extremo</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-600 uppercase tracking-widest mb-1.5">
                Cores de preferência ou a evitar
              </label>
              <input
                type="text"
                value={favoriteColors}
                onChange={(e) => setFavoriteColors(e.target.value)}
                placeholder="Ex: Quero vermelho e preto... Evitar azul."
                className="w-full text-sm bg-stone-50 border border-stone-200/80 rounded-xl p-3 focus:outline-none focus:border-rose-300 text-stone-800"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 bg-gradient-to-r from-stone-900 to-amber-950 hover:from-stone-950 hover:to-amber-950 text-white font-medium rounded-full text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin text-amber-400" size={16} />
                  Analisando Visagismo...
                </>
              ) : (
                <>
                  <Sparkles size={16} className="text-amber-400 fill-amber-400" />
                  Sugestão Personalizada
                </>
              )}
            </button>
          </form>

          {/* Results Area */}
          <div className="md:col-span-7 h-full flex flex-col justify-center">
            {loading && (
              <div className="bg-white p-8 rounded-2xl border border-rose-100/60 shadow-xl text-center flex flex-col items-center justify-center min-h-[400px]">
                <div className="relative mb-6">
                  <div className="absolute inset-0 bg-rose-200/40 rounded-full blur-xl scale-125 animate-pulse"></div>
                  <Loader2 className="animate-spin text-stone-800 relative z-10" size={48} />
                </div>
                <h4 className="font-serif text-lg text-stone-800 font-semibold mb-2">
                  Gerando sua recomendação exclusiva do Studio Larissa
                </h4>
                <div className="space-y-2 mt-4 text-xs text-stone-400 max-w-sm">
                  <p className="animate-pulse">“Analisando as proporções ideais para suas mãos...”</p>
                  <p className="animate-pulse delay-200">“Sintonizando com os produtos importados do nosso acervo...”</p>
                  <p className="animate-pulse delay-500">“A Larissa está finalizando o design virtual perfeito...”</p>
                </div>
              </div>
            )}

            {!loading && !result && !error && (
              <div className="bg-gradient-to-br from-rose-50/20 to-amber-50/20 p-8 rounded-2xl border border-dashed border-rose-200/80 text-center flex flex-col items-center justify-center min-h-[400px]">
                <div className="p-4 bg-white rounded-full shadow-md mb-4 text-rose-300">
                  <Heart size={36} className="fill-rose-100 text-rose-400" />
                </div>
                <h4 className="font-serif text-lg text-stone-800 font-medium mb-2">Suas unhas expressam sua identidade</h4>
                <p className="text-xs text-stone-500 max-w-sm leading-relaxed">
                  Preencha o formulário ao lado com suas preferências e nossa inteligência artificial fará uma leitura inteligente de design, tom de pele e esmaltação.
                </p>
              </div>
            )}

            {error && (
              <div className="bg-rose-50 border border-rose-200 p-6 rounded-2xl text-center flex flex-col items-center justify-center min-h-[400px]">
                <p className="text-rose-800 font-medium mb-3">{error}</p>
                <div className="text-xs text-stone-500 max-w-md bg-white p-4 rounded-xl shadow-sm border border-rose-100">
                  <p className="font-semibold mb-1">Dica para o Desenvolvedor:</p>
                  Certifique-se de configurar o <code className="bg-rose-50 px-1 py-0.5 rounded text-rose-600">GEMINI_API_KEY</code> no painel de segredos (Secrets) do seu Google AI Studio para ativar de forma real a inteligência artificial!
                </div>
              </div>
            )}

            {result && (
              <div className="bg-white p-6 rounded-2xl shadow-xl border border-rose-100">
                <span className="bg-rose-50 text-rose-600 text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full border border-rose-200/50 inline-block mb-4">
                  Recomendação Virtual Especial
                </span>
                
                <h3 className="font-serif text-2xl text-stone-900 font-bold mb-4">{result.serviceName}</h3>
                
                <div className="bg-rose-50/30 border-l-4 border-amber-400 p-4 rounded-r-xl mb-6 italic text-stone-700 text-sm leading-relaxed">
                  "{result.stylistMessage}"
                </div>

                <div className="grid sm:grid-cols-2 gap-4 mb-6">
                  <div className="bg-stone-50 p-4 rounded-xl border border-stone-200/30">
                    <h5 className="text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Formato de Unha Ideal</h5>
                    <p className="text-xs text-stone-800 leading-relaxed font-semibold">{result.shape}</p>
                  </div>
                  <div className="bg-stone-50 p-4 rounded-xl border border-stone-200/30">
                    <h5 className="text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">Paleta de Cores Sugerida</h5>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {result.colorPalette?.map((color: string, i: number) => (
                        <span key={i} className="bg-amber-100/50 text-amber-900 text-[10px] font-semibold px-2.5 py-1 rounded-full border border-amber-200">
                          {color}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4 mb-6 text-sm">
                  <div className="flex items-start gap-2.5">
                    <div className="bg-rose-100/55 p-1 rounded-full text-rose-600 shrink-0 mt-0.5">
                      <Check size={14} />
                    </div>
                    <div>
                      <strong className="text-stone-800 text-xs uppercase tracking-wider">Ideia de Arte Esculpida:</strong>
                      <p className="text-stone-600 text-xs mt-0.5 leading-relaxed">{result.nailArtIdea}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <div className="bg-rose-100/55 p-1 rounded-full text-rose-600 shrink-0 mt-0.5">
                      <Check size={14} />
                    </div>
                    <div>
                      <strong className="text-stone-800 text-xs uppercase tracking-wider">Dica Premium de Durabilidade:</strong>
                      <p className="text-stone-600 text-xs mt-0.5 leading-relaxed">{result.maintenanceTip}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-stone-100 pt-5 flex items-center justify-between flex-wrap gap-4">
                  <div className="text-stone-500 text-[10px]">
                    Sugerido pelo modelo de IA <strong className="text-stone-700">Gemini 3.5</strong>
                  </div>
                  <button
                    onClick={() => onQuickBook(result.serviceId)}
                    className="px-6 py-2.5 bg-gradient-to-r from-amber-400 to-rose-400 hover:from-amber-500 hover:to-rose-500 text-stone-900 text-xs font-bold uppercase tracking-wider rounded-full shadow-md transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Calendar size={14} />
                    Agendar Recomendações
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
