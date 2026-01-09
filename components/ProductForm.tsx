
import React, { useState, useEffect } from 'react';
import { collection, addDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Category, Product } from '../types';
import { X, Save, Loader2, Image as ImageIcon } from 'lucide-react';

interface ProductFormProps {
  onClose: () => void;
  onSuccess: () => void;
  editingProduct?: Product | null;
}

const ProductForm: React.FC<ProductFormProps> = ({ onClose, onSuccess, editingProduct }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'pizzas' as Category,
    imageUrl: '',
    isAvailable: true
  });

  useEffect(() => {
    if (editingProduct) {
      setFormData({
        name: editingProduct.name,
        description: editingProduct.description,
        price: editingProduct.price.toString(),
        category: editingProduct.category,
        imageUrl: editingProduct.imageUrl,
        isAvailable: editingProduct.isAvailable
      });
    }
  }, [editingProduct]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const productData = {
        ...formData,
        price: Number(formData.price),
        updatedAt: new Date().toISOString()
      };

      if (editingProduct) {
        const docRef = doc(db, 'products', editingProduct.id);
        await updateDoc(docRef, productData);
      } else {
        await addDoc(collection(db, 'products'), {
          ...productData,
          createdAt: new Date().toISOString()
        });
      }
      
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error al procesar producto:", error);
      alert("Error en la receta.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/90 backdrop-blur-xl">
      <div className="bg-zinc-900 w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-stone-800">
        <div className="p-8 border-b border-stone-800 flex justify-between items-center bg-zinc-950">
          <div>
            <h2 className="text-2xl font-black text-zinc-100 uppercase italic tracking-tighter">
              {editingProduct ? 'Editar' : 'Crear'} <span className="text-amber-500">Maestra</span>
            </h2>
            <p className="text-stone-500 text-[10px] font-black uppercase tracking-widest mt-1">Recetario HolyPizza</p>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-zinc-800 rounded-full transition-colors text-stone-500">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} id="product-form" className="p-8 overflow-y-auto space-y-6 no-scrollbar bg-gradient-to-b from-zinc-900 to-zinc-950">
          <div className="space-y-5">
            <div>
              <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">Nombre del Plato</label>
              <input
                required
                type="text"
                className="w-full px-5 py-4 rounded-2xl bg-zinc-950 border border-stone-800 text-zinc-100 focus:border-amber-500 outline-none transition-all font-bold placeholder:text-stone-700"
                placeholder="Ej: Margherita al Forno"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">Precio (ARS)</label>
                <input
                  required
                  type="number"
                  className="w-full px-5 py-4 rounded-2xl bg-zinc-950 border border-stone-800 text-amber-400 focus:border-amber-500 outline-none transition-all font-black"
                  placeholder="0.00"
                  value={formData.price}
                  onChange={e => setFormData({...formData, price: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">Categoría</label>
                <select
                  className="w-full px-5 py-4 rounded-2xl bg-zinc-950 border border-stone-800 text-zinc-100 focus:border-amber-500 outline-none transition-all font-bold appearance-none cursor-pointer"
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value as Category})}
                >
                  <option value="pizzas">Pizzas</option>
                  <option value="tortas">Tortas</option>
                  <option value="bebidas">Bebidas</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">Ingredientes Clave</label>
              <textarea
                required
                rows={3}
                className="w-full px-5 py-4 rounded-2xl bg-zinc-950 border border-stone-800 text-stone-400 focus:border-amber-500 outline-none transition-all font-medium italic resize-none"
                placeholder="Masa madre, pomodoro italiano..."
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2">Imagen Representativa</label>
              <div className="relative">
                <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-700" size={18} />
                <input
                  required
                  type="url"
                  className="w-full pl-12 pr-5 py-4 rounded-2xl bg-zinc-950 border border-stone-800 text-stone-400 focus:border-amber-500 outline-none transition-all font-mono text-[10px]"
                  placeholder="https://..."
                  value={formData.imageUrl}
                  onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                />
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-zinc-950/50 rounded-2xl border border-stone-800">
              <div className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer"
                  checked={formData.isAvailable}
                  onChange={e => setFormData({...formData, isAvailable: e.target.checked})}
                />
                <div className="w-11 h-6 bg-stone-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-stone-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500 peer-checked:after:bg-zinc-950"></div>
              </div>
              <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest">Disponible para hoy</span>
            </div>
          </div>
        </form>

        <div className="p-8 border-t border-stone-800 bg-zinc-950">
          <button
            type="submit"
            form="product-form"
            disabled={loading}
            className="w-full bg-amber-500 text-zinc-950 py-5 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-amber-400 transition-all shadow-xl shadow-amber-900/10 disabled:opacity-50 active:scale-95"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Save size={20} />}
            {loading ? 'Horneando...' : (editingProduct ? 'Actualizar Receta' : 'Publicar en Menú')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductForm;
