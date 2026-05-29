import React, { useState, useEffect, useRef } from 'react';
import { db, auth, OperationType, handleFirestoreError } from '../lib/firebase';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  limit, 
  where,
  getDocs,
  writeBatch,
  doc
} from 'firebase/firestore';
import { MessageCircle, Send, User, Shield, Check, CheckCheck, Loader2 } from 'lucide-react';

interface ChatMessage {
  id: string;
  senderId: string;
  recipientId: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface InternalChatProps {
  currentUserId: string;
  currentUserRole: 'client' | 'admin';
  recipientId?: string; // If admin, who to chat with. If client, automatically admin.
  recipientName?: string;
}

export default function InternalChat({ 
  currentUserId, 
  currentUserRole, 
  recipientId = 'admin', 
  recipientName = 'Suporte Studio Larissa' 
}: InternalChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Target recipient calculations:
  // Clients talk directly to 'admin' (or owner)
  // Admins talk to selected recipientId (clientId)
  const finalRecipientId = currentUserRole === 'admin' ? recipientId : 'admin';
  const finalRecipientName = currentUserRole === 'admin' ? recipientName : 'Estilista Larissa (Proprietária)';

  useEffect(() => {
    if (!currentUserId) return;

    setLoading(true);
    // Listen to messages where current user is sender and finalRecipientId is recipient,
    // OR current user is recipient and finalRecipientId is sender.
    const messagesRef = collection(db, 'chat_messages');
    
    // We order by createdAt to get structured timeline
    const q = query(
      messagesRef,
      orderBy('createdAt', 'asc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allMsgs: ChatMessage[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        // Client-Side filtering to fit ABAC and indexing scopes safely without compound query compilation errors
        const isMyChat = 
          (data.senderId === currentUserId && data.recipientId === finalRecipientId) ||
          (data.senderId === finalRecipientId && data.recipientId === currentUserId);
          
        if (isMyChat) {
          allMsgs.push({
            id: docSnap.id,
            senderId: data.senderId,
            recipientId: data.recipientId,
            message: data.message,
            read: data.read || false,
            createdAt: data.createdAt,
          });
        }
      });

      setMessages(allMsgs);
      setLoading(false);

      // Auto mark incoming messages as read in batch
      const unreadFromPartner = allMsgs.filter(m => m.senderId === finalRecipientId && !m.read);
      if (unreadFromPartner.length > 0) {
        const batch = writeBatch(db);
        unreadFromPartner.forEach(m => {
          const mRef = doc(db, 'chat_messages', m.id);
          batch.update(mRef, { read: true });
        });
        batch.commit().catch(err => {
          console.warn('Silent read receipt update failed:', err);
        });
      }
    }, (error) => {
      setLoading(false);
      setErrorLocal('Acesso restrito ao canal seguro ou erro de rede.');
      try {
        handleFirestoreError(error, OperationType.LIST, 'chat_messages');
      } catch (e: any) {
        console.error('Handled chat error:', e.message);
      }
    });

    return () => unsubscribe();
  }, [currentUserId, finalRecipientId, currentUserRole]);

  // Scroll to bottom on updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    setErrorLocal(null);

    const msgData = {
      senderId: currentUserId,
      recipientId: finalRecipientId,
      message: newMessage.trim(),
      read: false,
      createdAt: new Date().toISOString()
    };

    try {
      await addDoc(collection(db, 'chat_messages'), msgData);
      setNewMessage('');
    } catch (err: any) {
      setErrorLocal('Falha ao enviar mensagem. Recarregando seguro...');
      try {
        handleFirestoreError(err, OperationType.CREATE, 'chat_messages');
      } catch (e: any) {
        console.error('[Chat Security Boundary Check Failure]', e.message);
      }
    } finally {
      setSending(false);
    }
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className="flex flex-col h-[400px] md:h-[450px] bg-stone-50 border border-stone-200 rounded-3xl overflow-hidden shadow-sm">
      {/* Chat header banner */}
      <div className="px-5 py-4 bg-stone-900 border-b border-stone-800 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-amber-400 text-stone-950 flex items-center justify-center font-bold text-sm">
            {currentUserRole === 'admin' ? recipientName.charAt(0) : 'L'}
          </div>
          <div>
            <h5 className="text-xs font-bold font-serif text-amber-100 flex items-center gap-1.5">
              {finalRecipientName}
              {currentUserRole === 'admin' ? (
                <span className="text-[9px] bg-stone-800 text-stone-400 font-sans uppercase font-extrabold px-1.5 py-0.5 rounded border border-stone-700">Cliente</span>
              ) : (
                <span className="text-[9px] bg-amber-400/20 text-amber-300 font-sans uppercase font-extrabold px-1.5 py-0.5 rounded border border-amber-400/30">Proprietária</span>
              )}
            </h5>
            <span className="text-[10px] text-stone-400 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Atendimento em tempo real
            </span>
          </div>
        </div>
      </div>

      {/* Messages timeline */}
      <div 
        ref={scrollRef} 
        className="flex-grow overflow-y-auto p-4 space-y-3 bg-stone-100/50 scroll-smooth"
      >
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full space-y-2 text-stone-400">
            <Loader2 className="animate-spin text-amber-500" size={24} />
            <span className="text-xs font-semibold">Conectando canal seguro...</span>
          </div>
        ) : errorLocal ? (
          <div className="flex items-center justify-center h-full px-6 text-center">
            <p className="text-stone-500 text-xs bg-red-50 border border-red-200 rounded-xl p-3">
              {errorLocal}
            </p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-2">
            <div className="h-12 w-12 rounded-full bg-stone-200/80 flex items-center justify-center text-stone-400">
              <MessageCircle size={24} />
            </div>
            <h6 className="text-stone-800 text-xs font-bold">Inicie sua conversa instantânea</h6>
            <p className="text-stone-500 text-[11px] max-w-xs text-balance">
              {currentUserRole === 'admin' 
                ? 'Envie instruções de horário, esclarecimento de dúvidas e mimos de agendamentos.'
                : 'Fale com nossa equipe sobre decorações personalizadas, alongamento ou envie um print inspirador!'}
            </p>
          </div>
        ) : (
          messages.map((m) => {
            const isMe = m.senderId === currentUserId;
            return (
              <div 
                key={m.id} 
                className={`flex flex-col max-w-[80%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
              >
                <div 
                  className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                    isMe 
                      ? 'bg-amber-400 text-stone-900 rounded-br-none font-medium' 
                      : 'bg-white text-stone-800 border border-stone-200 rounded-bl-none shadow-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.message}</p>
                </div>
                <div className="flex items-center gap-1 mt-1 text-[9px] text-stone-400 font-mono">
                  <span>{formatTime(m.createdAt)}</span>
                  {isMe && (
                    <span>
                      {m.read ? (
                        <CheckCheck size={11} className="text-stone-700 font-bold" />
                      ) : (
                        <Check size={11} className="text-stone-400" />
                      )}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input controls form */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-stone-200 bg-white flex gap-2">
        <input
          type="text"
          placeholder="Digite sua mensagem VIP..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          disabled={loading}
          className="flex-grow text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-amber-400 text-stone-800 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!newMessage.trim() || sending || loading}
          className="px-4 bg-stone-900 border border-stone-900 hover:bg-stone-800 text-amber-100 font-black rounded-xl text-xs transition disabled:opacity-50 inline-flex items-center justify-center gap-1 cursor-pointer"
        >
          {sending ? <Loader2 className="animate-spin" size={13} /> : <Send size={13} />}
          <span>Enviar</span>
        </button>
      </form>
    </div>
  );
}
