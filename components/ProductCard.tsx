
import React from 'react';
import { Product } from '../types';
import { useCartStore } from '../lib/cartStore';
import { formatCurrency } from '../lib/utils';
import { ShoppingBag } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <div className="group bg-zinc-900 rounded-3xl overflow-hidden flex flex-col border border-stone-800 hover:border-amber-500/30 transition-all shadow-xl hover:shadow-amber-900/5">
      <div className="relative h-56 w-full overflow-hidden bg-stone-800">
        <img 
          src={product.imageUrl || 'https://picsum.photos/400/300'} 
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out mix-blend-lighten opacity-90"
        />
        <div className="absolute top-4 right-4 bg-zinc-950/80 backdrop-blur-md px-3 py-1.5 rounded-2xl text-sm font-black text-amber-400 border border-stone-800 shadow-xl">
          {formatCurrency(product.price)}
        </div>
        {!product.isAvailable && (
          <div className="absolute inset-0 bg-zinc-950/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-amber-200 text-zinc-900 px-4 py-1.5 rounded-xl font-black uppercase text-xs tracking-widest transform -rotate-12 shadow-2xl">Horno Frío</span>
          </div>
        )}
      </div>
      
      <div className="p-6 flex flex-col flex-grow bg-gradient-to-b from-zinc-900 to-zinc-950">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-black text-xl text-zinc-100 uppercase italic leading-tight tracking-tight group-hover:text-amber-400 transition-colors">{product.name}</h3>
        </div>
        <p className="text-stone-500 text-sm mb-6 line-clamp-2 flex-grow leading-relaxed font-medium italic">
          {product.description}
        </p>
        
        <button
          onClick={() => addItem(product)}
          disabled={!product.isAvailable}
          className={`mt-auto flex items-center justify-center gap-3 w-full py-4 rounded-2xl font-black uppercase tracking-tighter transition-all ${
            product.isAvailable 
              ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400 active:scale-95 shadow-lg shadow-amber-900/10' 
              : 'bg-zinc-800 text-stone-600 cursor-not-allowed opacity-50 border border-stone-700'
          }`}
        >
          <ShoppingBag size={18} />
          {product.isAvailable ? 'Pedir Ahora' : 'Agotado'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
