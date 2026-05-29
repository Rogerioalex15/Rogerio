import React, { useState } from 'react';
import { CreditCard, QrCode, Clipboard, Check, ShieldCheck, HelpCircle, Loader2, Calendar, AlertCircle } from 'lucide-react';
import { Service } from '../types';

interface PaymentModalProps {
  bookingDetails: {
    service: Service;
    date: string;
    time: string;
    couponCode: string;
    discountAmount: number;
    finalPrice: number;
    fullName: string;
    phone: string;
    notes: string;
    useLoyaltyPoints: boolean;
  };
  onClose: () => void;
  onPaymentSuccess: (paymentMethod: 'pix' | 'card') => void;
}

export default function PaymentModal({ bookingDetails, onClose, onPaymentSuccess }: PaymentModalProps) {
  const [activeTab, setActiveTab] = useState<'pix' | 'card'>('pix');
  const [copied, setCopied] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  
  // Card Inputs
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [installments, setInstallments] = useState('1');

  // Interactive Pix simulation
  const pixKey = '3592176794'; 
  const pixCode = `00020101021226580014br.gov.bcb.pix0114+5535921767945204000053039865405${bookingDetails.finalPrice.toFixed(2)}5802BR5915Studio Larissa6008Itajuba62070503***6304CA7F`;

  const copyPixCode = () => {
    navigator.clipboard.writeText(pixCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
    setCardNumber(formatted.substring(0, 19));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    let formatted = value;
    if (value.length > 2) {
      formatted = `${value.slice(0, 2)}/${value.slice(2, 4)}`;
    }
    setExpiry(formatted.substring(0, 5));
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    setCvv(value.substring(0, 4));
  };

  const processPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);

    if (activeTab === 'card') {
      const steps = [
        'Criptografando dados do cartão com SSL de 256 bits...',
        'Consultando gateway de pagamento Mercado Pago...',
        'Autorizando compra com o banco emissor...',
        'Processamento aprovado!'
      ];
      
      let stepIdx = 0;
      setProcessingStep(steps[stepIdx]);
      
      const interval = setInterval(() => {
        stepIdx++;
        if (stepIdx < steps.length) {
          setProcessingStep(steps[stepIdx]);
        } else {
          clearInterval(interval);
          setProcessing(false);
          onPaymentSuccess('card');
        }
      }, 1200);
    } else {
      // Pix Instant Success Simulation
      const steps = [
        'Aguardando comprovação do Pix com o Banco Central...',
        'Comprovante recebido!',
        'Reserva finalizada com sucesso!'
      ];
      
      let stepIdx = 0;
      setProcessingStep(steps[stepIdx]);
      
      const interval = setInterval(() => {
        stepIdx++;
        if (stepIdx < steps.length) {
          setProcessingStep(steps[stepIdx]);
        } else {
          clearInterval(interval);
          setProcessing(false);
          onPaymentSuccess('pix');
        }
      }, 1000);
    }
  };

  return (
    <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl border border-rose-100 animate-[fadeIn_0.2g_ease-out]">
        
        {/* Header */}
        <div className="bg-stone-950 p-6 text-amber-100 text-center relative border-b border-stone-800">
          <h3 className="font-serif text-xl font-bold">Checkout Seguro Studio Larissa</h3>
          <p className="text-stone-400 text-xs mt-1">
            Serviço: {bookingDetails.service.name} • Valor: <strong className="text-amber-100">R$ {bookingDetails.finalPrice.toFixed(2).replace('.', ',')}</strong>
          </p>
        </div>

        {/* Tabs switcher */}
        {!processing && (
          <div className="flex border-b border-stone-100 bg-stone-50">
            <button
              onClick={() => setActiveTab('pix')}
              className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'pix' ? 'border-stone-900 text-stone-950 bg-white' : 'border-transparent text-stone-400 hover:text-stone-600'
              }`}
            >
              <QrCode size={16} />
              Pix Instantâneo
            </button>
            <button
              onClick={() => setActiveTab('card')}
              className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'card' ? 'border-stone-900 text-stone-950 bg-white' : 'border-transparent text-stone-400 hover:text-stone-600'
              }`}
            >
              <CreditCard size={16} />
              Cartão de Crédito
            </button>
          </div>
        )}

        {/* Form area */}
        <div className="p-6">
          {processing ? (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <Loader2 className="animate-spin text-amber-500 mb-4" size={40} />
              <h4 className="font-serif text-md text-stone-900 font-semibold mb-2">Processando seu pagamento de luxo...</h4>
              <p className="text-xs text-stone-400 max-w-xs">{processingStep}</p>
            </div>
          ) : (
            <form onSubmit={processPayment}>
              {activeTab === 'pix' ? (
                <div className="space-y-6">
                  {/* Pix QR Code Mock */}
                  <div className="flex flex-col items-center text-center bg-stone-50 p-4 rounded-2xl border border-stone-200/55">
                    {/* QR Code SVG simulator */}
                    <div className="w-40 h-40 bg-white border border-stone-300 rounded-xl p-2.5 flex items-center justify-center relative shadow-sm">
                      <svg className="w-full h-full text-stone-900" viewBox="0 0 100 100" fill="currentColor">
                        <path d="M5,5 h30 v30 h-30 z M10,10 h20 v20 h-20 z M55,5 h30 v30 h-30 z M60,10 h20 v20 h-20 z M5,55 h30 v30 h-30 z M10,60 h20 v20 h-20 z" />
                        <path d="M15,15 h10 v10 h-10 z M65,15 h10 v10 h-10 z M15,65 h10 v10 h-10 z" />
                        <path d="M42,10 h5 v50 h-5 z M10,42 h50 v5 h-50 z M25,48 h12 v4 h-12 z M70,55 h15 v4 h-15 z M52,70 h8 v15 h-8 z M75,70 h5 v15 h-5 z" />
                        <circle cx="50" cy="50" r="8" className="fill-stone-950 text-stone-950" />
                        <text x="50" y="52.5" fontSize="6.5" fontWeight="bold" textAnchor="middle" fill="#fbbf24">PIX</text>
                      </svg>
                    </div>
                    <span className="text-[10px] text-stone-400 mt-3">Leia o QR Code pelo aplicativo do seu banco</span>
                  </div>

                  {/* Pix copy and paste code */}
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-stone-500 mb-1.5">Código Pix Copia e Cola</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        readOnly
                        value={pixCode}
                        className="bg-stone-50 text-[10px] text-stone-400 py-3 px-3 rounded-xl border border-stone-200 truncate flex-grow focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={copyPixCode}
                        className="px-4 py-3 bg-stone-100 hover:bg-stone-200 rounded-xl text-stone-700 transition"
                      >
                        {copied ? <Check className="text-emerald-500" size={16} /> : <Clipboard size={16} />}
                      </button>
                    </div>
                    {copied && <p className="text-[10px] text-emerald-600 font-bold mt-1.5">✓ Código PIX copiado com sucesso!</p>}
                  </div>

                  <div className="space-y-2.5">
                    <button
                      type="submit"
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-full text-xs uppercase tracking-widest cursor-pointer shadow-lg transition"
                    >
                      Confirmar Pagamento Simulado (Pix)
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full py-2 bg-transparent text-stone-500 font-bold text-xs uppercase tracking-wider hover:text-stone-800 text-center"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Credit Card layout */}
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-stone-500 mb-1">Nome Completo do Titular</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Amanda O Silva"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl p-3 focus:outline-none focus:border-rose-400 text-stone-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-stone-500 mb-1">Número do Cartão</label>
                    <input
                      type="text"
                      required
                      placeholder="0000 0000 0000 0000"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl p-3 focus:outline-none focus:border-rose-400 text-stone-800"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-stone-500 mb-1">Data de Expiração</label>
                      <input
                        type="text"
                        required
                        placeholder="MM/AA"
                        value={expiry}
                        onChange={handleExpiryChange}
                        className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl p-3 focus:outline-none focus:border-rose-400 text-stone-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-stone-500 mb-1">CVV</label>
                      <input
                        type="text"
                        required
                        placeholder="123"
                        value={cvv}
                        onChange={handleCvvChange}
                        className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl p-3 focus:outline-none focus:border-rose-400 text-stone-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-stone-500 mb-1">Parcelamento</label>
                    <select
                      value={installments}
                      onChange={(e) => setInstallments(e.target.value)}
                      className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl p-3 focus:outline-none focus:border-rose-400 text-stone-800 font-medium"
                    >
                      <option value="1">1x de R$ {bookingDetails.finalPrice.toFixed(2)} (Sem Juros)</option>
                      <option value="2">2x de R$ {(bookingDetails.finalPrice / 2).toFixed(2)} (Sem Juros)</option>
                      <option value="3">3x de R$ {(bookingDetails.finalPrice / 3).toFixed(2)} (Sem Juros)</option>
                    </select>
                  </div>

                  <div className="space-y-2.5 pt-4">
                    <button
                      type="submit"
                      className="w-full py-3 bg-stone-900 border border-stone-900 hover:bg-stone-800 text-amber-100 font-extrabold rounded-full text-xs uppercase tracking-widest cursor-pointer shadow-lg transition"
                    >
                      Autorizar Pagamento de Luxo
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full py-2 bg-transparent text-stone-500 font-bold text-xs uppercase tracking-wider hover:text-stone-800 text-center cursor-pointer"
                    >
                      Voltar e escolher outro método
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}

          {/* Secure SSL indicator */}
          <div className="mt-6 pt-4 border-t border-stone-50 flex items-center justify-center gap-1 text-[10px] text-stone-400">
            <ShieldCheck size={14} className="text-emerald-500" />
            <span>Conexão criptografada por SSL. Certificado Stripe PCI-DSS nível 1.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
