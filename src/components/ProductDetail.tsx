import React, { useState } from "react";
import { X, Star, MessageSquare, ShoppingCart, Send, Info, CheckCircle, ShieldCheck } from "lucide-react";
import { Product, Review } from "../types";
import { motion } from "motion/react";

interface ProductDetailProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, flavor: string, quantity: number) => void;
}

export default function ProductDetail({ product, onClose, onAddToCart }: ProductDetailProps) {
  const [activeImage, setActiveImage] = useState(product.image);
  const [selectedFlavor, setSelectedFlavor] = useState(product.flavors[0] || "");
  const [quantity, setQuantity] = useState(1);
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [localReviews, setLocalReviews] = useState<Review[]>(product.reviews || []);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const avgRating = localReviews.length > 0 
    ? (localReviews.reduce((sum, r) => sum + r.rating, 0) / localReviews.length).toFixed(1)
    : "5.0";

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName || !reviewComment) {
      alert("Por favor, preencha o seu nome e comentário.");
      return;
    }

    setIsSubmittingReview(true);

    const newReview: Review = {
      id: "rev-" + Date.now(),
      userName: reviewName,
      rating: reviewRating,
      comment: reviewComment,
      date: new Date().toISOString()
    };

    const updatedReviews = [newReview, ...localReviews];

    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviews: updatedReviews })
      });

      if (response.ok) {
        setLocalReviews(updatedReviews);
        setReviewName("");
        setReviewComment("");
        setReviewRating(5);
      } else {
        alert("Ocorreu um erro ao postar a avaliação.");
      }
    } catch (err) {
      console.error(err);
      alert("Falha de conexão.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const currentFlavorStock = product.stock?.[selectedFlavor] ?? 0;

  const handleBuyNow = () => {
    onAddToCart(product, selectedFlavor, quantity);
  };

  const handleWhatsAppDirect = () => {
    const shopPhone = "5566997161155";
    const text = `*Mix Vapor Tabacaria - Consulta Rápida*\n\nOlá, gostaria de saber mais sobre o produto:\n*${product.name}*\nMarca: ${product.brand}\nSabor selecionado: *${selectedFlavor}*\nPreço: R$ ${product.price.toFixed(2)}\n\n_Está disponível em estoque?_`;
    window.open(`https://wa.me/${shopPhone}?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-neutral-900 border border-amber-500/20 rounded-xl max-w-4xl w-full overflow-hidden flex flex-col md:flex-row max-h-[90vh] gold-glow"
      >
        {/* Left Side: Product Media */}
        <div className="w-full md:w-1/2 bg-neutral-950 p-6 flex flex-col justify-between border-r border-neutral-800 relative">
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 p-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-neutral-400 hover:text-white hover:border-amber-500/30 transition-all md:hidden z-10"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Large Image Stage inside crisp white background wrapper to display product beautifully */}
          <div className="flex-1 flex flex-col items-center justify-center min-h-[260px] md:min-h-[340px]">
            <div className="bg-white rounded-2xl p-5 w-64 h-64 md:w-72 md:h-72 flex items-center justify-center shadow-xl border border-white overflow-hidden relative group">
              <img 
                src={activeImage} 
                alt={product.name} 
                referrerPolicy="no-referrer"
                className="max-h-56 max-w-[210px] object-contain transition-transform duration-500 ease-out hover:scale-125 cursor-zoom-in"
              />
              <div className="absolute bottom-2 right-2 bg-neutral-950/80 text-[9px] text-amber-500 px-2 py-0.5 rounded font-mono pointer-events-none uppercase tracking-wider">
                Passe o mouse para zoom
              </div>
            </div>

            {/* Gallery Thumbnails */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-2.5 mt-5 overflow-x-auto py-1 max-w-full">
                {product.images.map((imgUrl, index) => {
                  const isCurrent = activeImage === imgUrl;
                  return (
                    <button
                      key={index}
                      onClick={() => setActiveImage(imgUrl)}
                      className={`w-14 h-14 rounded-lg bg-white p-1 border-2 transition-all flex items-center justify-center shadow-sm cursor-pointer ${
                        isCurrent 
                          ? "border-amber-500 ring-2 ring-amber-500/20" 
                          : "border-transparent opacity-70 hover:opacity-100 hover:border-neutral-400"
                      }`}
                    >
                      <img 
                        src={imgUrl} 
                        alt={`${product.name} thumb ${index + 1}`} 
                        referrerPolicy="no-referrer"
                        className="max-h-12 max-w-[44px] object-contain"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-neutral-800/60 flex items-center justify-between text-xs text-neutral-400">
            <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-emerald-500" /> Autêntico & Original</span>
            <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4 text-amber-500" /> Sinop MT Pronta Entrega</span>
          </div>
        </div>

        {/* Right Side: Product Details */}
        <div className="w-full md:w-1/2 p-6 flex flex-col justify-between overflow-y-auto max-h-[50vh] md:max-h-none">
          <div className="space-y-4">
            {/* Header */}
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded border border-amber-500/20">
                  {product.brand}
                </span>
                <h2 className="text-xl md:text-2xl font-display font-bold text-white mt-2 leading-tight">
                  {product.name}
                </h2>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-neutral-400">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    <span className="font-medium text-white">{avgRating}</span>
                    <span>({localReviews.length} avaliações)</span>
                  </div>
                  <span>•</span>
                  <span>Categoria: {product.category}</span>
                </div>
              </div>
              <button 
                onClick={onClose} 
                className="hidden md:block p-1.5 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Price Section */}
            <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-850 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
              <div className="space-y-1">
                <div>
                  <span className="text-[9px] uppercase font-bold text-neutral-500 block leading-none">Preço Médio do Mercado</span>
                  <span className="text-sm font-mono text-neutral-300 font-semibold">R$ {(product.avgPrice || product.price).toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-neutral-500 block leading-none">Variação Geral (Mín / Máx)</span>
                  <span className="text-xs font-mono text-amber-500/80 font-medium">
                    R$ {(product.minPrice || (product.price * 0.9)).toFixed(2)} — R$ {(product.maxPrice || (product.price * 1.15)).toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-neutral-850/60 flex flex-col justify-center">
                <span className="text-[9px] uppercase font-bold text-amber-500 block leading-none">Preço Especial Mix Vapor</span>
                <span className="text-2xl font-mono font-bold text-amber-400 leading-tight">R$ {product.price.toFixed(2)}</span>
              </div>
            </div>

            {/* Flavors Selector */}
            {product.flavors.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1.5 uppercase tracking-wider">
                  Escolha o Sabor:
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.flavors.map((flavor) => {
                    const isSelected = selectedFlavor === flavor;
                    const stockVal = product.stock?.[flavor] ?? 0;
                    const isOutOfStock = stockVal <= 0;
                    
                    return (
                      <button
                        key={flavor}
                        disabled={isOutOfStock}
                        onClick={() => setSelectedFlavor(flavor)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                          isSelected
                            ? "border-amber-500 bg-amber-500/10 text-amber-500"
                            : isOutOfStock
                              ? "border-neutral-900 bg-neutral-950/40 text-neutral-600 line-through cursor-not-allowed"
                              : "border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-neutral-700 hover:text-white"
                        }`}
                      >
                        {flavor} {isOutOfStock ? "(Esgotado)" : `(${stockVal} un)`}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Description & Specifications */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase text-neutral-400 tracking-wider">Descrição do Produto</h3>
              <p className="text-xs text-neutral-300 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Specifications Grid */}
            <div className="grid grid-cols-2 gap-2 text-[11px] bg-neutral-950/40 p-2.5 rounded-lg border border-neutral-800/40">
              {product.puffs && (
                <div className="flex justify-between border-b border-neutral-800/40 pb-1.5">
                  <span className="text-neutral-500">Puffs</span>
                  <span className="text-white font-mono">{product.puffs}</span>
                </div>
              )}
              {product.nicotine && (
                <div className="flex justify-between border-b border-neutral-800/40 pb-1.5">
                  <span className="text-neutral-500">Nicotina</span>
                  <span className="text-white">{product.nicotine}</span>
                </div>
              )}
              {product.battery && (
                <div className="flex justify-between border-b border-neutral-800/40 pb-1.5">
                  <span className="text-neutral-500">Bateria</span>
                  <span className="text-white">{product.battery}</span>
                </div>
              )}
              {product.capacity && (
                <div className="flex justify-between border-b border-neutral-800/40 pb-1.5">
                  <span className="text-neutral-500">Capacidade</span>
                  <span className="text-white">{product.capacity}</span>
                </div>
              )}
              {product.resistance && (
                <div className="flex justify-between border-b border-neutral-800/40 pb-1.5">
                  <span className="text-neutral-500">Resistência</span>
                  <span className="text-white">{product.resistance}</span>
                </div>
              )}
              {Object.entries(product.specs || {}).map(([key, val]) => (
                <div key={key} className="flex justify-between border-b border-neutral-800/40 pb-1.5 col-span-2">
                  <span className="text-neutral-500">{key}</span>
                  <span className="text-white">{val}</span>
                </div>
              ))}
            </div>

            {/* Quantity */}
            {currentFlavorStock > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Quantidade:</span>
                <div className="flex items-center border border-neutral-800 rounded-lg overflow-hidden bg-neutral-950">
                  <button 
                    onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                    className="px-2.5 py-1 text-neutral-400 hover:text-white transition-colors"
                  >
                    -
                  </button>
                  <span className="px-4 font-mono text-sm text-white">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(prev => Math.min(currentFlavorStock, prev + 1))}
                    className="px-2.5 py-1 text-neutral-400 hover:text-white transition-colors"
                  >
                    +
                  </button>
                </div>
                <span className="text-[11px] text-neutral-500">Disponível: {currentFlavorStock} unidades</span>
              </div>
            )}

            {/* Purchase Buttons */}
            <div className="flex gap-2.5 pt-2">
              {currentFlavorStock > 0 ? (
                <button
                  onClick={handleBuyNow}
                  className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-neutral-950 font-bold rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all text-sm cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Adicionar ao Carrinho
                </button>
              ) : (
                <button
                  disabled
                  className="flex-1 py-3 bg-neutral-800 text-neutral-500 font-bold rounded-lg cursor-not-allowed text-sm text-center"
                >
                  Produto Esgotado
                </button>
              )}
              <button
                onClick={handleWhatsAppDirect}
                className="px-4 py-3 bg-neutral-800 border border-neutral-700 hover:border-emerald-500 hover:text-emerald-400 rounded-lg text-neutral-300 transition-all flex items-center justify-center gap-1.5 text-sm cursor-pointer"
              >
                <Send className="w-4 h-4" />
                WhatsApp
              </button>
            </div>

            {/* Reviews Section */}
            <div className="border-t border-neutral-800 pt-4 space-y-4">
              <h3 className="text-sm font-display font-bold text-white flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-amber-500" />
                Avaliações ({localReviews.length})
              </h3>

              {/* Add Review Form */}
              <form onSubmit={handleAddReview} className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 space-y-2.5">
                <span className="text-[11px] uppercase font-bold text-amber-500 block">Deixe sua Avaliação</span>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <input
                      type="text"
                      placeholder="Seu Nome"
                      value={reviewName}
                      onChange={(e) => setReviewName(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800 text-white rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                  <div>
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="w-full bg-neutral-900 border border-neutral-800 text-white rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-amber-500 transition-colors font-mono"
                    >
                      <option value="5">⭐⭐⭐⭐⭐ 5</option>
                      <option value="4">⭐⭐⭐⭐ 4</option>
                      <option value="3">⭐⭐⭐ 3</option>
                      <option value="2">⭐⭐ 2</option>
                      <option value="1">⭐ 1</option>
                    </select>
                  </div>
                </div>
                <div>
                  <textarea
                    rows={2}
                    placeholder="Escreva seu comentário..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-800 text-white rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-amber-500 transition-colors resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold rounded text-[11px] transition-colors"
                >
                  {isSubmittingReview ? "Enviando..." : "Publicar Avaliação"}
                </button>
              </form>

              {/* Reviews List */}
              <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                {localReviews.length === 0 ? (
                  <p className="text-xs text-neutral-500 italic">Nenhuma avaliação ainda. Seja o primeiro a avaliar!</p>
                ) : (
                  localReviews.map((r) => (
                    <div key={r.id} className="bg-neutral-950/20 border border-neutral-800/60 p-2.5 rounded-lg text-xs space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-white">{r.userName}</span>
                        <div className="flex gap-0.5">
                          {Array.from({ length: r.rating }).map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-amber-500 text-amber-500" />
                          ))}
                        </div>
                      </div>
                      <p className="text-neutral-300 leading-relaxed text-[11px]">{r.comment}</p>
                      <span className="text-[9px] text-neutral-600 block pt-0.5">
                        {new Date(r.date).toLocaleDateString("pt-BR")}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      </motion.div>
    </div>
  );
}
