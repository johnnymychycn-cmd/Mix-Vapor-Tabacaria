import React, { useState, useEffect } from "react";
import { 
  Plus, Edit, Trash2, Package, RefreshCw, BarChart3, Users, 
  CreditCard, FileText, Check, AlertCircle, ShoppingBag, ShieldAlert,
  Loader2, Globe, Tag, Sparkles
} from "lucide-react";
import { Product, Brand, Order, Client, Coupon, ScraperLog } from "../types";
import { motion } from "motion/react";

interface AdminPanelProps {
  products: Product[];
  brands: Brand[];
  orders: Order[];
  clients: Client[];
  coupons: Coupon[];
  scraperLogs: ScraperLog[];
  onRefreshData: () => void;
  adminToken?: string | null;
  onLogout?: () => void;
}

export default function AdminPanel({
  products,
  brands,
  orders,
  clients,
  coupons,
  scraperLogs,
  onRefreshData,
  adminToken,
  onLogout
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'brands' | 'clients' | 'coupons' | 'scraper'>('products');
  
  const getHeaders = () => {
    const headers: { [key: string]: string } = { "Content-Type": "application/json" };
    if (adminToken) {
      headers["Authorization"] = `Bearer ${adminToken}`;
    }
    return headers;
  };
  
  // Product Form states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [prodName, setProdName] = useState("");
  const [prodBrand, setProdBrand] = useState("");
  const [prodCategory, setProdCategory] = useState("Pods descartáveis");
  const [prodType, setProdType] = useState("Descartável");
  const [prodPrice, setProdPrice] = useState(84.90);
  const [prodPuffs, setProdPuffs] = useState(15000);
  const [prodDescription, setProdDescription] = useState("");
  const [prodFlavorsString, setProdFlavorsString] = useState("");
  const [prodNicotine, setProdNicotine] = useState("");
  const [prodBattery, setProdBattery] = useState("");
  const [prodCapacity, setProdCapacity] = useState("");
  const [prodImage, setProdImage] = useState("");

  // Brand Form states
  const [newBrandName, setNewBrandName] = useState("");

  // Coupon states
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponType, setNewCouponType] = useState<'percentage' | 'fixed'>('percentage');
  const [newCouponValue, setNewCouponValue] = useState(10);
  const [newCouponMinVal, setNewCouponMinVal] = useState(100);

  // Scraper action states
  const [isScraping, setIsScraping] = useState(false);
  const [scrapedLogResult, setScrapedLogResult] = useState<ScraperLog | null>(null);

  const resetProductForm = () => {
    setProdName("");
    setProdBrand(brands[0]?.name || "");
    setProdCategory("Pods descartáveis");
    setProdType("Descartável");
    setProdPrice(84.90);
    setProdPuffs(15000);
    setProdDescription("");
    setProdFlavorsString("");
    setProdNicotine("5% (50mg)");
    setProdBattery("650mAh (Recarregável)");
    setProdCapacity("15ml");
    setProdImage("https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=800&auto=format&fit=crop");
    setEditingProduct(null);
    setIsAddingProduct(false);
  };

  const handleEditProductClick = (p: Product) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdBrand(p.brand);
    setProdCategory(p.category);
    setProdType(p.type);
    setProdPrice(p.price);
    setProdPuffs(p.puffs || 15000);
    setProdDescription(p.description);
    setProdFlavorsString(p.flavors.join(", "));
    setProdNicotine(p.nicotine || "");
    setProdBattery(p.battery || "");
    setProdCapacity(p.capacity || "");
    setProdImage(p.image);
    setIsAddingProduct(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodBrand) {
      alert("Por favor preencha Nome e Marca.");
      return;
    }

    const flavors = prodFlavorsString.split(",").map(f => f.trim()).filter(f => f.length > 0);
    const initialStock: { [key: string]: number } = {};
    flavors.forEach(f => {
      // Keep old stock if editing, else default 15
      if (editingProduct && editingProduct.stock && editingProduct.stock[f] !== undefined) {
        initialStock[f] = editingProduct.stock[f];
      } else {
        initialStock[f] = 15;
      }
    });

    const productData = {
      name: prodName,
      brand: prodBrand,
      category: prodCategory,
      type: prodType,
      price: Number(prodPrice),
      puffs: prodPuffs ? Number(prodPuffs) : undefined,
      description: prodDescription,
      flavors,
      stock: initialStock,
      nicotine: prodNicotine,
      battery: prodBattery,
      capacity: prodCapacity,
      image: prodImage
    };

    try {
      const url = editingProduct ? `/api/products/${editingProduct.id}` : "/api/products";
      const method = editingProduct ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: getHeaders(),
        body: JSON.stringify(productData)
      });

      if (response.ok) {
        resetProductForm();
        onRefreshData();
      } else {
        alert("Erro ao salvar produto.");
      }
    } catch (err) {
      console.error(err);
      alert("Erro de conexão.");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Deseja realmente remover este produto?")) return;
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });
      if (response.ok) {
        onRefreshData();
      } else {
        alert("Erro ao remover produto.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandName) return;
    try {
      const response = await fetch("/api/brands", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ name: newBrandName })
      });
      if (response.ok) {
        setNewBrandName("");
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBrand = async (id: string) => {
    if (!confirm("Deseja remover esta marca?")) return;
    try {
      await fetch(`/api/brands/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });
      onRefreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode) return;
    const couponData = {
      code: newCouponCode.toUpperCase(),
      discountType: newCouponType,
      discountValue: Number(newCouponValue),
      minOrderValue: Number(newCouponMinVal),
      active: true
    };
    try {
      const response = await fetch("/api/coupons", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(couponData)
      });
      if (response.ok) {
        setNewCouponCode("");
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCoupon = async (code: string) => {
    try {
      await fetch(`/api/coupons/${code}`, {
        method: "DELETE",
        headers: getHeaders()
      });
      onRefreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateOrderStatus = async (id: string, status: string) => {
    try {
      const response = await fetch(`/api/orders/${id}/status`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ status })
      });
      if (response.ok) {
        onRefreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunScraper = async () => {
    setIsScraping(true);
    setScrapedLogResult(null);
    try {
      const response = await fetch("/api/scraper/run", {
        method: "POST",
        headers: getHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setScrapedLogResult(data.log);
        onRefreshData();
      } else {
        alert("Erro na execução do robô de preços.");
      }
    } catch (err) {
      console.error(err);
      alert("Falha de comunicação com o robô.");
    } finally {
      setIsScraping(false);
    }
  };

  const handleUpdateStock = async (product: Product, flavor: string, amount: number) => {
    const updatedStock = { ...product.stock };
    updatedStock[flavor] = Math.max(0, amount);
    try {
      await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ stock: updatedStock })
      });
      onRefreshData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-neutral-900 border border-amber-500/10 rounded-xl overflow-hidden shadow-2xl p-4 md:p-6 gold-glow">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-neutral-800 pb-4 mb-6 gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-display font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-amber-500" />
            Painel do Administrador
          </h2>
          <p className="text-xs text-neutral-400 mt-1">Gerencie produtos, marcas, cupons, estoque e acompanhe os robôs de pesquisa de preços.</p>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={onRefreshData}
            className="px-3.5 py-1.5 bg-neutral-950 border border-neutral-800 hover:border-amber-500 text-neutral-300 hover:text-white rounded-lg flex items-center gap-1 text-xs transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Atualizar Dados
          </button>
          {onLogout && (
            <button 
              onClick={onLogout}
              className="px-3.5 py-1.5 bg-red-950/20 border border-red-900/45 hover:border-red-500 hover:bg-red-500/10 text-red-400 hover:text-white rounded-lg flex items-center gap-1 text-xs transition-all cursor-pointer"
            >
              Sair da Sessão
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-neutral-800 pb-3 mb-6">
        {[
          { id: 'products', label: 'Produtos', icon: Package },
          { id: 'orders', label: 'Pedidos', icon: ShoppingBag },
          { id: 'brands', label: 'Marcas', icon: Sparkles },
          { id: 'clients', label: 'Clientes', icon: Users },
          { id: 'coupons', label: 'Cupons', icon: Tag },
          { id: 'scraper', label: 'Robô de Preços', icon: Globe },
        ].map(tab => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isSelected
                  ? "bg-amber-500 text-neutral-950"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-800/60"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content Areas */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold text-white font-display uppercase tracking-wider">{products.length} Produtos Cadastrados</span>
            {!isAddingProduct && (
              <button
                onClick={() => {
                  resetProductForm();
                  setIsAddingProduct(true);
                }}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold rounded-lg flex items-center gap-1 text-xs transition-colors"
              >
                <Plus className="w-4 h-4" /> Cadastrar Novo Produto
              </button>
            )}
          </div>

          {isAddingProduct && (
            <form onSubmit={handleSaveProduct} className="bg-neutral-950 p-5 rounded-xl border border-amber-500/10 space-y-4">
              <h3 className="text-sm font-bold text-amber-500 uppercase tracking-wider">
                {editingProduct ? "Editar Produto" : "Novo Cadastro de Produto"}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-neutral-400 mb-1">Nome do Produto *</label>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="Ex: Ignite V150"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-neutral-400 mb-1">Marca *</label>
                  <select
                    value={prodBrand}
                    onChange={(e) => setProdBrand(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white"
                  >
                    <option value="">Selecione uma Marca</option>
                    {brands.map(b => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-neutral-400 mb-1">Categoria</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white"
                  >
                    <option value="Pods descartáveis">Pods descartáveis</option>
                    <option value="Pods recarregáveis">Pods recarregáveis</option>
                    <option value="Vapes">Vapes</option>
                    <option value="Essências">Essências</option>
                    <option value="Carregadores">Carregadores</option>
                    <option value="Coils">Coils</option>
                    <option value="Resistências">Resistências</option>
                    <option value="Nic Salt">Nic Salt</option>
                    <option value="Juice Freebase">Juice Freebase</option>
                    <option value="Acessórios">Acessórios</option>
                  </select>
                </div>

                <div>
                  <label className="block text-neutral-400 mb-1">Tipo</label>
                  <input
                    type="text"
                    value={prodType}
                    onChange={(e) => setProdType(e.target.value)}
                    placeholder="Ex: Descartável ou Recarregável"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-neutral-400 mb-1">Preço (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(Number(e.target.value))}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-neutral-400 mb-1">Quantidade de Puffs (Vazio se n/a)</label>
                  <input
                    type="number"
                    value={prodPuffs}
                    onChange={(e) => setProdPuffs(Number(e.target.value))}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-neutral-400 mb-1">Sabores (Separados por vírgula) *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Watermelon Ice, Blue Razz, Mentol"
                    value={prodFlavorsString}
                    onChange={(e) => setProdFlavorsString(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-neutral-400 mb-1">Teor de Nicotina</label>
                  <input
                    type="text"
                    value={prodNicotine}
                    onChange={(e) => setProdNicotine(e.target.value)}
                    placeholder="Ex: 5% (50mg)"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-neutral-400 mb-1">Bateria</label>
                  <input
                    type="text"
                    value={prodBattery}
                    onChange={(e) => setProdBattery(e.target.value)}
                    placeholder="Ex: 650mAh USB-C"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-neutral-400 mb-1">Capacidade de Líquido</label>
                  <input
                    type="text"
                    value={prodCapacity}
                    onChange={(e) => setProdCapacity(e.target.value)}
                    placeholder="Ex: 15ml"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-neutral-400 mb-1">Imagem URL (HD)</label>
                  <input
                    type="text"
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-neutral-400 mb-1">Descrição</label>
                  <textarea
                    rows={3}
                    value={prodDescription}
                    onChange={(e) => setProdDescription(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white rounded font-bold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-neutral-950 rounded font-bold text-xs"
                >
                  {editingProduct ? "Salvar Alterações" : "Cadastrar Produto"}
                </button>
              </div>
            </form>
          )}

          {/* Table list */}
          <div className="bg-neutral-950 border border-neutral-800 rounded-xl overflow-hidden overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-neutral-900 text-neutral-400 font-display border-b border-neutral-800">
                <tr>
                  <th className="p-3">Imagem</th>
                  <th className="p-3">Nome</th>
                  <th className="p-3">Marca</th>
                  <th className="p-3">Categoria</th>
                  <th className="p-3">Preço</th>
                  <th className="p-3">Média Scraper</th>
                  <th className="p-3">Estoque por Sabor</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/40 text-neutral-300">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-neutral-900/40">
                    <td className="p-3">
                      <img src={p.image} alt="" className="w-10 h-10 object-contain bg-neutral-900 border border-neutral-800 rounded p-0.5" />
                    </td>
                    <td className="p-3 font-semibold text-white">{p.name}</td>
                    <td className="p-3">{p.brand}</td>
                    <td className="p-3 text-neutral-400">{p.category}</td>
                    <td className="p-3 font-mono font-semibold text-amber-400">R$ {p.price.toFixed(2)}</td>
                    <td className="p-3 font-mono text-neutral-400">R$ {p.avgPrice.toFixed(2)}</td>
                    <td className="p-3 space-y-1 min-w-[200px]">
                      {p.flavors.map(flavor => {
                        const count = p.stock?.[flavor] ?? 0;
                        return (
                          <div key={flavor} className="flex justify-between items-center gap-2 bg-neutral-900 border border-neutral-800/40 px-2 py-1 rounded">
                            <span className="text-[10px] truncate max-w-[110px]" title={flavor}>{flavor}</span>
                            <div className="flex items-center gap-1.5 font-mono">
                              <button 
                                onClick={() => handleUpdateStock(p, flavor, count - 1)}
                                className="w-4 h-4 bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center rounded text-neutral-400"
                              >
                                -
                              </button>
                              <span className={`text-[10px] min-w-[15px] text-center ${count <= 2 ? "text-red-400 font-bold" : "text-white"}`}>{count}</span>
                              <button 
                                onClick={() => handleUpdateStock(p, flavor, count + 1)}
                                className="w-4 h-4 bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center rounded text-neutral-400"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </td>
                    <td className="p-3 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={() => handleEditProductClick(p)}
                        className="p-1.5 bg-neutral-900 border border-neutral-800 hover:border-amber-500/40 rounded text-neutral-400 hover:text-white"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="p-1.5 bg-neutral-900 border border-neutral-800 hover:border-red-500/40 rounded text-neutral-400 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          <span className="text-sm font-semibold text-white font-display uppercase tracking-wider">{orders.length} Pedidos Encontrados</span>

          <div className="bg-neutral-950 border border-neutral-800 rounded-xl overflow-hidden overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-neutral-900 text-neutral-400 font-display border-b border-neutral-800">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Data</th>
                  <th className="p-3">Cliente</th>
                  <th className="p-3">Produtos</th>
                  <th className="p-3">Endereço</th>
                  <th className="p-3">Total</th>
                  <th className="p-3">Pagamento</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/40 text-neutral-300">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-neutral-500 italic">Nenhum pedido recebido ainda.</td>
                  </tr>
                ) : (
                  orders.map(o => (
                    <tr key={o.id} className="hover:bg-neutral-900/40">
                      <td className="p-3 font-mono font-bold text-amber-500">{o.id}</td>
                      <td className="p-3 text-neutral-400 whitespace-nowrap">{new Date(o.createdAt).toLocaleString("pt-BR")}</td>
                      <td className="p-3">
                        <div className="font-semibold text-white">{o.customerName}</div>
                        <div className="text-[10px] text-neutral-500">{o.phone}</div>
                      </td>
                      <td className="p-3 space-y-1 min-w-[200px]">
                        {o.items.map((it, idx) => (
                          <div key={idx} className="text-[11px] text-neutral-300">
                            • {it.name} - Sabor: <span className="text-amber-400 font-medium">{it.flavor}</span> x{it.quantity}
                          </div>
                        ))}
                      </td>
                      <td className="p-3 text-neutral-400 max-w-[200px] truncate" title={o.address}>{o.address}</td>
                      <td className="p-3 font-mono font-bold text-white">R$ {o.total.toFixed(2)}</td>
                      <td className="p-3 uppercase font-mono text-[10px] text-neutral-400">{o.paymentMethod}</td>
                      <td className="p-3">
                        <select
                          value={o.status}
                          onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                          className={`px-2 py-1 rounded border font-semibold text-[10px] focus:outline-none ${
                            o.status === "completed"
                              ? "bg-emerald-500/10 border-emerald-500 text-emerald-400"
                              : o.status === "cancelled"
                                ? "bg-red-500/10 border-red-500 text-red-400"
                                : "bg-amber-500/10 border-amber-500 text-amber-500"
                          }`}
                        >
                          <option value="pending" className="bg-neutral-950">Pendente</option>
                          <option value="completed" className="bg-neutral-950">Concluído</option>
                          <option value="cancelled" className="bg-neutral-950">Cancelado</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'brands' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <form onSubmit={handleAddBrand} className="bg-neutral-950 p-4 border border-neutral-800 rounded-xl space-y-4 self-start">
            <h3 className="text-xs font-bold uppercase text-amber-500 tracking-wider">Registrar Nova Marca</h3>
            <div className="text-xs">
              <label className="block text-neutral-400 mb-1">Nome da Marca *</label>
              <input
                type="text"
                required
                value={newBrandName}
                onChange={(e) => setNewBrandName(e.target.value)}
                placeholder="Ex: Aroma King"
                className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold rounded text-xs transition-colors"
            >
              Adicionar Marca
            </button>
          </form>

          <div className="md:col-span-2 bg-neutral-950 border border-neutral-800 rounded-xl overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bg-neutral-900 text-neutral-400 font-display border-b border-neutral-800">
                <tr>
                  <th className="p-3">ID da Marca</th>
                  <th className="p-3">Nome da Marca</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/40 text-neutral-300">
                {brands.map(b => (
                  <tr key={b.id} className="hover:bg-neutral-900/40">
                    <td className="p-3 font-mono text-neutral-500">{b.id}</td>
                    <td className="p-3 font-semibold text-white">{b.name}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleDeleteBrand(b.id)}
                        className="p-1 hover:bg-neutral-850 rounded text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'clients' && (
        <div className="space-y-4">
          <span className="text-sm font-semibold text-white font-display uppercase tracking-wider">{clients.length} Clientes Ativos</span>

          <div className="bg-neutral-950 border border-neutral-800 rounded-xl overflow-hidden overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-neutral-900 text-neutral-400 font-display border-b border-neutral-800">
                <tr>
                  <th className="p-3">ID Cliente</th>
                  <th className="p-3">Nome</th>
                  <th className="p-3">Telefone/WhatsApp</th>
                  <th className="p-3">Último Endereço</th>
                  <th className="p-3">Total de Pedidos</th>
                  <th className="p-3">Total Gasto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/40 text-neutral-300">
                {clients.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-neutral-500 italic">Nenhum cliente cadastrado ainda.</td>
                  </tr>
                ) : (
                  clients.map(c => (
                    <tr key={c.id} className="hover:bg-neutral-900/40">
                      <td className="p-3 font-mono text-neutral-500">{c.id}</td>
                      <td className="p-3 font-semibold text-white">{c.name}</td>
                      <td className="p-3 font-mono">{c.phone}</td>
                      <td className="p-3 text-neutral-400 max-w-[250px] truncate" title={c.address}>{c.address || "-"}</td>
                      <td className="p-3 font-mono text-center">{c.ordersCount}</td>
                      <td className="p-3 font-mono font-bold text-amber-400">R$ {c.totalSpent.toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <form onSubmit={handleAddCoupon} className="bg-neutral-950 p-4 border border-neutral-800 rounded-xl space-y-4 self-start">
            <h3 className="text-xs font-bold uppercase text-amber-500 tracking-wider">Adicionar Novo Cupom</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-neutral-400 mb-1">Código do Cupom</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: MIXVIP20"
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-neutral-400 mb-1">Tipo de Desconto</label>
                <select
                  value={newCouponType}
                  onChange={(e) => setNewCouponType(e.target.value as any)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white"
                >
                  <option value="percentage">Porcentagem (%)</option>
                  <option value="fixed">Fixo (R$)</option>
                </select>
              </div>

              <div>
                <label className="block text-neutral-400 mb-1">Valor do Desconto</label>
                <input
                  type="number"
                  required
                  value={newCouponValue}
                  onChange={(e) => setNewCouponValue(Number(e.target.value))}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-neutral-400 mb-1">Pedido Mínimo (R$)</label>
                <input
                  type="number"
                  value={newCouponMinVal}
                  onChange={(e) => setNewCouponMinVal(Number(e.target.value))}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded px-3 py-2 text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold rounded text-xs transition-colors"
            >
              Criar Cupom
            </button>
          </form>

          <div className="md:col-span-2 bg-neutral-950 border border-neutral-800 rounded-xl overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bg-neutral-900 text-neutral-400 font-display border-b border-neutral-800">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3">Desconto</th>
                  <th className="p-3">Pedido Mínimo</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/40 text-neutral-300">
                {coupons.map(c => (
                  <tr key={c.code} className="hover:bg-neutral-900/40">
                    <td className="p-3 font-mono font-bold text-amber-500">{c.code}</td>
                    <td className="p-3 font-semibold text-white">
                      {c.discountType === "percentage" ? `${c.discountValue}%` : `R$ ${c.discountValue.toFixed(2)}`}
                    </td>
                    <td className="p-3 font-mono">R$ {c.minOrderValue?.toFixed(2) || "0.00"}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold rounded text-[9px] uppercase">
                        Ativo
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleDeleteCoupon(c.code)}
                        className="p-1 hover:bg-neutral-850 rounded text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'scraper' && (
        <div className="space-y-6">
          <div className="bg-neutral-950 p-5 rounded-xl border border-neutral-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="max-w-xl">
              <span className="text-xs uppercase font-bold text-amber-500 flex items-center gap-1.5 mb-1">
                <Globe className="w-4 h-4 text-amber-400" />
                Varredura Inteligente e Atualização de Preços
              </span>
              <h3 className="text-lg font-display font-bold text-white mb-2">Robô de Busca Automático (Web Scraping via Gemini)</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Este sistema busca alterações de preços e lançamentos em tabacarias de Sinop, Mato Grosso, Mercado Livre, Shopee, distribuidores e lojas online. Ele consolida os sabores duplicados, calcula o preço médio de mercado atual e atualiza seu catálogo automaticamente.
              </p>
            </div>

            <button
              onClick={handleRunScraper}
              disabled={isScraping}
              className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-neutral-950 font-bold rounded-lg shadow-lg flex items-center gap-2 text-xs transition-all disabled:opacity-50"
            >
              {isScraping ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Buscando Preços...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Executar Varredura de Preços
                </>
              )}
            </button>
          </div>

          {isScraping && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-8 text-center bg-neutral-950 border border-neutral-800 rounded-xl space-y-3"
            >
              <Loader2 className="w-10 h-10 animate-spin text-amber-500 mx-auto" />
              <p className="text-white font-medium text-sm">O Robô de Busca Inteligente está varrendo as lojas agora...</p>
              <div className="space-y-1 text-xs text-neutral-500 max-w-md mx-auto">
                <p>⚡ Conectando ao robô coletor...</p>
                <p>🔍 Consultando Mercado Livre e Shopee...</p>
                <p>📍 Analisando concorrentes locais em Sinop MT...</p>
                <p>🤖 Calculando preços médios através do Gemini AI...</p>
              </div>
            </motion.div>
          )}

          {scrapedLogResult && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 bg-neutral-950 border border-emerald-500/20 rounded-xl space-y-3"
            >
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Check className="w-5 h-5" />
                Varredura Concluída com Sucesso!
              </div>
              <div className="grid grid-cols-3 gap-3 text-center text-xs text-neutral-300">
                <div className="bg-neutral-900 p-3 rounded border border-neutral-800">
                  <span className="text-neutral-500 block text-[10px] uppercase font-bold mb-1">Produtos Checados</span>
                  <span className="text-lg font-mono font-bold text-white">{scrapedLogResult.productsChecked}</span>
                </div>
                <div className="bg-neutral-900 p-3 rounded border border-neutral-800">
                  <span className="text-neutral-500 block text-[10px] uppercase font-bold mb-1">Preços Atualizados</span>
                  <span className="text-lg font-mono font-bold text-amber-500">{scrapedLogResult.productsUpdated}</span>
                </div>
                <div className="bg-neutral-900 p-3 rounded border border-neutral-800">
                  <span className="text-neutral-500 block text-[10px] uppercase font-bold mb-1">Novos Modelos Adicionados</span>
                  <span className="text-lg font-mono font-bold text-emerald-400">{scrapedLogResult.productsAdded}</span>
                </div>
              </div>
              <div className="bg-neutral-900 p-3.5 rounded border border-neutral-800/80 text-xs text-neutral-300 font-mono whitespace-pre-line leading-relaxed">
                {scrapedLogResult.details}
              </div>
            </motion.div>
          )}

          <div className="space-y-3">
            <span className="text-xs uppercase font-bold text-neutral-400 block tracking-wider">Histórico de Varreduras Recentes</span>
            <div className="space-y-3">
              {scraperLogs.map(log => (
                <div key={log.id} className="bg-neutral-950 p-4 border border-neutral-800 rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between items-center text-neutral-400">
                    <span className="font-mono text-amber-500 font-semibold">{log.id}</span>
                    <span>Executado em: {new Date(log.timestamp).toLocaleString("pt-BR")}</span>
                  </div>
                  <div className="flex gap-4 text-neutral-300">
                    <span>Checados: <strong className="text-white">{log.productsChecked}</strong></span>
                    <span>Atualizados: <strong className="text-amber-400">{log.productsUpdated}</strong></span>
                    <span>Novos adicionados: <strong className="text-emerald-400">{log.productsAdded}</strong></span>
                  </div>
                  <p className="text-neutral-400 whitespace-pre-line text-[11px] leading-relaxed border-t border-neutral-900 pt-2 font-mono">
                    {log.details}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
