import { Service, GalleryItem, Review, Coupon } from './types';

export const DEFAULT_SERVICES: Service[] = [
  {
    id: 'man_simp',
    name: 'Manicure Simples',
    category: 'manicure',
    price: 45.00,
    duration: 35,
    description: 'Cutilagem completa, hidratação das cutículas, lixamento anatômico e esmaltação comum com finalização de alto brilho.',
    imageUrl: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 'ped_simp',
    name: 'Pedicure Completo',
    category: 'pedicure',
    price: 50.00,
    duration: 40,
    description: 'Limpeza profunda, cutilagem, esfoliação suave, hidratação intensa dos pés e esmaltação impecável.',
    imageUrl: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 'combo_simp',
    name: 'Combo: Manicure & Pedicure',
    category: 'manicure',
    price: 85.00,
    duration: 75,
    description: 'O cuidado completo para suas mãos e pés em uma única sessão relaxante, com produtos de linha premium.',
    imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 'al_gel',
    name: 'Alongamento em Gel',
    category: 'alongamento',
    price: 150.00,
    duration: 120,
    description: 'Alongamento premium esculpido em gel, perfeito para quem quer comprimento e resistência com acabamento ultrafino natural.',
    imageUrl: 'https://images.unsplash.com/photo-1632345031435-8797b2d58045?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 'fib_vidro',
    name: 'Alongamento Fibra de Vidros',
    category: 'alongamento',
    price: 170.00,
    duration: 130,
    description: 'Alta tecnologia e durabilidade utilizando filamentos de fibra de vidro fundidos ao gel. Extremamente resistente e idêntica à unha natural.',
    imageUrl: 'https://images.unsplash.com/photo-1600180758890-6b94519a8ba6?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 'blindagem',
    name: 'Blindagem de Unhas',
    category: 'blindagem',
    price: 80.00,
    duration: 50,
    description: 'Camada de gel protetora aplicada sobre a unha natural para evitar quebras, lascas e permitir um crescimento saudável. Mantém o esmalte por até 20 dias.',
    imageUrl: 'https://images.unsplash.com/photo-1607779097040-26e80aa78e66?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 'ban_gel',
    name: 'Banho de Gel',
    category: 'blindagem',
    price: 90.00,
    duration: 60,
    description: 'Cobertura de gel niveladora mais espessa que a blindagem, ideal para encorpar unhas fracas e garantir esmaltação em gel duradoura.',
    imageUrl: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 'nail_art',
    name: 'Nail Art Personalizada',
    category: 'alongamento',
    price: 30.00,
    duration: 30,
    description: 'Decoração artística feita à mão livre, aplicação de pedrarias, glitter encapsulado, degradê, efeitos marmorizados ou francesinha reversa.',
    imageUrl: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 'spa_pes',
    name: 'Spa dos Pés Premium',
    category: 'pedicure',
    price: 70.00,
    duration: 45,
    description: 'Tratamento de realeza com imersão em água morna com sais relaxantes, esfoliação profunda, remoção de calosidades, máscara nutritiva e massagem relaxante.',
    imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=500&auto=format&fit=crop'
  }
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'g1',
    title: 'Alongamento em Gel com Francesinha Reversa',
    category: 'Alongamento',
    afterUrl: 'https://images.unsplash.com/photo-1632345031435-8797b2d58045?q=80&w=500&auto=format&fit=crop',
    beforeUrl: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 'g2',
    title: 'Nail Art Minimalista Nude & Gold',
    category: 'Nail Art',
    afterUrl: 'https://images.unsplash.com/photo-1607779097040-26e80aa78e66?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 'g3',
    title: 'Fibra de Vidro Esfumada com Glitter',
    category: 'Alongamento',
    afterUrl: 'https://images.unsplash.com/photo-1600180758890-6b94519a8ba6?q=80&w=500&auto=format&fit=crop',
    beforeUrl: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 'g4',
    title: 'Blindagem de Unhas em Vermelho Vinho',
    category: 'Blindagem',
    afterUrl: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 'g5',
    title: 'Esmaltação em Gel Matte',
    category: 'Manicure',
    afterUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=500&auto=format&fit=crop'
  }
];

export const DEFAULT_REVIEWS: Review[] = [
  {
    id: 'r1',
    userName: 'Mariana Silva',
    rating: 5,
    comment: 'O melhor alongamento em gel que já fiz na vida! Super natural, fininho e resistente. A Larissa é extremamente profissional e caprichosa.',
    date: '2026-05-24',
    serviceName: 'Alongamento em Gel'
  },
  {
    id: 'r2',
    userName: 'Amanda Oliveira',
    rating: 5,
    comment: 'Faço a blindagem de unhas de 20 em 20 dias e minhas unhas nunca estiveram tão fortes! O atendimento do Studio Larissa é espetacular.',
    date: '2026-05-26',
    serviceName: 'Blindagem de Unhas'
  },
  {
    id: 'r3',
    userName: 'Camila Rodrigues',
    rating: 4,
    comment: 'Fiz o Spa dos Pés e saí flutuando. Espaço lindo, limpo, cheiroso e super aconchegante. Recomendo muito!',
    date: '2026-05-28',
    serviceName: 'Spa dos Pés Premium'
  }
];

export const DEFAULT_COUPONS: Coupon[] = [
  {
    code: 'BENVINDA10',
    discountType: 'percent',
    value: 10,
    active: true,
    minPurchase: 40
  },
  {
    code: 'STUDIOLARISSA20',
    discountType: 'fixed',
    value: 20.00,
    active: true,
    minPurchase: 120
  },
  {
    code: 'TOPNAILS5',
    discountType: 'percent',
    value: 5,
    active: true
  }
];

export const AVAILABLE_HOURS = [
  '08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'
];
