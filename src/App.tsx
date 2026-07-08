import React, { useState, useEffect } from "react";
import { 
  Sparkles, ShoppingCart, ShieldAlert, Send, MapPin, Phone, 
  Instagram, Facebook, X, Trash2, Tag, Percent, 
  ShoppingBag, Star, HelpCircle, CheckCircle, ChevronRight
} from "lucide-react";
import { Product, Brand, Order, Client, Coupon, ScraperLog } from "./types";
import Catalog from "./components/Catalog";
import ProductDetail from "./components/ProductDetail";
import AdminPanel from "./components/AdminPanel";
import CheckoutModal from "./components/CheckoutModal";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Database States
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [scraperLogs, setScraperLogs] = useState<ScraperLog[]>([]);
  const [loading, setLoading] = useState(true);

  // App UI Navigation States
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Admin Auth States
  const [adminToken, setAdminToken] = useState<string | null>(localStorage.getItem("admin_token"));
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Cart States
  const [cart, setCart] = useState<{ product: Product; selectedFlavor: string; quantity: number }[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [activeCoupon, setActiveCoupon] = useState<Coupon | null>(null);

  // Load database data from API on start and sync periodically
  const fetchAllData = async (customToken?: string | null) => {
    try {
      setLoading(true);
      const token = customToken !== undefined ? customToken : adminToken;
      
      const publicFetches = [
        fetch("/api/products").then(r => r.json()),
        fetch("/api/brands").then(r => r.json()),
        fetch("/api/coupons").then(r => r.json())
      ];
      
      const [pRes, bRes, cpRes] = await Promise.all(publicFetches);
      setProducts(pRes);
      setBrands(bRes);
      setCoupons(cpRes);

      if (token) {
        const headers = { "Authorization": `Bearer ${token}` };
        const [oRes, cRes, sRes] = await Promise.all([
          fetch("/api/orders", { headers }).then(r => r.json()),
          fetch("/api/clients", { headers }).then(r => r.json()),
          fetch("/api/scraper/logs", { headers }).then(r => r.json())
        ]);
        setOrders(oRes);
        setClients(cRes);
        setScraperLogs(sRes);
      } else {
        setOrders([]);
        setClients([]);
        setScraperLogs([]);
      }
    } catch (err) {
      console.error("Failed to load backend data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: loginPassword })
      });
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem("admin_token", data.token);
        setAdminToken(data.token);
        setShowLoginModal(false);
        setLoginPassword("");
        setIsAdminOpen(true);
        fetchAllData(data.token);
      } else {
        const data = await response.json();
        setLoginError(data.error || "Senha incorreta!");
      }
    } catch (err) {
      console.error(err);
      setLoginError("Erro ao tentar conectar com o servidor.");
    }
  };

  const handleAdminLogout = () => {
    localStorage.removeItem("admin_token");
    setAdminToken(null);
    setIsAdminOpen(false);
    fetchAllData(null);
  };

  // Cart Actions
  const addToCart = (product: Product, flavor: string, quantity: number) => {
    setCart(prevCart => {
      const existingIndex = prevCart.findIndex(
        item => item.product.id === product.id && item.selectedFlavor === flavor
      );
      if (existingIndex !== -1) {
        const newCart = [...prevCart];
        newCart[existingIndex].quantity += quantity;
        return newCart;
      } else {
        return [...prevCart, { product, selectedFlavor: flavor, quantity }];
      }
    });
    setIsCartOpen(true);
    setSelectedProduct(null); // close product detail modal if open
  };

  const updateCartQuantity = (productId: string, flavor: string, amount: number) => {
    setCart(prevCart => 
      prevCart.map(item => {
        if (item.product.id === productId && item.selectedFlavor === flavor) {
          return { ...item, quantity: Math.max(1, item.quantity + amount) };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId: string, flavor: string) => {
    setCart(prevCart => prevCart.filter(item => !(item.product.id === productId && item.selectedFlavor === flavor)));
  };

  const handleApplyCoupon = () => {
    if (!couponCode) return;
    const found = coupons.find(c => c.code.toUpperCase() === couponCode.trim().toUpperCase() && c.active);
    if (found) {
      const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
      if (found.minOrderValue && cartSubtotal < found.minOrderValue) {
        alert(`Este cupom requer um valor mínimo de compra de R$ ${found.minOrderValue.toFixed(2)}`);
        return;
      }
      setActiveCoupon(found);
      alert(`Cupom ${found.code} aplicado com sucesso!`);
    } else {
      alert("Cupom inválido ou expirado.");
    }
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  let couponDiscountValue = 0;
  if (activeCoupon) {
    if (activeCoupon.discountType === "percentage") {
      couponDiscountValue = (cartSubtotal * activeCoupon.discountValue) / 100;
    } else {
      couponDiscountValue = activeCoupon.discountValue;
    }
  }
  const cartTotal = Math.max(0, cartSubtotal - couponDiscountValue);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 selection:bg-amber-500 selection:text-neutral-950 pb-12">
      {/* Top Notification Bar */}
      <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-neutral-950 py-1.5 px-4 text-center text-[11px] font-bold tracking-wide uppercase shadow-inner flex justify-center items-center gap-1">
        <Sparkles className="w-3.5 h-3.5 animate-pulse" />
        Entrega rápida para Sinop - Mato Grosso • Peça agora via WhatsApp (66) 99716-1155
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-neutral-950/90 backdrop-blur-md border-b border-neutral-900/80 px-4 md:px-8 py-4 flex justify-between items-center max-w-7xl mx-auto">
        <div 
          onClick={() => setIsAdminOpen(false)} 
          className="flex items-center gap-2.5 cursor-pointer"
        >
          {/* Visual Logo Integration representation */}
          <div className="w-10 h-10 border border-amber-500/30 rounded-xl bg-neutral-900 flex items-center justify-center p-1.5 shadow-md">
            {/* Custom vector representation of Mix Vapor smoking shield */}
            <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-amber-500" strokeWidth="6">
              <path d="M 50 10 L 90 50 L 50 90 L 10 50 Z" />
              <path d="M 50 25 L 75 50 L 50 75 L 25 50 Z" strokeWidth="4" opacity="0.6"/>
              <path d="M 40 50 Q 50 35 45 30 T 55 20" strokeWidth="4" strokeLinecap="round" />
              <path d="M 55 55 Q 65 40 60 35 T 70 25" strokeWidth="3" strokeLinecap="round" opacity="0.8"/>
            </svg>
          </div>
          <div>
            <h1 className="font-display font-extrabold text-white text-base md:text-lg tracking-tight leading-none">
              MIX VAPOR
            </h1>
            <span className="text-[9px] uppercase tracking-widest text-amber-500 font-bold block mt-0.5 font-display">
              ✦ TABACARIA ✦
            </span>
          </div>
        </div>

        {/* Header navigation & contact */}
        <div className="hidden lg:flex items-center gap-6 text-xs text-neutral-400">
          <a href="https://goo.gl/maps/SinopMT" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-amber-500 transition-colors">
            <MapPin className="w-4 h-4 text-amber-500" />
            Sinop - Mato Grosso
          </a>
          <a href="https://wa.me/5566997161155" target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-amber-500 transition-colors">
            <Phone className="w-4 h-4 text-emerald-500" />
            (66) 99716-1155
          </a>
          <div className="flex items-center gap-2.5 border-l border-neutral-800 pl-6">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="p-1.5 hover:bg-neutral-900 rounded-lg text-neutral-400 hover:text-amber-500 transition-colors">
              <Instagram className="w-4 h-4" />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="p-1.5 hover:bg-neutral-900 rounded-lg text-neutral-400 hover:text-amber-500 transition-colors">
              <Facebook className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* User Cart & Admin buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (adminToken) {
                setIsAdminOpen(!isAdminOpen);
              } else {
                setShowLoginModal(true);
              }
            }}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
              isAdminOpen 
                ? "bg-amber-500/10 border-amber-500 text-amber-500" 
                : "border-neutral-850 bg-neutral-950 text-neutral-400 hover:text-white hover:border-neutral-700"
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span className="hidden sm:inline">
              {adminToken 
                ? (isAdminOpen ? "Ver Loja" : "Painel Admin") 
                : "Acesso Restrito"}
            </span>
          </button>

          <button
            onClick={() => setIsCartOpen(true)}
            className="p-2.5 bg-neutral-950 border border-neutral-850 hover:border-amber-500 hover:text-amber-500 rounded-xl relative transition-all cursor-pointer shadow"
          >
            <ShoppingCart className="w-4 h-4 text-white" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-amber-500 text-neutral-950 text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-6">
        {isAdminOpen ? (
          <AdminPanel
            products={products}
            brands={brands}
            orders={orders}
            clients={clients}
            coupons={coupons}
            scraperLogs={scraperLogs}
            onRefreshData={fetchAllData}
            adminToken={adminToken}
            onLogout={handleAdminLogout}
          />
        ) : (
          <div className="space-y-8">
            {/* Hero Interactive Banner */}
            <div className="relative bg-neutral-950 rounded-2xl border border-neutral-850/60 overflow-hidden min-h-[300px] flex items-center p-6 md:p-12 gold-glow">
              {/* Abstract decorative vector smoke in background */}
              <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/80 to-transparent z-10" />
              <img 
                src="https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=1600&auto=format&fit=crop" 
                alt="Mix Vapor" 
                className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
              />

              <div className="relative z-20 max-w-xl space-y-4">
                <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 text-amber-500 px-3 py-1 rounded-full text-xs font-bold w-fit uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  Premium Sinop MT Delivery
                </div>
                
                <h2 className="text-3xl md:text-5xl font-display font-extrabold text-white leading-tight">
                  Eleve seu Vapor ao Nível <span className="gold-text-gradient">Premium</span>
                </h2>
                
                <p className="text-xs md:text-sm text-neutral-400 leading-relaxed max-w-md">
                  Encontre as marcas importadas mais cobiçadas do mundo: Ignite, Elf Bar, Oxbar e Vaporesso com os melhores preços garantidos pela nossa pesquisa automatizada de mercado.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <a 
                    href="https://wa.me/5566997161155" 
                    target="_blank" 
                    rel="noreferrer"
                    className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-neutral-950 font-extrabold rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all text-xs uppercase"
                  >
                    <Send className="w-4 h-4" />
                    Chamar no WhatsApp (66) 99716-1155
                  </a>
                  
                  <button 
                    onClick={() => {
                      const element = document.getElementById("produtos-section");
                      element?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-6 py-3 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-white font-bold rounded-xl text-xs uppercase transition-all"
                  >
                    Explorar Catálogo
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Benefits Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center text-xs">
              <div className="p-4 bg-neutral-950 border border-neutral-850 rounded-xl space-y-1">
                <span className="font-bold text-amber-500 block text-sm">🚚 Pronta Entrega</span>
                <span className="text-neutral-400">Entregamos com agilidade em toda a cidade de Sinop - MT.</span>
              </div>
              <div className="p-4 bg-neutral-950 border border-neutral-850 rounded-xl space-y-1">
                <span className="font-bold text-amber-500 block text-sm">🤖 Inteligência de Preços</span>
                <span className="text-neutral-400">Varredura automática para oferecer sempre o melhor preço justo.</span>
              </div>
              <div className="p-4 bg-neutral-950 border border-neutral-850 rounded-xl space-y-1">
                <span className="font-bold text-amber-500 block text-sm">🔒 100% Original</span>
                <span className="text-neutral-400">Produtos originais lacrados adquiridos diretamente de distribuidores.</span>
              </div>
            </div>

            {/* Main Catalog Header */}
            <div id="produtos-section" className="pt-4 border-t border-neutral-900">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-2 mb-6">
                <div>
                  <h2 className="text-xl md:text-2xl font-display font-extrabold text-white flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-amber-500" />
                    Nossos Produtos
                  </h2>
                  <p className="text-xs text-neutral-400">Explore pods, vapes, juices e acessórios premium com pronta entrega local.</p>
                </div>
              </div>

              {loading ? (
                <div className="py-24 text-center space-y-3">
                  <div className="w-10 h-10 border-4 border-amber-500/25 border-t-amber-500 rounded-full animate-spin mx-auto" />
                  <p className="text-xs text-neutral-400">Sincronizando catálogo...</p>
                </div>
              ) : (
                <Catalog
                  products={products}
                  brands={brands}
                  onSelectProduct={(p) => setSelectedProduct(p)}
                  onAddToCart={addToCart}
                />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <ProductDetail
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={addToCart}
          />
        )}
      </AnimatePresence>

      {/* Shopping Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex justify-end">
            <div 
              className="absolute inset-0" 
              onClick={() => setIsCartOpen(false)} 
            />
            
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              className="bg-neutral-900 border-l border-amber-500/25 w-full max-w-md h-full flex flex-col justify-between p-6 relative z-10 shadow-2xl"
            >
              <div className="space-y-6 flex-1 flex flex-col overflow-y-auto">
                <div className="flex justify-between items-center border-b border-neutral-800 pb-4">
                  <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5 text-amber-500" />
                    Seu Carrinho ({cartItemCount})
                  </h3>
                  <button onClick={() => setIsCartOpen(false)} className="p-1.5 hover:bg-neutral-850 rounded text-neutral-400 hover:text-white transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {cart.length === 0 ? (
                  <div className="text-center py-20 space-y-4 flex-1 flex flex-col justify-center">
                    <ShoppingCart className="w-12 h-12 text-neutral-600 mx-auto" />
                    <div>
                      <p className="text-sm text-neutral-400 font-semibold">Seu carrinho está vazio.</p>
                      <p className="text-xs text-neutral-500 mt-1">Navegue pelas categorias e adicione novos itens!</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 flex-1 overflow-y-auto pr-1">
                    {cart.map((item, index) => (
                      <div key={index} className="flex gap-3 bg-neutral-950 p-3 rounded-lg border border-neutral-850 relative">
                        <img 
                          src={item.product.image} 
                          alt="" 
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 object-contain bg-neutral-900 border border-neutral-800 rounded p-1"
                        />
                        <div className="flex-1 space-y-1">
                          <h4 className="text-xs font-bold text-white line-clamp-1">{item.product.name}</h4>
                          <span className="text-[10px] text-amber-500 font-semibold block">Sabor: {item.selectedFlavor}</span>
                          
                          <div className="flex justify-between items-center pt-1.5">
                            <div className="flex items-center border border-neutral-800 rounded bg-neutral-900 overflow-hidden scale-90">
                              <button 
                                onClick={() => updateCartQuantity(item.product.id, item.selectedFlavor, -1)}
                                className="px-2 text-neutral-400 hover:text-white"
                              >
                                -
                              </button>
                              <span className="px-2.5 font-mono text-xs text-white">{item.quantity}</span>
                              <button 
                                onClick={() => updateCartQuantity(item.product.id, item.selectedFlavor, 1)}
                                className="px-2 text-neutral-400 hover:text-white"
                              >
                                +
                              </button>
                            </div>
                            <span className="text-xs font-mono font-bold text-white">R$ {(item.product.price * item.quantity).toFixed(2)}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.product.id, item.selectedFlavor)}
                          className="absolute top-2 right-2 p-1 text-neutral-500 hover:text-red-500 rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {cart.length > 0 && (
                <div className="border-t border-neutral-800 pt-4 space-y-4 mt-auto">
                  {/* Coupon Area */}
                  <div className="flex gap-2 bg-neutral-950 p-2.5 rounded-lg border border-neutral-850">
                    <input
                      type="text"
                      placeholder="Cupom de Desconto"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1 bg-transparent text-xs text-white uppercase focus:outline-none placeholder-neutral-600 font-mono px-2"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold rounded text-[11px] uppercase transition-colors"
                    >
                      Aplicar
                    </button>
                  </div>

                  {activeCoupon && (
                    <div className="flex justify-between items-center text-[11px] bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded text-emerald-400 font-medium">
                      <span className="flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5" />
                        Cupom Ativo: <strong>{activeCoupon.code}</strong>
                      </span>
                      <span>
                        - {activeCoupon.discountType === 'percentage' ? `${activeCoupon.discountValue}%` : `R$ ${activeCoupon.discountValue.toFixed(2)}`}
                      </span>
                    </div>
                  )}

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-neutral-400">
                      <span>Subtotal</span>
                      <span>R$ {cartSubtotal.toFixed(2)}</span>
                    </div>
                    {couponDiscountValue > 0 && (
                      <div className="flex justify-between text-emerald-400 font-medium">
                        <span>Desconto</span>
                        <span>- R$ {couponDiscountValue.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm text-white font-bold pt-2 border-t border-neutral-800">
                      <span className="text-amber-500 uppercase tracking-wider font-display">Total do Pedido</span>
                      <span className="text-amber-400 font-mono text-base">R$ {cartTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsCheckoutOpen(true);
                    }}
                    className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-neutral-950 font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer text-xs uppercase"
                  >
                    Confirmar Endereço & Finalizar
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Checkout Modal */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <CheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            cartItems={cart}
            clearCart={() => setCart([])}
            couponDiscount={activeCoupon ? { code: activeCoupon.code, type: activeCoupon.discountType, value: activeCoupon.discountValue } : null}
          />
        )}
      </AnimatePresence>

      {/* Floating WhatsApp Quick Contact Button */}
      <a 
        href="https://wa.me/5566997161155" 
        target="_blank" 
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-40 p-4 bg-emerald-500 text-white rounded-full shadow-2xl hover:scale-105 transition-transform flex items-center justify-center border border-emerald-400/25 cursor-pointer"
        title="WhatsApp Contato"
      >
        <Phone className="w-6 h-6 fill-white" />
      </a>

      {/* Admin Login Modal */}
      <AnimatePresence>
        {showLoginModal && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-neutral-900 border border-amber-500/30 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl p-6 relative gold-glow"
            >
              <button
                onClick={() => setShowLoginModal(false)}
                className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-display font-bold text-white">Acesso Restrito</h3>
                <p className="text-xs text-neutral-400 mt-1">Este painel é de uso exclusivo para o gerenciamento da loja.</p>
              </div>

              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">Senha de Administrador</label>
                  <input
                    type="password"
                    placeholder="Digite a senha..."
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-amber-500 rounded-xl text-sm text-white placeholder-neutral-600 outline-none transition-colors"
                    autoFocus
                  />
                </div>

                {loginError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center gap-2">
                    <X className="w-4 h-4 shrink-0" />
                    <span>{loginError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg"
                >
                  Entrar no Painel
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
