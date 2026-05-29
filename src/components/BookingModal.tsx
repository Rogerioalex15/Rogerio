import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Sparkles, Tag, Gift, AlertCircle, X, ShieldCheck } from 'lucide-react';
import { Service, Coupon, Appointment } from '../types';
import { AVAILABLE_HOURS } from '../data';
import { validateBookingSlot } from '../lib/bookingValidator';

interface BookingModalProps {
  services: Service[];
  initialSelectedService: Service | null;
  coupons: Coupon[];
  currentUser: any;
  appointments: Appointment[];
  onClose: () => void;
  onProceedToPayment: (bookingDetails: {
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
  }) => void;
}

export default function BookingModal({
  services,
  initialSelectedService,
  coupons,
  currentUser,
  appointments,
  onClose,
  onProceedToPayment
}: BookingModalProps) {
  const [selectedServiceId, setSelectedServiceId] = useState(initialSelectedService?.id || services[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  
  // Guest details (fallback if no currentUser)
  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [notes, setNotes] = useState('');

  // Coupon & Loyalty
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [useLoyaltyPoints, setUseLoyaltyPoints] = useState(false);

  // Generate date options for the next 14 days (skipping Sundays)
  const [dateOptions, setDateOptions] = useState<{ dayStr: string; label: string; date: string }[]>([]);

  useEffect(() => {
    const dates = [];
    const today = new Date();
    
    for (let i = 1; i <= 14; i++) {
      const nextDate = new Date(today);
      nextDate.setDate(today.getDate() + i);
      
      // Sunday is 0
      if (nextDate.getDay() !== 0) {
        const year = nextDate.getFullYear();
        const month = String(nextDate.getMonth() + 1).padStart(2, '0');
        const dayNum = String(nextDate.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${dayNum}`;
        
        const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
        const dayName = weekdays[nextDate.getDay()];
        
        dates.push({
          dayStr: `${dayNum}/${month}`,
          label: `${dayName}`,
          date: dateStr
        });
      }
    }
    setDateOptions(dates);
    if (dates.length > 0) {
      setSelectedDate(dates[0].date);
    }
  }, []);

  const selectedService = services.find(s => s.id === selectedServiceId) || services[0];
  const loyaltyPointsAvailable = currentUser?.points || 0;
  // Let each 10 points grant a R$ 30,00 discount
  const canUseLoyalty = loyaltyPointsAvailable >= 10;
  const loyaltyValue = canUseLoyalty ? 30.00 : 0;

  // Coupon handling
  const handleApplyCoupon = () => {
    setCouponError('');
    if (!couponInput.trim()) return;

    const findCoupon = coupons.find(c => c.code.toUpperCase() === couponInput.toUpperCase() && c.active);
    
    if (!findCoupon) {
      setCouponError('Cupom inválido ou expirado.');
      setAppliedCoupon(null);
      return;
    }

    if (findCoupon.minPurchase && selectedService.price < findCoupon.minPurchase) {
      setCouponError(`Compra mínima para este cupom é R$ ${findCoupon.minPurchase.toFixed(2)}`);
      setAppliedCoupon(null);
      return;
    }

    setAppliedCoupon(findCoupon);
  };

  const loyaltyDiscount = useLoyaltyPoints ? loyaltyValue : 0;
  let couponDiscount = 0;

  if (appliedCoupon) {
    if (appliedCoupon.discountType === 'percent') {
      couponDiscount = Number(((selectedService.price * appliedCoupon.value) / 100).toFixed(2));
    } else {
      couponDiscount = appliedCoupon.value;
    }
  }

  const totalDiscount = couponDiscount + loyaltyDiscount;
  const finalPrice = Math.max(0, selectedService.price - totalDiscount);

  // Check how many people booked this slot to limit to 2 per hour
  const getSlotAvailabilityStatus = (date: string, time: string) => {
    const matched = appointments.filter(a => a.date === date && a.time === time && a.status !== 'cancelled');
    if (matched.length >= 2) return 'blocked'; // 2 people Max
    if (matched.length === 1) return 'limited'; // Last slot!
    return 'free';
  };

  // State to hold and present submission and scheduling block errors
  const [submitError, setSubmitError] = useState('');

  // Auto-calculated conflict validation for the selected date & time
  const conflictCheck = (selectedDate && selectedTime)
    ? validateBookingSlot(selectedDate, selectedTime, currentUser?.uid, appointments)
    : null;

  // Clear submission errors when selection state changes
  useEffect(() => {
    setSubmitError('');
  }, [selectedDate, selectedTime, fullName, phone]);

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!selectedDate || !selectedTime) {
      setSubmitError('Favor selecionar uma data e horário.');
      return;
    }
    if (!fullName || !phone) {
      setSubmitError('Favor preencher o Nome Completo e Celular.');
      return;
    }

    // Run custom schedule conflict detection logic to reject bad, overlapping, or already duplicate requests
    const checkResult = validateBookingSlot(selectedDate, selectedTime, currentUser?.uid, appointments);
    if (checkResult.hasConflict) {
      setSubmitError(checkResult.message);
      return;
    }

    onProceedToPayment({
      service: selectedService,
      date: selectedDate,
      time: selectedTime,
      couponCode: appliedCoupon?.code || '',
      discountAmount: totalDiscount,
      finalPrice,
      fullName,
      phone,
      notes,
      useLoyaltyPoints
    });
  };

  return (
    <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl border border-rose-100 flex flex-col relative animate-[fadeIn_0.2s_ease-out]">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 p-2 rounded-full hover:bg-stone-100 transition-colors cursor-pointer"
        >
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div className="bg-stone-950 p-6 text-amber-100 rounded-t-3xl border-b border-stone-800">
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-400/80 font-bold mb-1">
            <Sparkles size={14} className="fill-amber-400 text-amber-400" />
            Agendamento Rápido e Seguro
          </div>
          <h3 className="font-serif text-2xl font-bold">Studio Larissa • Reserva de Horário</h3>
        </div>

        <form onSubmit={handleBookingSubmit} className="p-6 grid md:grid-cols-2 gap-8 items-start">
          
          {/* Step 1: Details and Selections */}
          <div className="space-y-6">
            <h4 className="font-serif text-stone-900 font-semibold text-sm border-b pb-2">1. Escolha o Serviço & Seus Dados</h4>
            
            {/* Service select */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-stone-500 tracking-wider mb-1.5">Escolher o Serviço</label>
              <select
                value={selectedServiceId}
                onChange={(e) => {
                  setSelectedServiceId(e.target.value);
                  setAppliedCoupon(null); // Reset coupon to revalidate
                }}
                className="w-full text-sm bg-stone-50 border border-stone-200 rounded-xl p-3 focus:outline-none focus:border-rose-300 text-stone-800 font-medium"
              >
                {services.map(s => (
                  <option key={s.id} value={s.id}>{s.name} - R$ {s.price.toFixed(2)}</option>
                ))}
              </select>
            </div>

            {/* Guest inputs */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-500 tracking-wider mb-1.5">Seu Nome Completo</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Como quer ser chamada?"
                  className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl p-3 focus:outline-none focus:border-rose-300 text-stone-800"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-500 tracking-wider mb-1.5">WhatsApp / Celular</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl p-3 focus:outline-none focus:border-rose-300 text-stone-800"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-stone-500 tracking-wider mb-1.5">Instruções ou Pedido Especial (Opcional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Exemplo: Unhas naturais muito curtas, prefiro formato amendoado na cor nude..."
                rows={2}
                className="w-full text-xs bg-stone-50 border border-stone-200 rounded-xl p-3 focus:outline-none focus:border-rose-300 text-stone-800"
              />
            </div>

            {/* Coupons & Loyalty container */}
            <div className="bg-rose-50/25 p-4 rounded-2xl border border-rose-100/60">
              <span className="text-[10px] font-bold text-stone-600 uppercase tracking-widest block mb-2.5">
                Vales & Descontos Premium
              </span>
              
              {/* Coupon input */}
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  placeholder="Código do cupom"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="bg-white border border-stone-200 text-xs rounded-xl px-3 py-2 flex-grow focus:outline-none focus:border-rose-300"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 bg-stone-900 text-amber-100 rounded-xl text-xs uppercase font-semibold cursor-pointer text-stone-100"
                >
                  Aplicar
                </button>
              </div>

              {couponError && <p className="text-rose-500 text-[10px] flex items-center gap-1"><AlertCircle size={10} />{couponError}</p>}
              {appliedCoupon && (
                <p className="text-emerald-600 text-xs flex items-center gap-1 font-semibold">
                  ✓ Cupom '{appliedCoupon.code}' aplicado (-R$ {couponDiscount.toFixed(2)})
                </p>
              )}

              {/* Loyalty program digital checker */}
              <div className="mt-4 pt-3 border-t border-rose-100">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-stone-800 flex items-center gap-1">
                      <Gift className="text-amber-500" size={14} />
                      Programa de Fidelidade Digital
                    </span>
                    <p className="text-[9px] text-stone-400 mt-0.5">
                      Seus pontos disponíveis: <strong className="text-stone-700">{loyaltyPointsAvailable} pts</strong> {canUseLoyalty ? '(Resgate disponível)' : '(Ganhe 1 ponto a cada agendamento)'}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    disabled={!canUseLoyalty}
                    checked={useLoyaltyPoints}
                    onChange={(e) => setUseLoyaltyPoints(e.target.checked)}
                    className="w-4 h-4 text-rose-600 accent-rose-600 cursor-pointer disabled:opacity-40"
                  />
                </div>
                {canUseLoyalty && useLoyaltyPoints && (
                  <p className="text-emerald-600 text-xs mt-1.5 font-bold">
                    ✓ Resgate ativado! Desconto de R$ 30,00 aplicado.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Step 2: Date & Slots Choosing */}
          <div className="space-y-6">
            <h4 className="font-serif text-stone-900 font-semibold text-sm border-b pb-2">2. Selecione a Data & Horário</h4>
            
            {/* Horizontal Date picker */}
            <div>
              <span className="block text-[10px] uppercase font-bold text-stone-500 tracking-wider mb-2.5">
                Escolha o Dia (Próximas 2 Semanas)
              </span>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-stone-200">
                {dateOptions.map((opt) => (
                  <button
                    key={opt.date}
                    type="button"
                    onClick={() => {
                      setSelectedDate(opt.date);
                      setSelectedTime(''); // Reset selected hour to enforce pick matching date
                    }}
                    className={`flex flex-col items-center p-2.5 rounded-xl min-w-14 cursor-pointer border transition-all ${
                      selectedDate === opt.date
                        ? 'bg-amber-400/30 border-amber-500 text-stone-950 font-bold shadow-sm scale-105'
                        : 'bg-stone-50 border-stone-200 text-stone-600 hover:border-stone-400'
                    }`}
                  >
                    <span className="text-[9px] uppercase font-medium text-stone-400">{opt.label}</span>
                    <span className="text-sm font-semibold tracking-tight">{opt.dayStr}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Time slot picker */}
            <div>
              <span className="block text-[10px] uppercase font-bold text-stone-500 tracking-wider mb-2.5">
                Escolha o Horário Disponível
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {AVAILABLE_HOURS.map((hour) => {
                  const validation = validateBookingSlot(selectedDate, hour, currentUser?.uid, appointments);
                  const isBlocked = validation.hasConflict && validation.status === 'blocked';
                  const isUserDuplicate = validation.hasConflict && validation.status === 'user_duplicate';
                  const isLimited = validation.status === 'limited';
                  
                  return (
                    <button
                      key={hour}
                      type="button"
                      disabled={isBlocked || isUserDuplicate}
                      onClick={() => setSelectedTime(hour)}
                      className={`py-2 px-1 text-xs font-semibold rounded-lg border flex flex-col items-center justify-center transition-all cursor-pointer relative ${
                        selectedTime === hour
                          ? 'bg-stone-900 text-amber-100 border-stone-900 shadow-md ring-1 ring-amber-400'
                          : isBlocked
                          ? 'bg-stone-100 text-stone-300 border-stone-200 cursor-not-allowed line-through'
                          : isUserDuplicate
                          ? 'bg-amber-100/50 border-amber-300 text-amber-900 cursor-not-allowed'
                          : 'bg-white border-stone-200 text-stone-700 hover:border-stone-400'
                      }`}
                    >
                      <span>{hour}</span>
                      {isUserDuplicate && (
                        <span className="text-[7px] text-amber-950 bg-amber-200/80 scale-90 px-1 py-0.5 rounded mt-0.5 font-bold uppercase tracking-tighter">
                          Seu Horário
                        </span>
                      )}
                      {isLimited && !isBlocked && !isUserDuplicate && (
                        <span className="text-[7px] text-amber-600 bg-amber-50 border border-amber-100 scale-90 px-1 py-0.5 rounded mt-0.5 uppercase tracking-tighter">
                          1 Vaga
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Real-time Schedule Conflict & Seat Capacity Checks */}
            {selectedDate && selectedTime && conflictCheck && (
              <div className={`p-4 rounded-2xl text-xs border flex items-start gap-3 transition-all animate-[fadeIn_0.15s_ease-out] ${
                conflictCheck.hasConflict
                  ? 'bg-red-50 border-red-200 text-red-950 font-medium'
                  : conflictCheck.status === 'limited'
                  ? 'bg-amber-50 border-amber-205 text-stone-900 font-medium'
                  : 'bg-emerald-50/70 border-emerald-100 text-emerald-950'
              }`}>
                <AlertCircle className={`shrink-0 w-4 h-4 mt-0.5 ${
                  conflictCheck.hasConflict
                    ? 'text-red-500 font-bold'
                    : conflictCheck.status === 'limited'
                    ? 'text-amber-500'
                    : 'text-emerald-600'
                }`} />
                <div className="space-y-1">
                  <span className="font-semibold block uppercase tracking-wider text-[9px] text-stone-400">
                    {conflictCheck.hasConflict
                      ? 'Horário Indisponível'
                      : conflictCheck.status === 'limited'
                      ? 'Vaga Quase Esgotada'
                      : 'Horário Confirmado Livre'}
                  </span>
                  <p className="opacity-95 leading-relaxed text-[11px]">
                    {conflictCheck.message}
                  </p>
                </div>
              </div>
            )}

            {/* Booking breakdown summary */}
            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200/30 space-y-2.5">
              <h5 className="text-[10px] font-bold text-stone-500 uppercase tracking-widest border-b pb-1">
                Resumo da Sua Sessão
              </h5>
              
              <div className="flex justify-between text-xs text-stone-600">
                <span>{selectedService.name} ({selectedService.duration}m)</span>
                <span>R$ {selectedService.price.toFixed(2).replace('.', ',')}</span>
              </div>

              {totalDiscount > 0 && (
                <div className="flex justify-between text-xs text-rose-600">
                  <span>Descontos Aplicados</span>
                  <span>- R$ {totalDiscount.toFixed(2).replace('.', ',')}</span>
                </div>
              )}

              {selectedDate && selectedTime && (
                <div className="text-xs text-amber-800 font-semibold bg-amber-200/10 p-2 rounded-lg border border-amber-300/35 flex items-center gap-1.5 mt-2">
                  <Clock size={12} />
                  <span>
                    No dia {selectedDate.split('-').reverse().join('/')} às {selectedTime}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-sm font-bold text-stone-900 pt-2 border-t">
                <span>Preço Final</span>
                <span className="text-lg font-serif text-stone-950 font-extrabold">
                  R$ {finalPrice.toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>

            {/* Shield disclaimer */}
            <div className="flex items-center gap-2 text-[10px] text-stone-400">
              <ShieldCheck size={14} className="text-emerald-500 shrink-0" />
              <span>Garantia Studio Larissa: Agendamento sujeito à política de cancelamento em até 3 horas de antecedência.</span>
            </div>

            {submitError && (
              <div className="p-3.5 bg-red-50 border border-red-200 text-red-950 rounded-2xl text-xs flex items-start gap-2.5 animate-[fadeIn_0.15s_ease-out] font-medium">
                <AlertCircle className="text-red-500 shrink-0 w-4 h-4 mt-0.5" />
                <div className="space-y-0.5">
                  <h6 className="font-extrabold text-[10px] uppercase text-red-700 tracking-wider">Atenção</h6>
                  <p className="text-[11px] leading-relaxed opacity-90">{submitError}</p>
                </div>
              </div>
            )}

            {/* Call to action button */}
            <button
              type="submit"
              disabled={!selectedDate || !selectedTime}
              className="w-full py-3.5 bg-gradient-to-r from-stone-900 to-amber-950 hover:from-stone-950 hover:to-amber-950 text-white font-extrabold rounded-full text-xs uppercase tracking-widest cursor-pointer shadow-lg hover:scale-[1.01] transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Ir para Pagamento Online
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
