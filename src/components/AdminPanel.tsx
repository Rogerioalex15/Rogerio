import React, { useState } from 'react';
import { LayoutDashboard, Calendar, DollarSign, PenTool, Percent, Users, Star, ArrowUpRight, Plus, CheckCircle2, XCircle, AlertCircle, Trash2, ArrowLeft, MessageSquare } from 'lucide-react';
import { Appointment, Service, Coupon, FinancialRecord, Review } from '../types';
import InternalChat from './InternalChat';

interface AdminPanelProps {
  appointments: Appointment[];
  services: Service[];
  coupons: Coupon[];
  financials: FinancialRecord[];
  reviews: Review[];
  clientsList: any[];
  onUpdateAppStatus: (id: string, status: 'confirmed' | 'cancelled') => void;
  onUpdateClientPoints: (uid: string, newPoints: number) => void;
  onAddService: (service: Service) => void;
  onAddCoupon: (coupon: Coupon) => void;
  onAddFinancialRecord: (record: FinancialRecord) => void;
}

export default function AdminPanel({
  appointments,
  services,
  coupons,
  financials,
  reviews,
  clientsList,
  onUpdateAppStatus,
  onUpdateClientPoints,
  onAddService,
  onAddCoupon,
  onAddFinancialRecord
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'agenda' | 'financial' | 'services' | 'coupons' | 'clients'>('dashboard');
  const [activeChatClientId, setActiveChatClientId] = useState<string | null>(null);
  const [activeChatClientName, setActiveChatClientName] = useState<string>('');
  
  // Date filter for Daily Agenda
  const [filterDate, setFilterDate] = useState(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });

  // Financial Creator states
  const [finDesc, setFinDesc] = useState('');
  const [finAmount, setFinAmount] = useState('');
  const [finType, setFinType] = useState<'income' | 'expense'>('income');
  const [finCat, setFinCat] = useState('Serviços');
  const [finSuccess, setFinSuccess] = useState('');

  // Service Creator states
  const [srvName, setSrvName] = useState('');
  const [srvPrice, setSrvPrice] = useState('');
  const [srvDuration, setSrvDuration] = useState('30');
  const [srvDesc, setSrvDesc] = useState('');
  const [srvCat, setSrvCat] = useState<'manicure' | 'pedicure' | 'alongamento' | 'blindagem'>('manicure');
  const [srvImg, setSrvImg] = useState('');
  const [srvSuccess, setSrvSuccess] = useState('');

  // Coupon Creator states
  const [cpCode, setCpCode] = useState('');
  const [cpType, setCpType] = useState<'fixed' | 'percent'>('percent');
  const [cpVal, setCpVal] = useState('');
  const [cpMin, setCpMin] = useState('');
  const [cpSuccess, setCpSuccess] = useState('');

  // Computations
  const totalRevenueAppointments = appointments
    .filter(a => a.status === 'confirmed')
    .reduce((acc, a) => acc + a.price, 0);

  const totalOtherIncome = financials
    .filter(f => f.type === 'income')
    .reduce((acc, f) => acc + f.amount, 0);

  const totalExpense = financials
    .filter(f => f.type === 'expense')
    .reduce((acc, f) => acc + f.amount, 0);

  const netProfit = (totalRevenueAppointments + totalOtherIncome) - totalExpense;

  const averageRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  const dailyAppointments = appointments.filter(a => a.date === filterDate);

  // Forms Submissions
  const handleAddFinancial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!finDesc || !finAmount) return;

    onAddFinancialRecord({
      id: `f_${Date.now()}`,
      type: finType,
      description: finDesc,
      amount: Number(finAmount),
      date: filterDate,
      category: finCat
    });

    setFinDesc('');
    setFinAmount('');
    setFinSuccess('Lançamento financeiro cadastrado com sucesso!');
    setTimeout(() => setFinSuccess(''), 3000);
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvName || !srvPrice) return;

    const defaultImg = srvImg || 'https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=500';

    onAddService({
      id: `srv_${Date.now()}`,
      name: srvName,
      price: Number(srvPrice),
      duration: Number(srvDuration),
      description: srvDesc,
      category: srvCat,
      imageUrl: defaultImg
    });

    setSrvName('');
    setSrvPrice('');
    setSrvDuration('30');
    setSrvDesc('');
    setSrvImg('');
    setSrvSuccess('Novo serviço adicionado com sucesso ao menu do salão!');
    setTimeout(() => setSrvSuccess(''), 3000);
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cpCode || !cpVal) return;

    onAddCoupon({
      code: cpCode.toUpperCase().replace(/\s+/g, ''),
      discountType: cpType,
      value: Number(cpVal),
      active: true,
      minPurchase: cpMin ? Number(cpMin) : undefined
    });

    setCpCode('');
    setCpVal('');
    setCpMin('');
    setCpSuccess(`Cupom '${cpCode.toUpperCase()}' cadastrado e ativo!`);
    setTimeout(() => setCpSuccess(''), 3000);
  };

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 md:px-8 bg-stone-50 rounded-3xl border border-stone-200/50" id="admin-panel-component">
      
      {/* Admin Title Banner */}
      <div className="bg-stone-950 p-6 rounded-3xl text-amber-100 flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-amber-400">Ponto de Vendas e Retaguarda</span>
          <h2 className="text-2xl font-serif font-bold text-white">Painel Gestão Completa • Gerente Larissa</h2>
        </div>
        <div className="text-right text-xs">
          <span>Usuário Admin: <strong className="text-amber-300">Larissa Designer</strong></span>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-stone-200 pb-3">
        {[
          { id: 'dashboard', label: 'Estatísticas', icon: LayoutDashboard },
          { id: 'agenda', label: 'Agenda Diária', icon: Calendar },
          { id: 'financial', label: 'Finanças Básicas', icon: DollarSign },
          { id: 'services', label: 'Menu Serviços', icon: PenTool },
          { id: 'coupons', label: 'Cupons e Promoções', icon: Percent },
          { id: 'clients', label: 'Fidelidade Clientes', icon: Users }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-amber-400 text-stone-950 font-extrabold shadow'
                  : 'bg-white hover:bg-stone-100 text-stone-600 border border-stone-200/60'
              }`}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Dynamic Content */}

      {/* 1. Dashboard View */}
      {activeTab === 'dashboard' && (
        <div className="space-y-8 animate-[fadeIn_0.15s_ease-out]">
          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="bg-white p-5 rounded-2xl border border-rose-100 shadow-sm text-stone-800">
              <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">Faturamento Conf.</span>
              <span className="text-2xl font-mono font-extrabold mt-1 block">R$ {totalRevenueAppointments.toFixed(2)}</span>
              <div className="text-[9px] text-stone-400 mt-1 flex items-center gap-1">
                <ArrowUpRight size={10} className="text-emerald-500" />
                <span>Proveniente da Agenda</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-rose-100 shadow-sm text-stone-800">
              <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">Salão Caixa (Líquido)</span>
              <span className={`text-2xl font-mono font-extrabold mt-1 block ${netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                R$ {netProfit.toFixed(2)}
              </span>
              <div className="text-[9px] text-stone-400 mt-1">
                <span>Receitas extra minus Despesas</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-rose-100 shadow-sm text-stone-800">
              <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">Sessões Totais</span>
              <span className="text-2xl font-mono font-extrabold mt-1 block">{appointments.length}</span>
              <div className="text-[9px] text-stone-400 mt-1">
                <span>Reserva de horários feitas</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-rose-100 shadow-sm text-stone-800">
              <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">Satisfação Pública</span>
              <span className="text-2xl font-serif font-extrabold mt-1 block flex items-center gap-1">
                {averageRating}
                <Star size={16} className="fill-amber-400 text-amber-400 inline" />
              </span>
              <div className="text-[9px] text-stone-400 mt-1">
                <span>Avalição estrelas {reviews.length} clientes</span>
              </div>
            </div>
          </div>

          {/* Visual statistics custom charts */}
          <div className="grid md:grid-cols-2 gap-8">
            {/* Revenue breakdown visualizer */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200/50">
              <h3 className="font-serif text-sm font-semibold text-stone-800 mb-4 uppercase tracking-wider border-b pb-2">
                Comparativo de Receitas (Aura Fluxo)
              </h3>
              
              <div className="space-y-4 pt-2">
                {/* Agenda */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-stone-500 font-medium">Agendamento de Clientes</span>
                    <span className="font-mono font-bold">R$ {totalRevenueAppointments.toFixed(2)}</span>
                  </div>
                  <div className="w-full bg-stone-100 h-3 rounded-full overflow-hidden">
                    <div className="bg-amber-400 h-full rounded-full" style={{ width: `${Math.min(100, (totalRevenueAppointments / Math.max(1, totalRevenueAppointments + totalOtherIncome)) * 100)}%` }}></div>
                  </div>
                </div>

                {/* Other Revenue */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-stone-500 font-medium">Cursos e Vendas Extras</span>
                    <span className="font-mono font-bold">R$ {totalOtherIncome.toFixed(2)}</span>
                  </div>
                  <div className="w-full bg-stone-100 h-3 rounded-full overflow-hidden">
                    <div className="bg-rose-400 h-full rounded-full" style={{ width: `${Math.min(100, (totalOtherIncome / Math.max(1, totalRevenueAppointments + totalOtherIncome)) * 100)}%` }}></div>
                  </div>
                </div>

                {/* Expenses */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-stone-500 font-medium">Despesas Operacionais e Insumos</span>
                    <span className="font-mono font-bold">R$ {totalExpense.toFixed(2)}</span>
                  </div>
                  <div className="w-full bg-stone-100 h-3 rounded-full overflow-hidden">
                    <div className="bg-stone-800 h-full rounded-full" style={{ width: `${Math.min(100, (totalExpense / Math.max(1, totalRevenueAppointments + totalOtherIncome + totalExpense)) * 100)}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick action logs */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200/50">
              <h3 className="font-serif text-sm font-semibold text-stone-800 mb-4 uppercase tracking-wider border-b pb-2">
                Visão de Atendimento Recente
              </h3>
              <div className="space-y-3 pt-2 text-xs">
                {appointments.slice(-4).reverse().map((app) => (
                  <div key={app.id} className="flex justify-between items-center bg-stone-50 p-2.5 rounded-lg border border-stone-200/20">
                    <div>
                      <span className="font-bold text-stone-700">{app.userName}</span>
                      <p className="text-stone-400 text-[10px]">{app.serviceName} • {app.date}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${app.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {app.status}
                    </span>
                  </div>
                ))}
                {appointments.length === 0 && <p className="text-stone-400 text-center py-4">Nenhum atendimento operado ainda.</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Agenda View */}
      {activeTab === 'agenda' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200/50 space-y-6 animate-[fadeIn_0.15s_ease-out]">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="font-serif text-md font-semibold text-stone-800">Controle de Horários por Data</h3>
              <p className="text-[11px] text-stone-400">Verifique e valide os atendimentos marcados das clientes.</p>
            </div>
            
            {/* Date filter */}
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="bg-stone-100 border border-stone-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-400 text-stone-800"
            />
          </div>

          {dailyAppointments.length === 0 ? (
            <div className="text-center py-12 text-stone-400 text-xs bg-stone-50 rounded-2xl border border-dashed">
              Nenhum agendamento para o dia {filterDate.split('-').reverse().join('/')}.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-stone-600">
                <thead className="bg-stone-50 text-[10px] uppercase font-bold text-stone-500 tracking-wider">
                  <tr>
                    <th className="p-3">Horário</th>
                    <th className="p-3">Cliente</th>
                    <th className="p-3">Serviço</th>
                    <th className="p-3">Preço</th>
                    <th className="p-3">Financeiro</th>
                    <th className="p-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {dailyAppointments.map((app) => (
                    <tr key={app.id} className="hover:bg-stone-50/55 transition-colors">
                      <td className="p-3 font-bold text-stone-800 tracking-tight">{app.time}</td>
                      <td className="p-3">
                        <span className="font-semibold block">{app.userName}</span>
                        <span className="text-[10px] text-stone-400">{app.userPhone}</span>
                      </td>
                      <td className="p-3 font-semibold text-stone-700">{app.serviceName}</td>
                      <td className="p-3 font-mono">R$ {app.price.toFixed(2)}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${app.paid ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                          {app.paid ? 'Confirmado Pago' : 'Pagar no Salão'}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        {app.status === 'pending' && (
                          <button
                            onClick={() => onUpdateAppStatus(app.id, 'confirmed')}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white p-1 rounded transition cursor-pointer"
                            title="Confirmar Presença"
                          >
                            <CheckCircle2 size={13} className="inline" />
                          </button>
                        )}
                        {app.status !== 'cancelled' && (
                          <button
                            onClick={() => onUpdateAppStatus(app.id, 'cancelled')}
                            className="bg-rose-500 hover:bg-rose-600 text-white p-1 rounded transition cursor-pointer"
                            title="Cancelar Agendamento"
                          >
                            <XCircle size={13} className="inline" />
                          </button>
                        )}
                        {app.status === 'cancelled' && (
                          <span className="text-[10px] text-rose-400 uppercase font-bold">cancelado</span>
                        )}
                        {app.status === 'confirmed' && (
                          <span className="text-[10px] text-emerald-500 uppercase font-bold">Atendido ok</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 3. Financial View */}
      {activeTab === 'financial' && (
        <div className="grid md:grid-cols-12 gap-8 items-start animate-[fadeIn_0.15s_ease-out]">
          
          {/* Left Block - Finance stats and register */}
          <div className="md:col-span-4 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-stone-200/60 shadow-sm space-y-4">
              <h3 className="font-serif text-sm font-semibold text-stone-800">Lançar Caixa Manual</h3>
              
              {finSuccess && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-1">
                  <CheckCircle2 size={14} /> {finSuccess}
                </div>
              )}

              <form onSubmit={handleAddFinancial} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Descrição</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Aluguel do ponto comercial"
                    value={finDesc}
                    onChange={(e) => setFinDesc(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded-lg focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Valor (R$)</label>
                    <input
                      type="number"
                      required
                      placeholder="80.00"
                      value={finAmount}
                      onChange={(e) => setFinAmount(e.target.value)}
                      className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded-lg focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Tipo de Lançamento</label>
                    <select
                      value={finType}
                      onChange={(e) => setFinType(e.target.value as any)}
                      className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded-lg focus:outline-none focus:border-amber-400 font-medium"
                    >
                      <option value="income">Entrada (Receita)</option>
                      <option value="expense">Saída (Despesa)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Categoria de Custo</label>
                  <select
                    value={finCat}
                    onChange={(e) => setFinCat(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded-lg focus:outline-none focus:border-amber-400"
                  >
                    <option value="Produtos">Insumos/Produtos Importados</option>
                    <option value="Energia">Energia / Celular / Internet</option>
                    <option value="Aluguel">Aluguel do Studio</option>
                    <option value="Marketing">Marketing / Divulgação</option>
                    <option value="Serviços">Outras Receitas Estética</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-stone-900 border border-stone-900 hover:bg-stone-800 text-amber-100 font-bold uppercase rounded-lg text-xs"
                >
                  Registrar Fluxo Caixa
                </button>
              </form>
            </div>
          </div>

          {/* Right Block - Historical Ledger */}
          <div className="md:col-span-8 bg-white p-6 rounded-2xl border border-stone-200/50 shadow-sm space-y-4">
            <h3 className="font-serif text-sm font-semibold text-stone-800 uppercase tracking-wider">Histórico de Caixa & Despesas</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-stone-600">
                <thead className="bg-stone-50 border-b border-stone-100 font-bold text-[10px] uppercase tracking-wider text-stone-400">
                  <tr>
                    <th className="p-2">Data</th>
                    <th className="p-2">Descrição</th>
                    <th className="p-2">Categoria</th>
                    <th className="p-2 text-right">Lançamento</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-50">
                  {/* Append automatic reservation incomes to table visually */}
                  {appointments.filter(a => a.status === 'confirmed').map(app => (
                    <tr key={`app_fin_${app.id}`} className="hover:bg-emerald-50/15">
                      <td className="p-2 font-mono text-[9px] text-stone-400">{app.date}</td>
                      <td className="p-2">
                        <span className="font-semibold">{app.userName} - Sessão {app.serviceName}</span>
                      </td>
                      <td className="p-2 text-stone-400 font-medium">Serviços Estéticos</td>
                      <td className="p-2 text-emerald-600 font-mono font-semibold text-right">+ R$ {app.price.toFixed(2)}</td>
                    </tr>
                  ))}

                  {financials.map((fin) => (
                    <tr key={fin.id} className={fin.type === 'income' ? 'hover:bg-emerald-50/15' : 'hover:bg-rose-50/15'}>
                      <td className="p-2 font-mono text-[9px] text-stone-400">{fin.date}</td>
                      <td className="p-2">
                        <span className="font-semibold">{fin.description}</span>
                      </td>
                      <td className="p-2 text-stone-400 font-medium">{fin.category}</td>
                      <td className={`p-2 font-mono font-semibold text-right ${fin.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {fin.type === 'income' ? '+' : '-'} R$ {fin.amount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* 4. Menu Services View */}
      {activeTab === 'services' && (
        <div className="grid md:grid-cols-12 gap-8 items-start animate-[fadeIn_0.15s_ease-out]">
          
          {/* Creator Form */}
          <div className="md:col-span-4 bg-white p-5 rounded-2xl border border-stone-200/50 shadow-sm space-y-4">
            <h3 className="font-serif text-sm font-semibold text-stone-800">Novo Serviço / Cutilagem</h3>
            
            {srvSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-1">
                <CheckCircle2 size={14} /> {srvSuccess}
              </div>
            )}

            <form onSubmit={handleAddService} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Nome do Serviço</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Alongamento Acrigel"
                  value={srvName}
                  onChange={(e) => setSrvName(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded-lg focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Preço (R$)</label>
                  <input
                    type="number"
                    required
                    placeholder="120.00"
                    value={srvPrice}
                    onChange={(e) => setSrvPrice(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded-lg focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Tempo (minutos)</label>
                  <input
                    type="number"
                    value={srvDuration}
                    onChange={(e) => setSrvDuration(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded-lg focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Categoria</label>
                  <select
                    value={srvCat}
                    onChange={(e) => setSrvCat(e.target.value as any)}
                    className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded-lg focus:outline-none focus:border-amber-400"
                  >
                    <option value="manicure">Manicure</option>
                    <option value="pedicure">Pedicure</option>
                    <option value="alongamento">Alongamento</option>
                    <option value="blindagem">Blindagem</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Foto URL (Opcional)</label>
                  <input
                    type="url"
                    placeholder="https://images..."
                    value={srvImg}
                    onChange={(e) => setSrvImg(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded-lg focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Descrição</label>
                <textarea
                  placeholder="Explanação sumária do procedimento delicado..."
                  value={srvDesc}
                  onChange={(e) => setSrvDesc(e.target.value)}
                  rows={2}
                  className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded-lg focus:outline-none focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-stone-900 border border-stone-900 hover:bg-stone-800 text-amber-100 font-bold uppercase rounded-lg text-xs"
              >
                Adicionar ao Catálogo
              </button>
            </form>
          </div>

          {/* List existing */}
          <div className="md:col-span-8 bg-white p-6 rounded-2xl border border-stone-200/50 shadow-sm space-y-4">
            <h3 className="font-serif text-sm font-semibold text-stone-800 uppercase tracking-widest">Procedimentos Cadastrados</h3>
            
            <div className="grid sm:grid-cols-2 gap-4">
              {services.map((srv) => (
                <div key={srv.id} className="p-3 bg-stone-50 rounded-xl border border-stone-200/40 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg overflow-hidden shrink-0 border border-stone-200">
                    <img src={srv.imageUrl} alt={srv.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h5 className="font-semibold text-stone-800 text-xs">{srv.name}</h5>
                    <p className="text-[10px] text-stone-400">R$ {srv.price.toFixed(2)} • {srv.duration}min</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
        </div>
      )}

      {/* 5. Coupons View */}
      {activeTab === 'coupons' && (
        <div className="grid md:grid-cols-12 gap-8 items-start animate-[fadeIn_0.15s_ease-out]">
          
          {/* Coupon Creator */}
          <div className="md:col-span-4 bg-white p-5 rounded-2xl border border-stone-200/50 shadow-sm space-y-4">
            <h3 className="font-serif text-sm font-semibold text-stone-800">Criar Código de Desconto</h3>
            
            {cpSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-1">
                <CheckCircle2 size={14} /> {cpSuccess}
              </div>
            )}

            <form onSubmit={handleAddCoupon} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">CÓDIGO DO CUPOM</label>
                <input
                  type="text"
                  required
                  placeholder="EX: LARISSAOFF"
                  value={cpCode}
                  onChange={(e) => setCpCode(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded-lg focus:outline-none focus:border-amber-400 text-stone-800 font-extrabold uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Tipo de Abatimento</label>
                  <select
                    value={cpType}
                    onChange={(e) => setCpType(e.target.value as any)}
                    className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded-lg focus:outline-none focus:border-amber-400 font-medium"
                  >
                    <option value="percent">Porcentagem (%)</option>
                    <option value="fixed">Fixo (R$)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Valor do Desconto</label>
                  <input
                    type="number"
                    required
                    placeholder="10"
                    value={cpVal}
                    onChange={(e) => setCpVal(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded-lg focus:outline-none focus:border-amber-400 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Procedimento Mínimo (Opcional)</label>
                <input
                  type="number"
                  placeholder="Ex: 50.00"
                  value={cpMin}
                  onChange={(e) => setCpMin(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded-lg focus:outline-none focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-stone-900 border border-stone-900 hover:bg-stone-800 text-amber-100 font-bold uppercase rounded-lg text-xs"
              >
                Gerar e Ativar Cupom
              </button>
            </form>
          </div>

          {/* List existing coupons */}
          <div className="md:col-span-8 bg-white p-6 rounded-2xl border border-stone-200/50 shadow-sm space-y-4">
            <h3 className="font-serif text-sm font-semibold text-stone-800 uppercase tracking-widest">Cupons da Esmalteria</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-stone-600">
                <thead className="bg-stone-50 text-[10px] uppercase font-bold text-stone-500 tracking-wider">
                  <tr>
                    <th className="p-3">Código</th>
                    <th className="p-3">Regra de Redução</th>
                    <th className="p-3">Pedido Mínimo</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {coupons.map((cp) => (
                    <tr key={cp.code} className="hover:bg-stone-50/50">
                      <td className="p-3 font-extrabold text-stone-900 tracking-wide">{cp.code}</td>
                      <td className="p-3">
                        {cp.discountType === 'percent' ? `${cp.value}% de redução` : `R$ ${cp.value.toFixed(2)} de desconto`}
                      </td>
                      <td className="p-3">{cp.minPurchase ? `R$ ${cp.minPurchase.toFixed(2)}` : 'Qualquer valor'}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${cp.active ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-500'}`}>
                          {cp.active ? 'Ativo' : 'Pausado'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* 6. Clients/Loyalty View */}
      {activeTab === 'clients' && (
        <div className="space-y-6 animate-[fadeIn_0.15s_ease-out]">
          {activeChatClientId ? (
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-3 border-stone-100">
                <button
                  onClick={() => {
                    setActiveChatClientId(null);
                    setActiveChatClientName('');
                  }}
                  className="flex items-center gap-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs px-3.5 py-1.5 rounded-xl font-bold uppercase transition cursor-pointer"
                >
                  <ArrowLeft size={13} /> Voltar para lista de clientes
                </button>
                <div className="text-right text-xs text-stone-500">
                  Canal Seguro de Conversação VIP: <strong className="text-stone-800">{activeChatClientName}</strong>
                </div>
              </div>
              
              <InternalChat 
                currentUserId="admin" 
                currentUserRole="admin" 
                recipientId={activeChatClientId} 
                recipientName={activeChatClientName} 
              />
            </div>
          ) : (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200/50 space-y-4 font-sans">
              <div>
                <h3 className="font-serif text-md font-semibold text-stone-800">Controle de Fidelidade das Clientes</h3>
                <p className="text-[11px] text-stone-400">Gerencie manualmente ou credite pontos adicionais após cada procedimento.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-stone-600">
                  <thead className="bg-stone-50 text-[10px] uppercase font-bold text-stone-500 tracking-wider">
                    <tr>
                      <th className="p-3">Cliente</th>
                      <th className="p-3">E-mail</th>
                      <th className="p-3">Celular</th>
                      <th className="p-3">Nível</th>
                      <th className="p-3">Pontos Acumulados</th>
                      <th className="p-3 text-right">Ações de Gestão</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {clientsList.map((cli) => (
                      <tr key={cli.uid} className="hover:bg-stone-50/50">
                        <td className="p-3 font-semibold text-stone-800">{cli.name}</td>
                        <td className="p-3 font-mono text-[11px] text-stone-400">{cli.email}</td>
                        <td className="p-3">{cli.phone || '(35) 99999-0000'}</td>
                        <td className="p-3">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${cli.isVIP ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-stone-100 text-stone-600'}`}>
                            {cli.isVIP ? 'Diamond VIP' : 'Premium'}
                          </span>
                        </td>
                        <td className="p-3 font-bold font-mono text-stone-900">{cli.points} pts</td>
                        <td className="p-3 text-right flex items-center justify-end gap-2">
                          <button
                            onClick={() => onUpdateClientPoints(cli.uid, cli.points + 1)}
                            className="p-1 px-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded text-[10px] font-bold cursor-pointer"
                          >
                            +1 pt
                          </button>
                          <button
                            onClick={() => onUpdateClientPoints(cli.uid, Math.max(0, cli.points - 1))}
                            className="p-1 px-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded text-[10px] font-bold cursor-pointer"
                          >
                            -1 pt
                          </button>
                          <button
                            onClick={() => {
                              setActiveChatClientId(cli.uid);
                              setActiveChatClientName(cli.name);
                            }}
                            className="p-1 px-2.5 bg-stone-900 hover:bg-stone-800 text-amber-100 rounded text-[10px] font-bold cursor-pointer inline-flex items-center gap-1"
                          >
                            <MessageSquare size={10} />
                            Chat
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
