import React, { useEffect, useRef, useState } from 'react';
import { Store, X, Send, User } from 'lucide-react';
import { subscribeMessages, sendChatMessage } from '../firebase/services';
import { formatTime } from '../utils/format';

export default function ChatModal({
  chatId,
  peerName,
  productTitle,
  currentUser,
  isPeerSeller = true,
  onClose,
}) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    if (!chatId) return undefined;
    const unsub = subscribeMessages(chatId, (list) => {
      setMessages(list);
    });
    return () => unsub();
  }, [chatId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  async function handleSend(e) {
    e.preventDefault();
    if (!text.trim() || sending) return;
    const draft = text;
    setText('');
    setSending(true);
    try {
      await sendChatMessage(chatId, currentUser, draft);
    } catch (err) {
      console.error('Send message error:', err);
      setText(draft);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex flex-col justify-end">
      <div className="bg-white rounded-t-3xl w-full max-w-md mx-auto h-[82vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Chat Header matching Pembeli · Chat penjual.png */}
        <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
              {isPeerSeller ? (
                <Store className="w-5 h-5 text-[#14284B]" />
              ) : (
                <User className="w-5 h-5 text-[#14284B]" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[14.5px] font-extrabold text-[#14284B] truncate">
                {peerName || 'Pengguna'}
              </div>
              <div className="flex items-center gap-1.5 text-[11.5px] text-[#689F38] font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#689F38]" />
                <span>online</span>
                {productTitle && (
                  <span className="text-slate-400 font-normal truncate">
                    • {productTitle}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-[#14284B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#F8FAFC]">
          {messages.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-[13px] text-slate-400">
                Mulai percakapan tentang <strong>{productTitle || 'barang ini'}</strong>.
              </p>
              <button
                type="button"
                onClick={() => setText('Halo kak, barangnya masih tersedia? 😊')}
                className="mt-3 px-3.5 py-2 rounded-full bg-white border border-slate-200 text-[12px] font-semibold text-[#14284B] shadow-sm"
              >
                "Halo kak, barangnya masih tersedia? 😊"
              </button>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.senderId === currentUser.uid;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-[13.5px] leading-relaxed shadow-sm ${
                      isMine
                        ? 'bg-[#14284B] text-white rounded-br-sm'
                        : 'bg-white text-[#14284B] border border-slate-200 rounded-bl-sm'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                    <div
                      className={`text-[10px] mt-1 text-right ${
                        isMine ? 'text-white/60' : 'text-slate-400'
                      }`}
                    >
                      {formatTime(msg.createdAt)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={handleSend}
          className="p-3 bg-white border-t border-slate-200 flex items-center gap-2.5 safe-bottom"
        >
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Tulis pesan..."
            className="flex-1 px-4 py-3 rounded-xl border border-slate-300 text-[14px] text-[#14284B] placeholder:text-slate-400 focus:outline-none focus:border-[#14284B]"
          />
          <button
            type="submit"
            disabled={!text.trim() || sending}
            className="w-11 h-11 rounded-xl bg-[#14284B] hover:bg-[#0E1D38] text-white flex items-center justify-center shrink-0 disabled:opacity-50 transition"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
