import React, { useState, useEffect } from 'react';
import { ShoppingCart, Dog, Cat, X, Plus, Minus, Trash2, ChevronLeft, Loader2, Settings, Lock, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Product {
  id: string;
  size: string;
  chest: string;
  weight: string;
  price: string;
}

interface CartItem extends Product {
  quantity: number;
  type: 'dogs' | 'cats';
  gender: 'Macho' | 'Fêmea';
}

interface OrderForm {
  name: string;
  cpf: string;
  phone: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  observations: string;
}

export default function App() {
  const [dogProducts, setDogProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('dogProducts');
    return saved ? JSON.parse(saved) : [
      { id: '01', size: '01', chest: '32cm', weight: '1-2kg', price: '19,80' },
      { id: '02', size: '02', chest: '34cm', weight: '2-3kg', price: '19,80' },
      { id: '03', size: '03', chest: '36cm', weight: '3-4kg', price: '19,80' },
      { id: '04', size: '04', chest: '38cm', weight: '5-6kg', price: '19,80' },
      { id: '05', size: '05', chest: '40cm', weight: '7-8kg', price: '19,80' },
      { id: '06', size: '06', chest: '42cm', weight: '9-10kg', price: '19,80' },
      { id: '07', size: '07', chest: '44cm', weight: '11-12kg', price: '19,80' },
      { id: '08', size: '08', chest: '46cm', weight: '13-14kg', price: '19,80' },
      { id: '09', size: '09', chest: '48cm', weight: '15-17kg', price: '19,80' },
      { id: '10', size: '10', chest: '56cm', weight: '18-20kg', price: '19,80' },
      { id: '11', size: '11', chest: '60cm', weight: '21-23kg', price: '19,80' },
      { id: '12', size: '12', chest: '64cm', weight: '24-26kg', price: '19,80' },
    ];
  });

  const [catProducts, setCatProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('catProducts');
    return saved ? JSON.parse(saved) : [
      { id: '00', size: '00', chest: '26cm', weight: '0.5-1kg', price: '19,80' },
      { id: '01', size: '01', chest: '28cm', weight: '1-2kg', price: '19,80' },
      { id: '02', size: '02', chest: '30cm', weight: '2-3kg', price: '19,80' },
      { id: '03', size: '03', chest: '32cm', weight: '3-4kg', price: '19,80' },
      { id: '04', size: '04', chest: '34cm', weight: '4-5kg', price: '19,80' },
      { id: '05', size: '05', chest: '36cm', weight: '5-6kg', price: '19,80' },
    ];
  });

  const [activeTab, setActiveTab] = useState<'dogs' | 'cats'>('dogs');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminCode, setAdminCode] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<{ product: Product; type: 'dogs' | 'cats' } | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('dogProducts', JSON.stringify(dogProducts));
  }, [dogProducts]);

  useEffect(() => {
    localStorage.setItem('catProducts', JSON.stringify(catProducts));
  }, [catProducts]);

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#painel') {
        setIsAdminOpen(true);
      }
    };

    handleHashChange(); // Check on mount
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const products = activeTab === 'dogs' ? dogProducts : catProducts;

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => acc + (parseFloat(item.price.replace(',', '.')) * item.quantity), 0);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleOpenModal = (product: Product) => {
    setSelectedProduct({ product, type: activeTab });
  };

  const handleAddToCart = (product: Product, type: 'dogs' | 'cats', quantity: number, gender: 'Macho' | 'Fêmea') => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id && item.type === type && item.gender === gender);
      if (existing) {
        return prev.map(item => 
          (item.id === product.id && item.type === type && item.gender === gender) 
            ? { ...item, quantity: item.quantity + quantity } 
            : item
        );
      }
      return [...prev, { ...product, type, quantity, gender }];
    });
    setNotification(`Roupa Cirúrgica para ${type === 'dogs' ? 'Cães' : 'Gatos'} ${gender} (Tamanho ${product.size}) foi adicionado ao seu pedido.`);
    setSelectedProduct(null);
  };

  const handleUpdateQuantity = (id: string, type: 'dogs' | 'cats', gender: 'Macho' | 'Fêmea', delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id && item.type === type && item.gender === gender) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const handleRemoveFromCart = (id: string, type: 'dogs' | 'cats', gender: 'Macho' | 'Fêmea') => {
    setCart(prev => prev.filter(item => !(item.id === id && item.type === type && item.gender === gender)));
  };

  const handleSendOrder = (form: OrderForm) => {
    const cartText = cart.map(item => 
      `- ${item.quantity}x Roupa Cirúrgica para ${item.type === 'dogs' ? 'Cães' : 'Gatos'} (Tamanho ${item.size}) (${item.gender}) - R$ ${item.price}`
    ).join('\n');

    const message = `Olá! Gostaria de fazer um pedido.\n\n` +
      `--- RESUMO DO PEDIDO ---\n` +
      `${cartText}\n\n` +
      `Subtotal: R$ ${subtotal.toFixed(2).replace('.', ',')}\n\n` +
      `--- DADOS PARA ENTREGA ---\n` +
      `Nome: ${form.name}\n` +
      `CPF: ${form.cpf}\n` +
      `Telefone: ${form.phone}\n` +
      `Endereço: ${form.street}, ${form.number}${form.complement ? ` - ${form.complement}` : ''}\n` +
      `Bairro: ${form.neighborhood}\n` +
      `Cidade/Estado: ${form.city}/${form.state}\n` +
      `CEP: ${form.cep}\n\n` +
      `Aguardo o retorno com o valor do frete. Obrigado(a)!`;

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/5521965517467?text=${encodedMessage}`, '_blank');
  };

  const handleAdminLogin = () => {
    if (adminCode === '#ADMPANELEST') {
      setIsAdminAuthenticated(true);
      setAdminCode('');
    } else {
      alert('Código de acesso incorreto');
    }
  };

  const handleAddProduct = (type: 'dogs' | 'cats', product: Product) => {
    if (type === 'dogs') {
      setDogProducts(prev => [...prev, product]);
    } else {
      setCatProducts(prev => [...prev, product]);
    }
  };

  const handleDeleteProduct = (type: 'dogs' | 'cats', id: string) => {
    if (type === 'dogs') {
      setDogProducts(prev => prev.filter(p => p.id !== id));
    } else {
      setCatProducts(prev => prev.filter(p => p.id !== id));
    }
  };

  const handleUpdatePrice = (type: 'dogs' | 'cats', id: string, newPrice: string) => {
    if (type === 'dogs') {
      setDogProducts(prev => prev.map(p => p.id === id ? { ...p, price: newPrice } : p));
    } else {
      setCatProducts(prev => prev.map(p => p.id === id ? { ...p, price: newPrice } : p));
    }
  };

  if (isAdminOpen) {
    return (
      <AdminPanel 
        isAuthenticated={isAdminAuthenticated}
        onLogin={handleAdminLogin}
        adminCode={adminCode}
        setAdminCode={setAdminCode}
        onBack={() => {
          setIsAdminOpen(false);
          setIsAdminAuthenticated(false);
          window.location.hash = '';
        }}
        dogProducts={dogProducts}
        catProducts={catProducts}
        onAdd={handleAddProduct}
        onDelete={handleDeleteProduct}
        onUpdatePrice={handleUpdatePrice}
      />
    );
  }

  if (isCheckoutOpen) {
    return <CheckoutForm onBack={() => setIsCheckoutOpen(false)} onSubmit={handleSendOrder} subtotal={subtotal} cartCount={cartCount} />;
  }

  if (isCartOpen) {
    return (
      <CartView 
        cart={cart} 
        onBack={() => setIsCartOpen(false)} 
        onUpdateQty={handleUpdateQuantity} 
        onRemove={handleRemoveFromCart}
        onCheckout={() => setIsCheckoutOpen(true)}
        subtotal={subtotal}
        cartCount={cartCount}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-900 selection:bg-blue-100">
      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-20 left-1/2 z-[100] w-[90%] max-w-md -translate-x-1/2 rounded-lg bg-white p-4 shadow-xl border-l-4 border-blue-500"
          >
            <p className="text-sm font-medium text-slate-800">{notification}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 flex items-center justify-between bg-white px-6 py-4 shadow-sm md:px-12">
        <div className="flex items-center gap-3">
          <img 
            src="https://i.postimg.cc/ZqSMdCTg/image.png" 
            alt="FS Moda Pet Logo" 
            className="h-10 w-10 rounded-full object-cover border border-slate-100"
            referrerPolicy="no-referrer"
          />
          <span className="text-lg font-bold tracking-tight text-slate-800">FS Moda Pet</span>
        </div>
        <div 
          onClick={() => setIsCartOpen(true)}
          className="relative cursor-pointer hover:opacity-80 transition-opacity"
        >
          <ShoppingCart className="h-6 w-6 text-slate-700" />
          {cartCount > 0 && (
            <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-[10px] font-bold text-white">
              {cartCount}
            </span>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <header className="mx-auto max-w-4xl px-6 py-12 text-center md:py-20">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-extrabold tracking-tight text-slate-900 md:text-5xl lg:text-6xl"
        >
          Catálogo de Roupas Cirúrgicas
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-4 text-lg text-slate-600 md:text-xl"
        >
          Cuidado e conforto para a recuperação do seu pet.
        </motion.p>
      </header>

      {/* Tabs */}
      <div className="mx-auto max-w-2xl px-6">
        <div className="flex gap-2 rounded-xl bg-white p-1.5 shadow-sm border border-slate-100">
          <button
            onClick={() => setActiveTab('dogs')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold transition-all ${
              activeTab === 'dogs' 
                ? 'bg-[#f0f7ff] text-blue-600 shadow-sm' 
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Dog className="h-5 w-5" />
            Cachorros
          </button>
          <button
            onClick={() => setActiveTab('cats')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold transition-all ${
              activeTab === 'cats' 
                ? 'bg-[#f0f7ff] text-blue-600 shadow-sm' 
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Cat className="h-5 w-5" />
            Gatos
          </button>
        </div>
      </div>

      {/* Product Grid */}
      <main className="mx-auto max-w-7xl px-6 py-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {products.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                type={activeTab} 
                onAdd={() => handleOpenModal(product)}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-12 text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-2">
            <img 
              src="https://i.postimg.cc/ZqSMdCTg/image.png" 
              alt="FS Moda Pet Logo" 
              className="h-8 w-8 rounded-full object-cover border border-slate-100"
              referrerPolicy="no-referrer"
            />
            <span className="font-bold text-slate-800">FS Moda Pet</span>
          </div>
          <p className="text-sm text-slate-500">
            © 2026 FS Moda Pet. Todos os direitos reservados.
          </p>
        </div>
      </footer>

      {/* Quantity Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <button 
                onClick={() => setSelectedProduct(null)}
                className="absolute right-4 top-4 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-6 w-6" />
              </button>

              <h2 className="text-xl font-bold text-slate-900">
                Roupa Cirúrgica para {selectedProduct.type === 'dogs' ? 'Cães' : 'Gatos'} (Tamanho {selectedProduct.product.size})
              </h2>

              <div className="mt-8 space-y-6">
                <div>
                  <label className="text-sm font-bold text-slate-700">Gênero</label>
                  <div className="mt-2 flex gap-4">
                    <label className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 p-4 cursor-pointer transition-all has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                      <input type="radio" name="modal-gender" value="Macho" defaultChecked className="hidden" />
                      <span className="font-semibold text-slate-700">Macho</span>
                    </label>
                    <label className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 p-4 cursor-pointer transition-all has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50">
                      <input type="radio" name="modal-gender" value="Fêmea" className="hidden" />
                      <span className="font-semibold text-slate-700">Fêmea</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-700">Quantidade</label>
                  <div className="mt-2">
                    <input 
                      type="number" 
                      defaultValue={1}
                      id="modal-qty"
                      min={1}
                      className="w-full rounded-xl border border-slate-200 p-4 text-lg font-bold focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <button 
                onClick={() => {
                  const qty = parseInt((document.getElementById('modal-qty') as HTMLInputElement).value) || 1;
                  const gender = (document.querySelector('input[name="modal-gender"]:checked') as HTMLInputElement).value as 'Macho' | 'Fêmea';
                  handleAddToCart(selectedProduct.product, selectedProduct.type, qty, gender);
                }}
                className="mt-8 w-full rounded-xl bg-blue-500 py-4 text-lg font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-600 active:scale-[0.98]"
              >
                Adicionar ao Pedido
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface ProductCardProps {
  key?: string;
  product: Product;
  type: 'dogs' | 'cats';
  onAdd: () => void;
}

function ProductCard({ product, type, onAdd }: ProductCardProps) {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all hover:shadow-md"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={type === 'dogs' ? 'https://i.postimg.cc/0QNZYSht/image.png' : 'https://i.postimg.cc/zfz4QV9C/image.png'}
          alt={`Roupa cirúrgica para ${type === 'dogs' ? 'cães' : 'gatos'}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        {/* Badge */}
        <div className="absolute right-3 top-3 rounded-full bg-blue-500/90 px-3 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
          Nº {product.size}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <h3 className="text-sm sm:text-lg font-bold leading-tight text-slate-900">
          Roupa Cirúrgica para {type === 'dogs' ? 'Cães' : 'Gatos'}
          <span className="block text-blue-600">(Tamanho {product.size})</span>
        </h3>
        <p className="mt-1 sm:mt-2 text-[10px] sm:text-sm leading-relaxed text-slate-500">
          Para peitoral de {product.chest} e peso entre {product.weight}.
        </p>
        
        <div className="mt-auto pt-3 sm:pt-5">
          <div className="flex items-baseline gap-0.5 sm:gap-1">
            <span className="text-[10px] sm:text-sm font-bold text-slate-900">R$</span>
            <span className="text-lg sm:text-2xl font-black text-slate-900">{product.price}</span>
          </div>
          <button 
            onClick={onAdd}
            className="mt-2 sm:mt-4 w-full rounded-lg sm:rounded-xl bg-[#93c5fd] py-2 sm:py-3 text-[10px] sm:text-sm font-bold text-blue-900 transition-all hover:bg-blue-300 active:scale-[0.98]"
          >
            Adicionar
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function CartView({ cart, onBack, onUpdateQty, onRemove, onCheckout, subtotal, cartCount }: { 
  cart: CartItem[]; 
  onBack: () => void; 
  onUpdateQty: (id: string, type: 'dogs' | 'cats', gender: 'Macho' | 'Fêmea', delta: number) => void;
  onRemove: (id: string, type: 'dogs' | 'cats', gender: 'Macho' | 'Fêmea') => void;
  onCheckout: () => void;
  subtotal: number;
  cartCount: number;
}) {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="sticky top-0 z-50 flex items-center justify-between bg-white px-6 py-4 border-b border-slate-100">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-600 font-semibold">
          <ChevronLeft className="h-6 w-6" />
          Voltar
        </button>
        <h1 className="text-lg font-bold text-slate-900">Meu Pedido</h1>
        <div className="w-16" />
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-4">
            <ShoppingCart className="h-16 w-16 opacity-20" />
            <p>Seu pedido está vazio</p>
          </div>
        ) : (
          <div className="space-y-6">
            {cart.map((item) => (
              <div key={`${item.type}-${item.id}-${item.gender}`} className="flex gap-4">
                <img 
                  src={item.type === 'dogs' ? 'https://i.postimg.cc/0QNZYSht/image.png' : 'https://i.postimg.cc/zfz4QV9C/image.png'}
                  className="h-20 w-20 rounded-xl object-cover bg-slate-100"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-slate-900 leading-tight">
                        Roupa Cirúrgica para {item.type === 'dogs' ? 'Cães' : 'Gatos'}
                      </h3>
                      <p className="text-sm text-slate-500">Tamanho: {item.size} | {item.gender}</p>
                      <p className="text-sm font-bold text-blue-600 mt-1">R$ {item.price}</p>
                    </div>
                    <button onClick={() => onRemove(item.id, item.type, item.gender)} className="text-slate-300 hover:text-red-500">
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center gap-4">
                    <div className="flex items-center rounded-lg border border-slate-200">
                      <button onClick={() => onUpdateQty(item.id, item.type, item.gender, -1)} className="p-2 text-slate-400 hover:text-slate-600">
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center font-bold text-slate-900">{item.quantity}</span>
                      <button onClick={() => onUpdateQty(item.id, item.type, item.gender, 1)} className="p-2 text-slate-400 hover:text-slate-600">
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-sm font-bold text-slate-900">
                      R$ {(parseFloat(item.price.replace(',', '.')) * item.quantity).toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-100 p-6 bg-slate-50">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-slate-500">Total de Itens</span>
          <span className="font-bold text-slate-900">{cartCount}</span>
        </div>
        <div className="flex justify-between items-center mb-6">
          <span className="text-lg font-bold text-slate-900">Subtotal</span>
          <span className="text-2xl font-black text-slate-900">R$ {subtotal.toFixed(2).replace('.', ',')}</span>
        </div>
        <p className="text-[10px] text-slate-400 text-center mb-6">
          O valor do frete será calculado e informado posteriormente pelo WhatsApp.
        </p>
        <button 
          disabled={cart.length === 0}
          onClick={onCheckout}
          className="w-full rounded-xl bg-blue-500 py-4 text-lg font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-600 active:scale-[0.98] disabled:opacity-50 disabled:shadow-none"
        >
          Finalizar Pedido
        </button>
      </footer>
    </div>
  );
}

function CheckoutForm({ onBack, onSubmit, subtotal, cartCount }: { 
  onBack: () => void; 
  onSubmit: (form: OrderForm) => void;
  subtotal: number;
  cartCount: number;
}) {
  const [form, setForm] = useState<OrderForm>({
    name: '',
    cpf: '',
    phone: '',
    cep: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
    observations: ''
  });

  const [loadingCep, setLoadingCep] = useState(false);

  useEffect(() => {
    const cep = form.cep.replace(/\D/g, '');
    if (cep.length === 8) {
      const fetchCep = async () => {
        setLoadingCep(true);
        try {
          const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
          const data = await response.json();
          if (!data.erro) {
            setForm(prev => ({
              ...prev,
              street: data.logradouro || prev.street,
              neighborhood: data.bairro || prev.neighborhood,
              city: data.localidade || prev.city,
              state: data.uf || prev.state
            }));
          }
        } catch (error) {
          console.error("Erro ao buscar CEP:", error);
        } finally {
          setLoadingCep(false);
        }
      };
      fetchCep();
    }
  }, [form.cep]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === 'cep') {
      const numericValue = value.replace(/\D/g, '');
      let formattedValue = numericValue;
      if (numericValue.length > 5) {
        formattedValue = `${numericValue.slice(0, 5)}-${numericValue.slice(5, 8)}`;
      }
      setForm(prev => ({ ...prev, [name]: formattedValue }));
      return;
    }

    setForm(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="sticky top-0 z-50 flex items-center justify-between bg-white px-6 py-4 border-b border-slate-100">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-600 font-semibold">
          <ChevronLeft className="h-6 w-6" />
          Voltar
        </button>
        <h1 className="text-lg font-bold text-slate-900">Informações para o Pedido</h1>
        <div className="w-16" />
      </header>

      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-bold text-slate-700">Nome Completo</label>
            <input 
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Seu nome completo"
              className="w-full rounded-xl border border-slate-200 p-4 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-bold text-slate-700">CPF</label>
            <input 
              name="cpf"
              value={form.cpf}
              onChange={handleChange}
              placeholder="000.000.000-00"
              className="w-full rounded-xl border border-slate-200 p-4 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-bold text-slate-700">Nº de Telefone (WhatsApp)</label>
            <input 
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="(XX) XXXXX-XXXX"
              className="w-full rounded-xl border border-slate-200 p-4 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-bold text-slate-700">CEP</label>
            <div className="relative">
              <input 
                name="cep"
                value={form.cep}
                onChange={handleChange}
                placeholder="00000-000"
                maxLength={9}
                className="w-full rounded-xl border border-slate-200 p-4 focus:border-blue-500 focus:outline-none"
              />
              {loadingCep && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                </div>
              )}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 space-y-1">
              <label className="text-sm font-bold text-slate-700">Rua</label>
              <input 
                name="street"
                value={form.street}
                onChange={handleChange}
                placeholder="Sua rua"
                className="w-full rounded-xl border border-slate-200 p-4 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-bold text-slate-700">Número</label>
              <input 
                name="number"
                value={form.number}
                onChange={handleChange}
                placeholder="Nº"
                className="w-full rounded-xl border border-slate-200 p-4 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-bold text-slate-700">Complemento</label>
            <input 
              name="complement"
              value={form.complement}
              onChange={handleChange}
              placeholder="Apto, bloco, etc."
              className="w-full rounded-xl border border-slate-200 p-4 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-bold text-slate-700">Bairro</label>
            <input 
              name="neighborhood"
              value={form.neighborhood}
              onChange={handleChange}
              placeholder="Seu bairro"
              className="w-full rounded-xl border border-slate-200 p-4 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-bold text-slate-700">Cidade</label>
              <input 
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="Sua cidade"
                className="w-full rounded-xl border border-slate-200 p-4 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-bold text-slate-700">Estado</label>
              <input 
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="UF"
                className="w-full rounded-xl border border-slate-200 p-4 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-bold text-slate-700">Observações Adicionais</label>
            <textarea 
              name="observations"
              value={form.observations}
              onChange={handleChange}
              placeholder="Alguma observação sobre o pedido?"
              rows={3}
              className="w-full rounded-xl border border-slate-200 p-4 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-100 p-6 bg-slate-50">
        <p className="text-[10px] text-slate-400 text-center mb-6">
          *O valor do frete será calculado e informado posteriormente pelo WhatsApp.
        </p>
        <button 
          onClick={() => onSubmit(form)}
          className="w-full rounded-xl bg-blue-500 py-4 text-lg font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-600 active:scale-[0.98]"
        >
          Enviar via WhatsApp
        </button>
      </footer>
    </div>
  );
}

function AdminPanel({ 
  isAuthenticated, 
  onLogin, 
  adminCode, 
  setAdminCode, 
  onBack, 
  dogProducts, 
  catProducts,
  onAdd,
  onDelete,
  onUpdatePrice
}: {
  isAuthenticated: boolean;
  onLogin: () => void;
  adminCode: string;
  setAdminCode: (val: string) => void;
  onBack: () => void;
  dogProducts: Product[];
  catProducts: Product[];
  onAdd: (type: 'dogs' | 'cats', product: Product) => void;
  onDelete: (type: 'dogs' | 'cats', id: string) => void;
  onUpdatePrice: (type: 'dogs' | 'cats', id: string, newPrice: string) => void;
}) {
  const [activeTab, setActiveTab] = useState<'dogs' | 'cats'>('dogs');
  const [newProduct, setNewProduct] = useState<Product>({
    id: '',
    size: '',
    chest: '',
    weight: '',
    price: ''
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-slate-100"
        >
          <div className="flex flex-col items-center gap-4 mb-8">
            <div className="h-16 w-16 bg-blue-50 rounded-full flex items-center justify-center">
              <Lock className="h-8 w-8 text-blue-500" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Acesso Restrito</h1>
            <p className="text-slate-500 text-center text-sm">Insira o código de acesso para gerenciar o catálogo.</p>
          </div>

          <div className="space-y-4">
            <input 
              type="password"
              value={adminCode}
              onChange={(e) => setAdminCode(e.target.value)}
              placeholder="Código de acesso"
              className="w-full rounded-xl border border-slate-200 p-4 text-center text-lg tracking-widest focus:border-blue-500 focus:outline-none"
            />
            <button 
              onClick={onLogin}
              className="w-full rounded-xl bg-blue-500 py-4 text-lg font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-600 active:scale-[0.98]"
            >
              Entrar no Painel
            </button>
            <button 
              onClick={onBack}
              className="w-full py-2 text-sm font-semibold text-slate-400 hover:text-slate-600 transition-colors"
            >
              Voltar para a Loja
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const products = activeTab === 'dogs' ? dogProducts : catProducts;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-50 flex items-center justify-between bg-white px-6 py-4 border-b border-slate-100">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-600 font-semibold">
          <ChevronLeft className="h-6 w-6" />
          Sair do Painel
        </button>
        <h1 className="text-lg font-bold text-slate-900">Painel Administrativo</h1>
        <div className="w-16" />
      </header>

      <main className="flex-1 p-6 max-w-4xl mx-auto w-full space-y-8">
        {/* Tabs */}
        <div className="flex gap-2 rounded-xl bg-white p-1.5 shadow-sm border border-slate-100">
          <button
            onClick={() => setActiveTab('dogs')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold transition-all ${
              activeTab === 'dogs' 
                ? 'bg-blue-50 text-blue-600 shadow-sm' 
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Dog className="h-5 w-5" />
            Cachorros
          </button>
          <button
            onClick={() => setActiveTab('cats')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold transition-all ${
              activeTab === 'cats' 
                ? 'bg-blue-50 text-blue-600 shadow-sm' 
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Cat className="h-5 w-5" />
            Gatos
          </button>
        </div>

        {/* Add Product Form */}
        <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Plus className="h-5 w-5 text-blue-500" />
            Adicionar Novo Tamanho ({activeTab === 'dogs' ? 'Cães' : 'Gatos'})
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">ID/Nº</label>
              <input 
                value={newProduct.id}
                onChange={(e) => setNewProduct(prev => ({ ...prev, id: e.target.value, size: e.target.value }))}
                placeholder="Ex: 13"
                className="w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Peitoral</label>
              <input 
                value={newProduct.chest}
                onChange={(e) => setNewProduct(prev => ({ ...prev, chest: e.target.value }))}
                placeholder="Ex: 68cm"
                className="w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Peso</label>
              <input 
                value={newProduct.weight}
                onChange={(e) => setNewProduct(prev => ({ ...prev, weight: e.target.value }))}
                placeholder="Ex: 27-30kg"
                className="w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Preço (R$)</label>
              <input 
                value={newProduct.price}
                onChange={(e) => setNewProduct(prev => ({ ...prev, price: e.target.value }))}
                placeholder="Ex: 25,00"
                className="w-full rounded-lg border border-slate-200 p-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="flex items-end">
              <button 
                onClick={() => {
                  if (!newProduct.id || !newProduct.price) return;
                  onAdd(activeTab, newProduct);
                  setNewProduct({ id: '', size: '', chest: '', weight: '', price: '' });
                }}
                className="w-full rounded-lg bg-blue-500 py-2 text-sm font-bold text-white hover:bg-blue-600 transition-colors"
              >
                Adicionar
              </button>
            </div>
          </div>
        </section>

        {/* Product List */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Tamanho</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Peitoral</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Peso</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Preço</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900">Nº {product.size}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{product.chest}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{product.weight}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-400">R$</span>
                        <input 
                          type="text"
                          defaultValue={product.price}
                          onBlur={(e) => onUpdatePrice(activeTab, product.id, e.target.value)}
                          className="w-20 rounded border border-slate-200 p-1 text-sm font-bold text-slate-900 focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => onDelete(activeTab, product.id)}
                        className="text-slate-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
