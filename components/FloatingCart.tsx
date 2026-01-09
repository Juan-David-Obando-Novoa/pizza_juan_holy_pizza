
import React, { useState } from 'react';
import { ShoppingBasket, X, Trash2, Send, Plus, Minus, Flame } from 'lucide-react';
import { useCartStore } from '../lib/cartStore';
import { formatCurrency, generateWhatsAppLink } from '../lib/utils';

const FloatingCart: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { items, updateQuantity, removeItem, getTotal, clearCart } = useCartStore();
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  const handleCheckout = () => {
    const link = generateWhatsAppLink(items, getTotal());
    window.open(link, '_blank');
  };

  if (totalItems === 0) return null;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-amber-500 text-zinc-950 p-4 rounded-2xl shadow-2xl flex items-center gap-3 hover:scale-105 active:scale-95 transition-all border border-amber-400 shadow-amber-900/40"
      >
        <div className="relative">
          <ShoppingBasket size={24} />
          <span className="absolute -top-3 -right-3 bg-zinc-950 text-amber-400 text-[10px] font-black rounded-full w-5 h-5 flex items-center justify-center border border-stone-800">
            {totalItems}
          </span>
        </div>
        <span className="font-black hidden sm:inline tracking-tighter uppercase">{formatCurrency(getTotal())}</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-md transition-opacity" onClick={() => setIsOpen(false)} />
          <div className="absolute inset-y-0 right-0 max-w-full flex">
            <div className="w-screen max-w-md bg-zinc-900 shadow-2xl flex flex-col border-l border-stone-800">
              <div className="px-6 py-6 border-b border-stone-800 flex items-center justify-between bg-zinc-950">
                <div className="flex items-center gap-3">
                  <div className="bg-amber-500 p-2 rounded-lg">
                    <Flame className="text-zinc-950" size={18} />
                  </div>
                  <h2 className="text-xl font-black uppercase italic text-zinc-100 tracking-tighter">
                    Tu <span className="text-amber-500">Selección</span>
                  </h2>
                </div>
                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-zinc-800 rounded-full text-stone-500 transition-colors">
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6 no-scrollbar bg-gradient-to-b from-zinc-950 to-zinc-900">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4 group">
                    <img src={item.imageUrl} className="w-20 h-20 rounded-2xl object-cover border border-stone-800 shadow-lg" />
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h4 className="font-black text-zinc-100 uppercase italic text-sm tracking-tight">{item.name}</h4>
                        <button onClick={() => removeItem(item.id)} className="text-stone-600 hover:text-amber-500 transition-colors p-1">
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <p className="text-amber-400 text-xs font-bold mb-3">{formatCurrency(item.price)}</p>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center bg-zinc-950 border border-stone-800 rounded-xl p-1">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1.5 text-stone-500 hover:text-amber-500 transition-colors">
                            <Minus size={14} />
                          </button>
                          <span className="font-black text-zinc-100 w-8 text-center text-sm">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1.5 text-stone-500 hover:text-amber-500 transition-colors">
                            <Plus size={14} />
                          </button>
                        </div>
                        <span className="text-stone-500 text-xs font-bold ml-auto">{formatCurrency(item.price * item.quantity)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-6 py-8 border-t border-stone-800 bg-zinc-950">
                <div className="flex justify-between items-end mb-8">
                  <div className="flex flex-col">
                    <span className="text-stone-500 text-[10px] font-black uppercase tracking-widest mb-1">Total del Menú</span>
                    <span className="text-4xl font-black text-amber-500 italic tracking-tighter leading-none">{formatCurrency(getTotal())}</span>
                  </div>
                </div>
                
                <div className="flex flex-col gap-4">
                  <button
                    onClick={handleCheckout}
                    className="w-full bg-amber-500 text-zinc-950 py-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-amber-400 shadow-xl shadow-amber-900/40 transition-all active:scale-95"
                  >
                    <Send size={20} />
                    Pedir por WhatsApp
                  </button>
                  <button onClick={clearCart} className="text-stone-600 text-[10px] font-black uppercase hover:text-amber-500 transition-colors tracking-widest text-center">
                    Vaciar Plato
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FloatingCart;
