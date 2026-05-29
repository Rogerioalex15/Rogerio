import React, { useState } from 'react';
import { Menu, X, Sparkles, Bell, User, LayoutDashboard, Heart, Sun, Moon } from 'lucide-react';
import { AppView, AppNotification } from '../types';

interface HeaderProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
  currentUser: any;
  notifications: AppNotification[];
  isDark: boolean;
  onToggleDarkMode: () => void;
  onToggleLogin: () => void;
}

export default function Header({
  currentView,
  onChangeView,
  currentUser,
  notifications,
  isDark,
  onToggleDarkMode,
  onToggleLogin
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);

  const unreadNotifsCount = notifications.filter(n => !n.read).length;

  const navigateTo = (view: AppView) => {
    onChangeView(view);
    setMobileOpen(false);
  };

  const navLinks: { id: AppView; label: string; icon?: any }[] = [
    { id: 'home', label: 'Início' },
    { id: 'services', label: 'Serviços' },
    { id: 'gallery', label: 'Portfólio' },
    { id: 'ai-suggester', label: 'Sugestão I.A.', icon: Sparkles },
    { id: 'reviews', label: 'Avaliações' },
    { id: 'profile', label: 'Fidelidade' },
    { id: 'admin', label: 'Administração', icon: LayoutDashboard }
  ];

  return (
    <header className="sticky top-0 bg-white/95 text-stone-900 border-b border-rose-100/50 backdrop-blur-md z-40">
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between h-18">
        
        {/* Brand Logo */}
        <div 
          onClick={() => navigateTo('home')}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="h-10 w-10 rounded-full bg-stone-950 flex items-center justify-center text-amber-200 border-2 border-amber-300 font-serif font-extrabold text-sm shadow-md group-hover:scale-105 transition-all">
            SL
          </div>
          <div className="leading-tight">
            <span className="font-serif text-lg font-bold tracking-widest uppercase text-stone-900 block group-hover:text-rose-600 transition-colors">
              Studio Larissa
            </span>
            <span className="text-[9px] uppercase tracking-wider text-stone-400 font-semibold block">
              Manicure & Nail Designer
            </span>
          </div>
        </div>

        {/* Desktop Nav links */}
        <nav className="hidden lg:flex items-center gap-1 text-xs uppercase font-bold tracking-wider">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = currentView === link.id;
            return (
              <button
                key={link.id}
                onClick={() => navigateTo(link.id)}
                className={`px-4 py-2 rounded-full cursor-pointer transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-amber-400/20 text-stone-900 font-extrabold border border-amber-400/50'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                {Icon && <Icon size={12} className="text-amber-500 fill-amber-500 animate-pulse" />}
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Header Buttons */}
        <div className="flex items-center gap-3">
          
          {/* Dark Mode switch */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 text-stone-500 hover:text-stone-950 hover:bg-stone-50 rounded-full transition cursor-pointer border border-stone-200/50"
            title="Alternar Tema"
          >
            {isDark ? <Sun size={16} className="text-amber-500" /> : <Moon size={16} />}
          </button>

          {/* Notifications dropdown trigger */}
          <div className="relative">
            <button
              onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
              className="p-2 text-stone-500 hover:text-stone-950 hover:bg-stone-50 rounded-full transition relative cursor-pointer border border-stone-200/50"
            >
              <Bell size={16} />
              {unreadNotifsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] rounded-full h-4 w-4 flex items-center justify-center font-bold font-mono">
                  {unreadNotifsCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown sheet */}
            {showNotificationsDropdown && (
              <div className="absolute right-0 mt-3.5 bg-white border border-stone-200 shadow-2xl rounded-2xl w-80 p-4 z-50 text-xs text-stone-600 animate-[fadeIn_0.15s_ease-out]">
                <div className="flex justify-between items-center border-b pb-2 mb-3">
                  <span className="font-bold text-stone-800 uppercase tracking-widest text-[10px]">Notificações</span>
                  <button 
                    onClick={() => setShowNotificationsDropdown(false)}
                    className="text-stone-400 text-[10px]"
                  >
                    Fechar
                  </button>
                </div>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {notifications.slice(0, 3).map((n) => (
                    <div key={n.id} className="p-2 rounded bg-stone-50 border border-stone-200/30">
                      <strong className="text-stone-800 block text-[11px]">{n.title}</strong>
                      <p className="text-[10px] text-stone-400 mt-0.5 leading-relaxed">{n.message}</p>
                    </div>
                  ))}
                  {notifications.length === 0 && (
                    <p className="text-center text-stone-400 py-4">Sem nenhuma notificação.</p>
                  )}
                </div>
                <button
                  onClick={() => {
                    setShowNotificationsDropdown(false);
                    navigateTo('profile');
                  }}
                  className="w-full mt-4 py-2 bg-stone-900 text-amber-100 rounded-lg text-[10px] font-bold uppercase"
                >
                  Ver Tudo
                </button>
              </div>
            )}
          </div>

          {/* VIP / Login handler */}
          <button
            onClick={onToggleLogin}
            className={`hidden sm:flex items-center gap-1.5 px-4.5 py-2 rounded-full cursor-pointer text-xs font-bold uppercase tracking-wider transition ${
              currentUser
                ? 'bg-gradient-to-r from-stone-900 to-amber-950 border border-stone-800 text-amber-100 shadow'
                : 'border border-stone-200 bg-white hover:bg-stone-50 text-stone-700'
            }`}
          >
            <User size={13} />
            {currentUser ? currentUser.name.split(' ')[0] : 'Área VIP'}
          </button>

          {/* Mobile hamburger menu */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 text-stone-600 hover:text-stone-950 rounded bg-stone-50 border cursor-pointer border-stone-200/50"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

        </div>

      </div>

      {/* Mobile nav drawer */}
      {mobileOpen && (
        <nav className="lg:hidden bg-white border-t border-rose-50 p-4 space-y-1.5 flex flex-col text-xs font-bold uppercase tracking-widest">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = currentView === link.id;
            return (
              <button
                key={link.id}
                onClick={() => navigateTo(link.id)}
                className={`w-full text-left py-3 px-4 rounded-xl cursor-pointer ${
                  isActive ? 'bg-amber-100/40 text-stone-950 border-l-4 border-amber-400' : 'text-stone-600 hover:bg-stone-50'
                }`}
              >
                <span className="flex items-center gap-2">
                  {Icon && <Icon size={14} className="text-amber-500 fill-amber-500" />}
                  {link.label}
                </span>
              </button>
            );
          })}
          
          <button
            onClick={() => {
              setMobileOpen(false);
              onToggleLogin();
            }}
            className="w-full text-left py-3 px-4 rounded-xl bg-stone-950 text-amber-200 flex items-center gap-2 mt-4 cursor-pointer"
          >
            <User size={14} />
            {currentUser ? `Minha Conta (${currentUser.name})` : 'Acessar Área VIP'}
          </button>
        </nav>
      )}

    </header>
  );
}
