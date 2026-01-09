
import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { onAuthStateChanged, signOut, signInWithEmailAndPassword } from 'firebase/auth';
import { db, auth } from './lib/firebase';
import { Product } from './types';
import ProductCard from './components/ProductCard';
import FloatingCart from './components/FloatingCart';
import ProductForm from './components/ProductForm';
import { Flame, LayoutDashboard, Loader2, Plus, AlertCircle, RefreshCw, Pencil, Trash2, Eye, EyeOff, Store, Lock, LogOut } from 'lucide-react';
import { formatCurrency } from './lib/utils';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'shop' | 'admin'>('shop');
  const [filter, setFilter] = useState<string>('todos');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Auth state
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const q = query(collection(db, 'products'), orderBy('category'));
      const querySnapshot = await getDocs(q);
      const productsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as object)
      })) as Product[];
      
      setProducts(productsData);
    } catch (err: any) {
      console.error("Error fetching products:", err);
      setError(err.message || "Error al conectar con la cocina");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    try {
      await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
    } catch (err: any) {
      setLoginError("Credenciales inválidas para este horno.");
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setActiveTab('shop');
  };

  const handleDelete = async (productId: string, productName: string) => {
    if (window.confirm(`¿Eliminar "${productName}" del menú sagrado?`)) {
      try {
        await deleteDoc(doc(db, 'products', productId));
        setProducts(prev => prev.filter(p => p.id !== productId));
      } catch (err) {
        alert("Error al eliminar.");
      }
    }
  };

  const toggleAvailability = async (product: Product) => {
    try {
      const docRef = doc(db, 'products', product.id);
      await updateDoc(docRef, { isAvailable: !product.isAvailable });
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, isAvailable: !p.isAvailable } : p));
    } catch (err) {
      alert("Error de stock.");
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const categories = ['todos', 'pizzas', 'tortas', 'bebidas'];
  const filteredProducts = filter === 'todos' 
    ? products 
    : products.filter(p => p.category === filter);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Loader2 className="animate-spin text-amber-500" size={48} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-20 sm:pb-0 bg-zinc-950 text-stone-100">
      <header className="bg-zinc-900/80 backdrop-blur-md border-b border-stone-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-amber-500 p-2 rounded-lg shadow-lg shadow-amber-900/20">
              <Flame className="text-zinc-950" size={20} />
            </div>
            <h1 className="text-xl font-black tracking-tighter uppercase italic">
              Holy<span className="text-amber-500">Pizza</span>
            </h1>
          </div>
          
          <nav className="flex gap-1 bg-zinc-800 p-1 rounded-xl border border-stone-800">
            <button 
              onClick={() => setActiveTab('shop')}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'shop' ? 'bg-amber-500 text-zinc-950 shadow-sm' : 'text-stone-400 hover:text-stone-200'}`}
            >
              Menú
            </button>
            <button 
              onClick={() => setActiveTab('admin')}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'admin' ? 'bg-amber-500 text-zinc-950 shadow-sm' : 'text-stone-400 hover:text-stone-200'}`}
            >
              Cocinero
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="animate-spin text-amber-500" size={48} />
            <p className="text-amber-200/60 font-medium italic">Preparando el fuego de leña...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <AlertCircle className="text-amber-500 mb-4" size={48} />
            <h3 className="text-xl font-bold mb-2">Error en el pedido</h3>
            <p className="text-stone-500 max-w-sm mb-6">{error}</p>
            <button onClick={fetchProducts} className="flex items-center gap-2 bg-amber-500 text-zinc-950 px-6 py-2 rounded-xl font-bold">
              <RefreshCw size={18} /> Reintentar
            </button>
          </div>
        ) : activeTab === 'shop' ? (
          <div className="space-y-8">
             {products.length === 0 ? (
                <div className="text-center py-20 border-2 border-dashed border-stone-800 rounded-3xl">
                  <p className="text-stone-500 font-medium">Nuestros maestros pizzeros están preparando el menú.</p>
                </div>
             ) : (
               <>
                <div className="relative rounded-3xl overflow-hidden bg-zinc-900 h-56 sm:h-72 flex items-center px-8 sm:px-12 shadow-2xl border border-stone-800">
                  <div className="relative z-10 max-w-md">
                    <span className="inline-block bg-amber-500 text-zinc-950 text-[10px] font-black px-2 py-0.5 rounded uppercase mb-4 tracking-widest">Leña Real</span>
                    <h2 className="text-4xl sm:text-5xl font-black text-zinc-100 mb-2 leading-tight uppercase italic">El Toque <br/><span className="text-amber-400">Artesanal.</span></h2>
                    <p className="text-stone-400 font-medium italic">Pizzas y Tortas de fermentación lenta.</p>
                  </div>
                  <img src="https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?auto=format&fit=crop&q=80&w=800" className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-luminosity" alt="Pizza" />
                  <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/60 to-transparent" />
                </div>

                <div className="flex overflow-x-auto gap-3 pb-2 no-scrollbar sticky top-20 bg-zinc-950/80 backdrop-blur-md z-20 py-4">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setFilter(cat)}
                      className={`whitespace-nowrap px-8 py-3 rounded-2xl text-xs font-black capitalize transition-all border-2 ${
                        filter === cat ? 'bg-amber-500 text-zinc-950 border-amber-500 shadow-xl shadow-amber-900/10' : 'bg-zinc-900 text-stone-400 border-stone-800 hover:border-stone-600'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
               </>
             )}
          </div>
        ) : !user ? (
          <div className="max-w-md mx-auto py-20 px-4">
            <div className="bg-zinc-900 border border-stone-800 rounded-[2.5rem] p-8 shadow-2xl">
              <div className="text-center mb-8">
                <div className="bg-amber-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-500/20">
                  <Lock className="text-amber-500" size={28} />
                </div>
                <h2 className="text-2xl font-black uppercase italic tracking-tighter">Acceso Restringido</h2>
                <p className="text-stone-500 text-sm font-medium mt-1">Solo administradores de HolyPizza.</p>
              </div>
              
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2 ml-1">Email</label>
                  <input 
                    type="email" 
                    required
                    className="w-full px-5 py-4 rounded-2xl bg-zinc-950 border border-stone-800 text-zinc-100 focus:border-amber-500 outline-none transition-all font-bold"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-stone-500 uppercase tracking-widest mb-2 ml-1">Contraseña</label>
                  <input 
                    type="password" 
                    required
                    className="w-full px-5 py-4 rounded-2xl bg-zinc-950 border border-stone-800 text-zinc-100 focus:border-amber-500 outline-none transition-all font-bold"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                  />
                </div>
                {loginError && <p className="text-red-500 text-[10px] font-black uppercase text-center mt-2">{loginError}</p>}
                <button 
                  type="submit"
                  className="w-full bg-amber-500 text-zinc-950 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-amber-400 transition-all shadow-xl shadow-amber-900/10 mt-6 active:scale-95"
                >
                  Abrir Horno
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-black uppercase italic text-amber-500">Gestión de Menú</h2>
                <div className="flex items-center gap-3 mt-1">
                  <p className="text-stone-500 font-medium">Control maestro HolyPizza</p>
                  <span className="w-1 h-1 bg-stone-700 rounded-full"></span>
                  <button onClick={handleLogout} className="text-amber-500/50 hover:text-amber-500 text-[10px] font-black uppercase tracking-widest flex items-center gap-1 transition-colors">
                    <LogOut size={12} /> Salir
                  </button>
                </div>
              </div>
              <button 
                onClick={() => setIsFormOpen(true)}
                className="bg-amber-500 text-zinc-950 px-6 py-3 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-amber-400 transition-all shadow-xl shadow-amber-900/20 uppercase tracking-tighter"
              >
                <Plus size={20} />
                Nuevo Plato
              </button>
            </div>

            <div className="bg-zinc-900 border border-stone-800 rounded-3xl overflow-hidden shadow-2xl overflow-x-auto">
              <table className="w-full text-left min-w-[700px]">
                <thead className="bg-zinc-950 border-b border-stone-800">
                  <tr>
                    <th className="px-6 py-5 text-[10px] font-black text-stone-500 uppercase tracking-widest">Producto</th>
                    <th className="px-6 py-5 text-[10px] font-black text-stone-500 uppercase tracking-widest">Categoría</th>
                    <th className="px-6 py-5 text-[10px] font-black text-stone-500 uppercase tracking-widest">Precio</th>
                    <th className="px-6 py-5 text-[10px] font-black text-stone-500 uppercase tracking-widest">Estado</th>
                    <th className="px-6 py-5 text-[10px] font-black text-stone-500 uppercase tracking-widest text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-amber-900/5 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <img src={p.imageUrl} className="w-14 h-14 rounded-2xl object-cover bg-zinc-800 border border-stone-700" alt={p.name} />
                          <div>
                            <div className="font-bold text-zinc-100 leading-tight">{p.name}</div>
                            <div className="text-xs text-stone-500 mt-1 line-clamp-1 italic">{p.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4"><span className="px-3 py-1 bg-zinc-800 border border-stone-700 rounded-lg text-amber-200 text-[10px] font-black uppercase">{p.category}</span></td>
                      <td className="px-6 py-4 font-black text-amber-400">{formatCurrency(p.price)}</td>
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => toggleAvailability(p)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase transition-all ${
                            p.isAvailable ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' : 'bg-stone-800 text-stone-500 border border-stone-700'
                          }`}
                        >
                          {p.isAvailable ? <Eye size={12} /> : <EyeOff size={12} />}
                          {p.isAvailable ? 'En Lista' : 'Agotado'}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => handleEdit(p)}
                            className="p-2.5 text-stone-500 hover:text-amber-400 hover:bg-stone-800 rounded-xl transition-all"
                          >
                            <Pencil size={18} />
                          </button>
                          <button 
                            onClick={() => handleDelete(p.id, p.name)}
                            className="p-2.5 text-stone-500 hover:text-amber-600 hover:bg-stone-800 rounded-xl transition-all"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {activeTab === 'shop' && <FloatingCart />}
      
      {isFormOpen && (
        <ProductForm 
          onClose={() => {
            setIsFormOpen(false);
            setEditingProduct(null);
          }} 
          onSuccess={fetchProducts}
          editingProduct={editingProduct}
        />
      )}

      <div className="fixed bottom-0 left-0 right-0 sm:hidden bg-zinc-900/90 backdrop-blur-xl border-t border-stone-800 h-16 flex items-center justify-around z-40">
         <button onClick={() => setActiveTab('shop')} className={`flex flex-col items-center gap-1 ${activeTab === 'shop' ? 'text-amber-500' : 'text-stone-500'}`}>
            <Store size={20} />
            <span className="text-[10px] font-black uppercase">Menú</span>
         </button>
         <button onClick={() => setActiveTab('admin')} className={`flex flex-col items-center gap-1 ${activeTab === 'admin' ? 'text-amber-500' : 'text-stone-500'}`}>
            <LayoutDashboard size={20} />
            <span className="text-[10px] font-black uppercase">Admin</span>
         </button>
      </div>
    </div>
  );
};

export default App;
