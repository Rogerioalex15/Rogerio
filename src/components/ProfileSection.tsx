import React from 'react';
import { User, Gift, Award, Calendar, Bell, Scissors, Compass, Shield, ArrowUpRight } from 'lucide-react';
import { Appointment, AppNotification } from '../types';
import InternalChat from './InternalChat';

interface ProfileSectionProps {
  currentUser: any;
  appointments: Appointment[];
  notifications: AppNotification[];
  onCancelAppointment: (id: string) => void;
  onMarkNotificationAsRead: (id: string) => void;
  onToggleLogin: () => void;
}

export default function ProfileSection({
  currentUser,
  appointments,
  notifications,
  onCancelAppointment,
  onMarkNotificationAsRead,
  onToggleLogin
}: ProfileSectionProps) {

  if (!currentUser) {
    return (
      <div className="py-16 px-4 max-w-md mx-auto text-center" id="profile-logged-out">
        <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-100">
          <User className="text-rose-400" size={32} />
        </div>
        <h3 className="font-serif text-2xl font-bold text-stone-900 mb-2">Sua Área Vip Premium</h3>
        <p className="text-xs text-stone-500 mb-6 leading-relaxed">
          Faça login para acompanhar seus pontos de fidelidade digitais, gerenciar seus agendamentos, registrar avaliações e receber promoções do Studio Larissa.
        </p>
        <button
          onClick={onToggleLogin}
          className="w-full py-3 bg-stone-900 border border-stone-900 hover:bg-stone-800 text-amber-100 font-extrabold rounded-full text-xs uppercase tracking-widest cursor-pointer shadow-md"
        >
          Entrar com Conta Simulada
        </button>
      </div>
    );
  }

  // Filter appointments for this user
  const userAppointments = appointments.filter(a => a.userId === currentUser.uid);
  const activeNotifications = notifications;

  // Loyalty computations
  const totalPoints = currentUser.points || 0;
  const stampsCount = totalPoints % 10;

  return (
    <div className="py-12 px-4 md:px-8 max-w-7xl mx-auto" id="profile-logged-in">
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Profile Card and Loyalty Card */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Main User Card */}
          <div className="bg-white p-6 rounded-3xl border border-rose-100/50 shadow-md text-center relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-amber-200 via-rose-300 to-amber-200"></div>
            
            <div className="w-20 h-20 rounded-full border-4 border-amber-100 mx-auto overflow-hidden shadow-sm mt-4">
              <img
                src={currentUser.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200'}
                alt={currentUser.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <h3 className="font-serif text-lg font-bold text-stone-900 mt-3">{currentUser.name}</h3>
            <p className="text-xs text-stone-400">{currentUser.email}</p>

            <span className="inline-flex mt-4 items-center gap-1 bg-amber-400/25 border border-amber-400 text-amber-950 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
              <Award size={12} className="fill-amber-500 text-amber-600" />
              {currentUser.isVIP ? 'Membro VIP Diamond' : 'Membro Premium'}
            </span>

            <div className="border-t border-stone-100 mt-6 pt-4 grid grid-cols-2 text-center text-xs">
              <div className="border-r border-stone-100">
                <span className="block text-xl font-bold text-stone-900 font-mono">{userAppointments.length}</span>
                <span className="text-[10px] text-stone-400 uppercase font-semibold">Sessões</span>
              </div>
              <div>
                <span className="block text-xl font-bold text-stone-900 font-mono">{totalPoints}</span>
                <span className="text-[10px] text-stone-400 uppercase font-semibold">Pontos totais</span>
              </div>
            </div>

            <button
              onClick={onToggleLogin}
              className="mt-6 text-stone-400 hover:text-stone-700 text-xs tracking-wider uppercase font-semibold cursor-pointer"
            >
              Sair da minha conta
            </button>
          </div>

          {/* Digital Loyalty Stamp Card */}
          <div className="bg-gradient-to-br from-stone-950 to-stone-900 text-amber-100 p-6 rounded-3xl border border-stone-800 shadow-xl relative overflow-hidden">
            <div className="absolute -right-12 -top-12 w-28 h-28 bg-amber-400/5 rounded-full blur-2xl"></div>
            
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="font-serif text-md font-semibold text-white flex items-center gap-1.5">
                  <Gift size={16} className="text-amber-400" />
                  Cartão Fidelidade Digital
                </h4>
                <p className="text-[9px] text-stone-400 mt-0.5 leading-relaxed">
                  Ganhe 1 carimbo a cada visita! Junte 10 carimbos e ganhe R$ 30,00 de desconto automático.
                </p>
              </div>
            </div>

            {/* Stamps Grid */}
            <div className="grid grid-cols-5 gap-3.5 my-6">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((index) => {
                const isStamped = index < stampsCount;
                return (
                  <div
                    key={index}
                    className={`h-11 rounded-full border flex items-center justify-center shadow-inner relative transition-transform hover:scale-105 ${
                      isStamped
                        ? 'bg-gradient-to-br from-amber-400 to-amber-500 border-amber-300 text-stone-950 font-extrabold scale-102'
                        : 'bg-stone-900/60 border-stone-800 text-stone-600'
                    }`}
                  >
                    {isStamped ? (
                      <Scissors size={14} className="animate-[pulse_1.5s_infinite]" />
                    ) : (
                      <span className="text-xs font-mono">{index + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="bg-stone-900 border border-stone-800 px-4 py-3 rounded-2xl flex justify-between items-center text-xs">
              <div>
                <span className="text-stone-400 text-[10px] block">Próxima Recompensa:</span>
                <span className="font-semibold text-white">{10 - stampsCount} visitas restantes</span>
              </div>
              <span className="text-amber-400 font-bold font-mono text-xs">{stampsCount}/10</span>
            </div>
          </div>
        </div>

        {/* Right Column: Active appointments, notifications, etc. */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Appointments list */}
          <div className="bg-white p-6 rounded-3xl border border-rose-100/50 shadow-md">
            <h3 className="font-serif text-lg font-bold text-stone-900 mb-4 border-b border-rose-50 pb-2 flex items-center gap-2">
              <Calendar size={18} className="text-amber-500" />
              Sua Agenda de Sessões
            </h3>

            {userAppointments.length === 0 ? (
              <div className="text-center py-10 text-stone-400 text-xs">
                Nenhuma sessão agendada até o momento. Experimente reservar no menu principal!
              </div>
            ) : (
              <div className="space-y-4">
                {userAppointments.map((app) => (
                  <div key={app.id} className="p-4 rounded-2xl bg-stone-50 border border-stone-200/50 hover:border-stone-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-stone-800 text-sm">{app.serviceName}</h4>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          app.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50' :
                          app.status === 'cancelled' ? 'bg-rose-50 text-rose-700 border border-rose-200/55' :
                          'bg-amber-50 text-amber-700 border border-amber-200/50'
                        }`}>
                          {app.status === 'confirmed' ? 'Confirmado' :
                           app.status === 'cancelled' ? 'Cancelado' :
                           'Pendente'}
                        </span>
                        {app.paid && (
                          <span className="text-[9px] bg-sky-50 text-sky-700 border border-sky-200 font-bold px-2 py-0.5 rounded-full uppercase">
                            Pago
                          </span>
                        )}
                      </div>
                      
                      <div className="text-[11px] text-stone-400">
                        Data: <strong className="text-stone-700">{app.date.split('-').reverse().join('/')}</strong> às <strong className="text-stone-700">{app.time}</strong>
                      </div>
                      
                      <p className="text-[10px] text-stone-400 italic">
                        Cliente: {app.userName} • Telefone: {app.userPhone}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {app.status !== 'cancelled' && (
                        <button
                          onClick={() => onCancelAppointment(app.id)}
                          className="px-3.5 py-1.5 border border-stone-200 hover:border-rose-400 hover:text-rose-600 rounded-full text-stone-500 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          Cancelar Sessão
                        </button>
                      )}
                      
                      {app.status === 'cancelled' && (
                        <span className="text-[10px] text-stone-300 uppercase font-bold">
                          Expirado / Cancelado
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notifications logs */}
          <div className="bg-white p-6 rounded-3xl border border-rose-100/50 shadow-md">
            <h3 className="font-serif text-lg font-bold text-stone-900 mb-4 border-b border-rose-50 pb-2 flex items-center gap-2">
              <Bell size={18} className="text-amber-500" />
              Notificações / Mensagens
            </h3>

            {activeNotifications.length === 0 ? (
              <div className="text-center py-10 text-stone-400 text-xs">
                Nenhum aviso no momento. Agende sessões ou confira promoções!
              </div>
            ) : (
              <div className="space-y-3">
                {activeNotifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => onMarkNotificationAsRead(notif.id)}
                    className={`p-3.5 rounded-xl border transition-all text-xs flex items-start gap-3 cursor-pointer ${
                      notif.read
                        ? 'bg-stone-50/50 border-stone-200/50 text-stone-500'
                        : 'bg-rose-50/20 border-rose-100/60 font-semibold text-stone-800 shadow-sm'
                    }`}
                  >
                    <div className="h-2 w-2 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                    <div className="flex-grow space-y-0.5">
                      <div className="flex justify-between items-center gap-4">
                        <span className="font-medium text-stone-800">{notif.title}</span>
                        <span className="text-[9px] text-stone-400">{new Date(notif.date).toLocaleDateString('pt-BR')}</span>
                      </div>
                      <p className="text-stone-500 text-[11px] leading-relaxed mt-0.5">
                        {notif.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Internal Real-time Chat Section */}
          <div className="bg-white p-6 rounded-3xl border border-rose-100/50 shadow-md">
            <h3 className="font-serif text-lg font-bold text-stone-900 mb-4 border-b border-rose-50 pb-2 flex items-center gap-2">
              <Compass size={18} className="text-amber-500" />
              Suporte VIP & Chat Integrado (Tempo Real)
            </h3>
            <p className="text-[11px] text-stone-500 mb-4">
              Dúvidas sobre decorações, alterações de horário ou envio de referências? Fale conosco instantaneamente.
            </p>
            <InternalChat currentUserId={currentUser.uid} currentUserRole="client" />
          </div>

        </div>

      </div>
    </div>
  );
}
