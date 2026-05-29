import React from 'react';
import { MessageCircle } from 'lucide-react';

export default function WhatsAppButton() {
  const phoneNumber = '553592176794'; 
  const message = encodeURIComponent('Olá Studio Larissa! Gostaria de agendar ou tirar dúvidas sobre os serviços de nail design.');
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <a
      id="whatsapp-floating-btn"
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex items-center justify-center bg-emerald-600 hover:bg-emerald-500 text-white p-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 group cursor-pointer border-2 border-amber-100"
      title="Fale Conosco no WhatsApp"
    >
      <span className="absolute right-14 bg-stone-900/90 text-amber-100 text-xs py-1 px-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-stone-800">
        Fale Conosco
      </span>
      <MessageCircle size={26} className="text-white animate-pulse" />
    </a>
  );
}
