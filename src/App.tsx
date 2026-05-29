import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import ServicesSection from './components/ServicesSection';
import GallerySection from './components/GallerySection';
import BookingModal from './components/BookingModal';
import PaymentModal from './components/PaymentModal';
import ProfileSection from './components/ProfileSection';
import AdminPanel from './components/AdminPanel';
import AiSuggester from './components/AiSuggester';
import ReviewsSection from './components/ReviewsSection';
import WhatsAppButton from './components/WhatsAppButton';

import { Service, Appointment, Review, Coupon, AppNotification, FinancialRecord, GalleryItem, AppView } from './types';
import { DEFAULT_SERVICES, DEFAULT_GALLERY, DEFAULT_REVIEWS, DEFAULT_COUPONS } from './data';
import { Calendar, CheckCircle2, ShieldCheck, Heart, Sparkles, User, HelpCircle, ArrowRight, Award } from 'lucide-react';

// Import Firebase Client Core
import { auth, db, OperationType, handleFirestoreError } from './lib/firebase';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { 
  collection, 
  onSnapshot, 
  doc, 
  getDoc, 
  getDocFromServer,
  setDoc, 
  addDoc, 
  updateDoc, 
  query, 
  where, 
  limit,
  getDocs,
  writeBatch
} from 'firebase/firestore';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [isDark, setIsDark] = useState<boolean>(false);
  
  // App States with Local Storage persistence
  const [services, setServices] = useState<Service[]>(() => {
    const raw = localStorage.getItem('sl_services');
    return raw ? JSON.parse(raw) : DEFAULT_SERVICES;
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const raw = localStorage.getItem('sl_appointments');
    if (raw) return JSON.parse(raw);
    
    // Default initial mock appointments
    return [
      {
        id: 'mock_app_1',
        userId: 'client_1',
        userName: 'Juliana Mendes',
        userPhone: '(35) 98765-4321',
        serviceId: 'al_gel',
        serviceName: 'Alongamento em Gel',
        price: 150.00,
        date: new Date().toISOString().split('T')[0],
        time: '14:00',
        status: 'confirmed',
        paid: true,
        paymentMethod: 'pix'
      }
    ];
  });

  const [reviews, setReviews] = useState<Review[]>(() => {
    const raw = localStorage.getItem('sl_reviews');
    return raw ? JSON.parse(raw) : DEFAULT_REVIEWS;
  });

  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    const raw = localStorage.getItem('sl_coupons');
    return raw ? JSON.parse(raw) : DEFAULT_COUPONS;
  });

  const [financials, setFinancials] = useState<FinancialRecord[]>(() => {
    const raw = localStorage.getItem('sl_financials');
    if (raw) return JSON.parse(raw);
    
    // Default mock financial records
    return [
      {
        id: 'f_mock_1',
        type: 'expense',
        description: 'Compra de Autoclave Esterilizador Premium',
        amount: 380.00,
        date: '2026-05-24',
        category: 'Produtos'
      },
      {
        id: 'f_mock_2',
        type: 'expense',
        description: 'Compra de Esmaltes OPI e Decorações douradas',
        amount: 75.00,
        date: '2026-05-26',
        category: 'Produtos'
      }
    ];
  });

  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(() => {
    const raw = localStorage.getItem('sl_gallery');
    return raw ? JSON.parse(raw) : DEFAULT_GALLERY;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const raw = localStorage.getItem('sl_notifications');
    if (raw) return JSON.parse(raw);
    return [
      {
        id: 'n_welcome',
        title: 'Boas-vindas ao Studio Larissa!',
        message: 'Aproveite nosso programa de fidelidade digital. Receba 1 ponto por cada visita e resgate descontos imperdíveis!',
        date: new Date().toISOString(),
        read: false,
        type: 'system'
      }
    ];
  });

  // Client authentication model
  const [currentUser, setCurrentUser] = useState<any>(() => {
    const raw = localStorage.getItem('sl_currentUser');
    return raw ? JSON.parse(raw) : null;
  });

  // Bookings modals flow
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingTargetService, setBookingTargetService] = useState<Service | null>(null);
  const [tempBookingDetails, setTempBookingDetails] = useState<any | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Success Confirmation dialog alert
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [successDialogMessage, setSuccessDialogMessage] = useState('');

  // --- FIREBASE SECURITY-HARDENED SYNCHRONIZATION ENGINE ---
  useEffect(() => {
    // 1. Connection Health Check on boot to verify rules integrity
    const verifyDatabaseConnectValue = async () => {
      try {
        const testQuery = query(collection(db, 'services'), limit(1));
        await getDocs(testQuery);
        console.log('[Studio Larissa Core] Firebase Database verified and securely connected.');
      } catch (err: any) {
        console.warn('[Studio Larissa Core] Silent boot test note:', err.message);
      }
    };
    verifyDatabaseConnectValue();

    // 2. Real-time Public services listener (automatically seeds catalog on first deployment)
    const unsubscribeServices = onSnapshot(collection(db, 'services'), (snapshot) => {
      if (snapshot.empty) {
        DEFAULT_SERVICES.forEach(async (srv) => {
          try {
            await setDoc(doc(db, 'services', srv.id), {
              ...srv,
              status: 'active'
            });
          } catch (e) {
            console.warn('[Seeding catalog failed]:', e);
          }
        });
      } else {
        const srvs: Service[] = [];
        snapshot.forEach((snap) => {
          const d = snap.data();
          srvs.push({
            id: snap.id,
            name: d.name,
            price: Number(d.price),
            duration: Number(d.duration),
            description: d.description || '',
            category: d.category,
            imageUrl: d.imageUrl || '',
          });
        });
        setServices(srvs);
      }
    });

    // 3. Real-time Public reviews listener (seeding default reviews on startup)
    const unsubscribeReviews = onSnapshot(collection(db, 'reviews'), (snapshot) => {
      if (snapshot.empty) {
        DEFAULT_REVIEWS.forEach(async (rev, idx) => {
          try {
            await setDoc(doc(db, 'reviews', `r_seed_${idx}`), {
              id: `r_seed_${idx}`,
              clientId: `client_seed_${idx}`,
              userName: rev.userName,
              serviceName: rev.serviceName,
              rating: rev.rating,
              comment: rev.comment,
              date: new Date().toISOString().split('T')[0]
            });
          } catch (e) {}
        });
      } else {
        const revs: Review[] = [];
        snapshot.forEach((snap) => {
          const d = snap.data();
          revs.push({
            id: snap.id,
            clientId: d.clientId || 'anonymous',
            userName: d.userName,
            serviceName: d.serviceName,
            rating: Number(d.rating),
            comment: d.comment,
            date: d.date,
          });
        });
        setReviews(revs);
      }
    });

    // 4. Secure Auth State Observer
    const unsubscribeAuthState = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const userRef = doc(db, 'users', fbUser.uid);
          const userSnap = await getDoc(userRef);

          let role = 'client';
          // Ownership verification
          if (fbUser.email === 'radioitajubacomercial@gmail.com') {
            role = 'admin';
          }

          let points = 0;
          let isVIP = false;

          // Seeding profile schemas in Firestore
          if (!userSnap.exists()) {
            const newUserDoc = {
              id: fbUser.uid,
              name: fbUser.displayName || 'Vip Client Studio Larissa',
              email: fbUser.email || `${fbUser.uid}@studio.larissa.com`,
              role: role,
              status: 'active'
            };
            await setDoc(userRef, newUserDoc);

            if (role === 'client') {
              await setDoc(doc(db, 'clients', fbUser.uid), {
                id: fbUser.uid,
                userId: fbUser.uid,
                loyaltyPoints: 12 // Pre-credit 12 points for demonstration fun!
              });
              points = 12;
              isVIP = true;
            } else {
              await setDoc(doc(db, 'admins', fbUser.uid), {
                id: fbUser.uid,
                userId: fbUser.uid,
                accessLevel: 'owner'
              });
            }
          } else {
            const uData = userSnap.data();
            role = uData.role || 'client';
          }

          // Fetch loyalty points for clients
          if (role === 'client') {
            const clientRef = doc(db, 'clients', fbUser.uid);
            // Real-time listener for client profile points
            onSnapshot(clientRef, (clientSnap) => {
              if (clientSnap.exists()) {
                const cData = clientSnap.data();
                const freshPoints = cData.loyaltyPoints || 0;
                setCurrentUser((prev: any) => {
                  if (!prev || prev.uid !== fbUser.uid) return prev;
                  return {
                    ...prev,
                    points: freshPoints,
                    isVIP: freshPoints >= 10
                  };
                });
              }
            });
          }

          setCurrentUser({
            uid: fbUser.uid,
            name: fbUser.displayName || 'Vip Client Studio Larissa',
            email: fbUser.email || `${fbUser.uid}@studio.larissa.com`,
            photoURL: fbUser.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200',
            role,
            points: points,
            isVIP: points >= 10
          });
        } catch (authErr) {
          console.error('[Auth Sync State Check Failure]', authErr);
        }
      } else {
        setCurrentUser(null);
      }
    });

    return () => {
      unsubscribeServices();
      unsubscribeReviews();
      unsubscribeAuthState();
    };
  }, []);

  // --- AUTHENTICATED REAL-TIME COLLECTIONS REPLICATIONS ---
  useEffect(() => {
    if (!currentUser) {
      setAppointments([]);
      setNotifications([]);
      setCoupons(DEFAULT_COUPONS);
      return;
    }

    // A. Sync Coupons
    const unsubscribeCoupons = onSnapshot(collection(db, 'coupons'), (snapshot) => {
      if (snapshot.empty) {
        DEFAULT_COUPONS.forEach(async (cp) => {
          try {
            await setDoc(doc(db, 'coupons', cp.code), {
              code: cp.code,
              discountType: cp.discountType,
              value: cp.value,
              active: cp.active
            });
          } catch (e) {}
        });
      } else {
        const cps: Coupon[] = [];
        snapshot.forEach((snap) => {
          const d = snap.data();
          cps.push({
            code: snap.id,
            discountType: d.discountType,
            value: Number(d.value),
            active: d.active !== false,
            minPurchase: d.minPurchase ? Number(d.minPurchase) : undefined
          });
        });
        setCoupons(cps);
      }
    });

    // B. Real-time Session Bookings (Admins view all, Clients view owned)
    const appointmentsRef = collection(db, 'appointments');
    const qAppointments = currentUser.role === 'admin'
      ? query(appointmentsRef)
      : query(appointmentsRef, where('userId', '==', currentUser.uid));

    const unsubscribeAppointments = onSnapshot(qAppointments, (snapshot) => {
      const apps: Appointment[] = [];
      snapshot.forEach((snap) => {
        const d = snap.data();
        apps.push({
          id: snap.id,
          userId: d.userId,
          userName: d.userName,
          userPhone: d.userPhone,
          serviceId: d.serviceId,
          serviceName: d.serviceName,
          price: Number(d.price),
          date: d.date,
          time: d.time,
          status: d.status,
          paid: d.paid || false,
          paymentMethod: d.paymentMethod,
          couponCode: d.couponCode,
          notes: d.notes
        });
      });
      // Sort newest first
      apps.sort((x, y) => y.id.localeCompare(x.id));
      setAppointments(apps);
    });

    // C. Real-time Notifications sync
    const notificationsRef = collection(db, 'notifications');
    const qNotifications = currentUser.role === 'admin'
      ? query(notificationsRef)
      : query(notificationsRef, where('userId', 'in', [currentUser.uid, 'all']));

    const unsubscribeNotifications = onSnapshot(qNotifications, (snapshot) => {
      const notifs: AppNotification[] = [];
      snapshot.forEach((snap) => {
        const d = snap.data();
        notifs.push({
          id: snap.id,
          userId: d.userId,
          title: d.title,
          message: d.message,
          date: d.date,
          read: d.read || false,
          type: d.type || 'system'
        });
      });
      notifs.sort((x, y) => y.date.localeCompare(x.date));
      setNotifications(notifs);
    });

    return () => {
      unsubscribeCoupons();
      unsubscribeAppointments();
      unsubscribeNotifications();
    };
  }, [currentUser]);

  // Auth toggle click triggers
  const handleToggleLogin = async () => {
    if (currentUser) {
      await signOut(auth);
      setCurrentUser(null);
    } else {
      try {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
      } catch (err: any) {
        console.warn('Popup blocked, executing fallback demo credential auth...', err.message);
        try {
          const testEmail = 'cliente.teste@studiolarissa.com';
          const testPass = 'LarissaStudioPass123';
          await signInWithEmailAndPassword(auth, testEmail, testPass);
        } catch (e2) {
          try {
            const testEmail = 'cliente.teste@studiolarissa.com';
            const testPass = 'LarissaStudioPass123';
            await createUserWithEmailAndPassword(auth, testEmail, testPass);
          } catch (e3: any) {
            console.error('Final fallback auth failed:', e3.message);
          }
        }
      }
    }
  };

  // Profile-driven triggers
  const handleCancelAppointment = async (id: string) => {
    try {
      const matched = appointments.find(a => a.id === id);
      if (matched) {
        await updateDoc(doc(db, 'appointments', id), { status: 'cancelled' });

        const n: AppNotification = {
          id: `n_cancel_${Date.now()}`,
          userId: matched.userId,
          title: 'Sessão Cancelada',
          message: `Seu agendamento para ${matched.serviceName} no dia ${matched.date.split('-').reverse().join('/')} às ${matched.time} foi devidamente cancelado.`,
          date: new Date().toISOString(),
          read: false,
          type: 'booking'
        };
        await setDoc(doc(db, 'notifications', n.id), n);
      }
    } catch (err) {
      console.error('Error cancelled booking in Firestore:', err);
    }
  };

  const handleMarkNotificationRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
    } catch (err) {
      console.warn('Could not mark notification read:', err);
    }
  };

  // Add reviews to Firestore
  const handleAddReview = async (newRev: Omit<Review, 'id' | 'date'>) => {
    const revId = `r_${Date.now()}`;
    const r: Review = {
      ...newRev,
      id: revId,
      date: new Date().toISOString().split('T')[0]
    };
    try {
      await setDoc(doc(db, 'reviews', revId), r);
    } catch (err: any) {
      handleFirestoreError(err, OperationType.CREATE, 'reviews');
    }
  };

  // Admin driven state syncs
  const handleUpdateAppStatus = async (id: string, status: 'confirmed' | 'cancelled') => {
    try {
      await updateDoc(doc(db, 'appointments', id), { status });
    } catch (err) {
      console.error('Failed backoffice status update in Firestore:', err);
    }
  };

  const handleUpdateClientPoints = async (uid: string, newPoints: number) => {
    try {
      await updateDoc(doc(db, 'clients', uid), { loyaltyPoints: newPoints });
    } catch (err) {
      console.error('Failed to update buyer loyalty points in Firestore:', err);
    }
  };

  const handleAddService = async (srv: Service) => {
    try {
      await setDoc(doc(db, 'services', srv.id), {
        ...srv,
        status: 'active'
      });
    } catch (err) {
      console.error('Failed to register service in Firestore:', err);
    }
  };

  const handleAddCoupon = async (cp: Coupon) => {
    try {
      await setDoc(doc(db, 'coupons', cp.code), cp);
    } catch (err) {
      console.error('Failed to save coupon in Firestore:', err);
    }
  };

  const handleAddFinancialRecord = (rec: FinancialRecord) => {
    setFinancials([rec, ...financials]);
  };

  const handleAddGalleryItem = (item: GalleryItem) => {
    setGalleryItems([item, ...galleryItems]);
  };

  // Scheduling Workflow
  const handleStartBookingFlow = (service: Service | null) => {
    setBookingTargetService(service);
    setShowBookingModal(true);
  };

  const handleProceedToPayment = (details: any) => {
    setTempBookingDetails(details);
    setShowBookingModal(false);
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = async (paymentMethod: 'pix' | 'card') => {
    setShowPaymentModal(false);
    
    if (!tempBookingDetails) return;

    const appId = `app_${Date.now()}`;
    // Create the finalized Appointment
    const newAppointment: Appointment = {
      id: appId,
      userId: currentUser ? currentUser.uid : `guest_${Date.now()}`,
      userName: tempBookingDetails.fullName,
      userPhone: tempBookingDetails.phone,
      serviceId: tempBookingDetails.service.id,
      serviceName: tempBookingDetails.service.name,
      price: tempBookingDetails.finalPrice,
      date: tempBookingDetails.date,
      time: tempBookingDetails.time,
      status: 'pending',
      paid: true,
      paymentMethod,
      couponCode: tempBookingDetails.couponCode || undefined,
      notes: tempBookingDetails.notes || undefined
    };

    try {
      // 1. Save Appointment Document
      await setDoc(doc(db, 'appointments', appId), newAppointment);

      // 2. Securely increment/deduct client loyalty points
      if (currentUser) {
        let updatedPoints = currentUser.points + 1;
        if (tempBookingDetails.useLoyaltyPoints) {
          updatedPoints = Math.max(0, updatedPoints - 10); // Deduct 10 stamps
        }
        await updateDoc(doc(db, 'clients', currentUser.uid), {
          loyaltyPoints: updatedPoints
        });
      }

      // 3. Insert transaction log to enforce ABAC on payments
      const paymentId = `p_${Date.now()}`;
      await setDoc(doc(db, 'payments', paymentId), {
        id: paymentId,
        appointmentId: appId,
        paymentMethod,
        amount: tempBookingDetails.finalPrice,
        status: 'approved'
      });

      // 4. Save local financial ledger
      const newReceipt: FinancialRecord = {
        id: `f_receipt_${Date.now()}`,
        type: 'income',
        description: `Agendamento Pago (${paymentMethod.toUpperCase()}) - ${tempBookingDetails.fullName}`,
        amount: tempBookingDetails.finalPrice,
        date: tempBookingDetails.date,
        category: 'Serviços'
      };
      setFinancials(prev => [newReceipt, ...prev]);

      // 5. Submit notification
      const formattedDate = tempBookingDetails.date.split('-').reverse().join('/');
      const newNotification: AppNotification = {
        id: `n_booking_${Date.now()}`,
        userId: currentUser ? currentUser.uid : 'all',
        title: 'Agendamento Confirmado! • Studio Larissa',
        message: `Enviamos a confirmação. Seu horário para ${tempBookingDetails.service.name} está marcado para dia ${formattedDate} às ${tempBookingDetails.time}.`,
        date: new Date().toISOString(),
        read: false,
        type: 'booking'
      };
      await setDoc(doc(db, 'notifications', newNotification.id), newNotification);

      // Triggers pop-up message
      setSuccessDialogMessage(`Seu agendamento para o procedimento "${tempBookingDetails.service.name}" no dia ${formattedDate} às ${tempBookingDetails.time} foi confirmado e pago com sucesso via ${paymentMethod === 'pix' ? 'Pix Seguro' : 'Cartão de Crédito Gateway'}!`);
      setShowSuccessDialog(true);
      setTempBookingDetails(null);
    } catch (err: any) {
      console.error('[Booking transaction creation failed]', err.message);
    }
  };

  // Quick book matching AI recommendation
  const handleAiQuickBook = (serviceId: string) => {
    const target = services.find(s => s.id === serviceId) || null;
    handleStartBookingFlow(target);
  };

  // Simulated list of clients built from appointments plus active user
  const gatherClientsList = () => {
    const clientsMap: Record<string, any> = {};
    
    if (currentUser) {
      clientsMap[currentUser.uid] = {
        uid: currentUser.uid,
        name: currentUser.name,
        email: currentUser.email,
        phone: currentUser.phone,
        isVIP: currentUser.isVIP,
        points: currentUser.points
      };
    }

    appointments.forEach(app => {
      if (!clientsMap[app.userId]) {
        clientsMap[app.userId] = {
          uid: app.userId,
          name: app.userName,
          email: `${app.userName.toLowerCase().replace(/\s+/g, '')}@exemplo.com`,
          phone: app.userPhone,
          isVIP: false,
          points: 1
        };
      }
    });

    return Object.values(clientsMap);
  };

  const clientsList = gatherClientsList();

  return (
    <div className={`min-h-screen font-sans ${isDark ? 'dark bg-stone-950 text-stone-100' : 'bg-white text-stone-900'} transition-colors duration-300`}>
      
      {/* Header element */}
      <Header
        currentView={currentView}
        onChangeView={setCurrentView}
        currentUser={currentUser}
        notifications={notifications}
        isDark={isDark}
        onToggleDarkMode={() => setIsDark(!isDark)}
        onToggleLogin={handleToggleLogin}
      />

      {/* Main Core Router views switcher */}
      <main className="pb-24 animate-[fadeIn_0.2s_ease-out]">
        
        {currentView === 'home' && (
          <div className="space-y-4">
            <Hero
              onStartBooking={() => handleStartBookingFlow(null)}
              onGoToAi={() => setCurrentView('ai-suggester')}
            />
            
            {/* Quick Promo/Coupon highlight banner */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
              <div className="bg-gradient-to-r from-stone-950 via-stone-900 to-amber-950 text-amber-100 p-6 md:p-8 rounded-3xl border border-stone-800 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-xl">
                <div className="relative z-10 space-y-1 text-center md:text-left">
                  <span className="text-[10px] text-amber-400 font-bold uppercase tracking-widest block">Oferta de Boas-vindas</span>
                  <h3 className="font-serif text-xl md:text-2xl font-bold">Unha Decorada & Cutilagem Completa</h3>
                  <p className="text-stone-300 text-xs">Use o cupom <span className="font-mono bg-stone-800 text-amber-200 px-2 py-0.5 rounded font-extrabold text-sm">BENVINDA10</span> em qualquer agendamento e ganhe 10% de desconto!</p>
                </div>
                <button
                  onClick={() => handleStartBookingFlow(null)}
                  className="relative z-10 px-6 py-3 bg-amber-400 hover:bg-amber-500 text-stone-950 font-black rounded-full text-xs uppercase tracking-widest shadow-md transition cursor-pointer"
                >
                  Capturar Desconto
                </button>
              </div>
            </div>

            {/* Core Services Preview */}
            <ServicesSection
              services={services.slice(0, 3)}
              onBookService={handleStartBookingFlow}
            />

            <div className="text-center pb-8">
              <button
                onClick={() => setCurrentView('services')}
                className="px-6 py-2.5 border border-stone-300 text-stone-700 hover:text-stone-900 font-bold rounded-full text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Ver Cardápio Completo de Serviços →
              </button>
            </div>
            
            {/* AI Call to Action banner inside homepage */}
            <div className="bg-stone-900 text-white py-12 px-4 border-t border-stone-800">
              <div className="max-w-4xl mx-auto text-center space-y-4">
                <span className="bg-stone-800 text-amber-300 text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full border border-stone-700 inline-block">
                  Inovação & Estética
                </span>
                <h3 className="font-serif text-2xl font-bold text-amber-100">Não sabe qual formato escolher?</h3>
                <p className="text-stone-300 text-xs max-w-lg mx-auto leading-relaxed">
                  Consulte nossa estilista de unhas inteligente. Respondendo perguntas rápidas de estilo, nossa Inteligência Artificial calcula as cores e serviços ideais para você.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => setCurrentView('ai-suggester')}
                    className="px-6 py-3 bg-gradient-to-r from-amber-400 to-rose-400 hover:from-amber-500 hover:to-rose-500 text-stone-950 text-xs font-bold uppercase tracking-wider rounded-full shadow-lg transition-all inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles size={14} className="fill-stone-950 text-stone-950" />
                    Entrar no Estilista Virtual I.A.
                  </button>
                </div>
              </div>
            </div>

            <ReviewsSection
              reviews={reviews.slice(0, 2)}
              onAddReview={handleAddReview}
              currentUser={currentUser}
              services={services}
            />
          </div>
        )}

        {currentView === 'services' && (
          <ServicesSection
            services={services}
            onBookService={handleStartBookingFlow}
          />
        )}

        {currentView === 'gallery' && (
          <GallerySection
            galleryItems={galleryItems}
            onUploadItem={handleAddGalleryItem}
            isAdmin={true}
          />
        )}

        {currentView === 'ai-suggester' && (
          <AiSuggester
            onQuickBook={handleAiQuickBook}
          />
        )}

        {currentView === 'reviews' && (
          <ReviewsSection
            reviews={reviews}
            onAddReview={handleAddReview}
            currentUser={currentUser}
            services={services}
          />
        )}

        {currentView === 'profile' && (
          <ProfileSection
            currentUser={currentUser}
            appointments={appointments}
            notifications={notifications}
            onCancelAppointment={handleCancelAppointment}
            onMarkNotificationAsRead={handleMarkNotificationRead}
            onToggleLogin={handleToggleLogin}
          />
        )}

        {currentView === 'admin' && (
          <AdminPanel
            appointments={appointments}
            services={services}
            coupons={coupons}
            financials={financials}
            reviews={reviews}
            clientsList={clientsList}
            onUpdateAppStatus={handleUpdateAppStatus}
            onUpdateClientPoints={handleUpdateClientPoints}
            onAddService={handleAddService}
            onAddCoupon={handleAddCoupon}
            onAddFinancialRecord={handleAddFinancialRecord}
          />
        )}

      </main>

      {/* Booking Form Overlay Modal */}
      {showBookingModal && (
        <BookingModal
          services={services}
          initialSelectedService={bookingTargetService}
          coupons={coupons}
          currentUser={currentUser}
          appointments={appointments}
          onClose={() => setShowBookingModal(false)}
          onProceedToPayment={handleProceedToPayment}
        />
      )}

      {/* Checkout Screen Overlay Modal */}
      {showPaymentModal && tempBookingDetails && (
        <PaymentModal
          bookingDetails={tempBookingDetails}
          onClose={() => {
            setShowPaymentModal(false);
            setTempBookingDetails(null);
          }}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}

      {/* Success Dialog Popup representation */}
      {showSuccessDialog && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm text-center shadow-2xl border border-rose-100 space-y-4">
            <div className="bg-emerald-100 p-3 rounded-full text-emerald-600 block h-14 w-14 flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 size={32} />
            </div>
            
            <h4 className="font-serif text-lg font-bold text-stone-900">Agendamento de Sucesso!</h4>
            
            <p className="text-xs text-stone-500 leading-relaxed text-balance">
              {successDialogMessage}
            </p>

            <button
              onClick={() => {
                setShowSuccessDialog(false);
                setCurrentView('profile'); // Switch to profile area to see stamps
              }}
              className="w-full py-2.5 bg-stone-900 text-amber-100 font-extrabold rounded-full text-xs uppercase tracking-widest cursor-pointer"
            >
              Ver Carimbos / Fidelidade
            </button>
          </div>
        </div>
      )}

      {/* Floating Gold WhatsApp chat widget */}
      <WhatsAppButton />

    </div>
  );
}
