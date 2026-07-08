import React, { useState } from "react";
import { 
  Search, SlidersHorizontal, Eye, ShoppingCart, 
  Sparkles, Check, ChevronDown, RefreshCw, Star 
} from "lucide-react";
import { Product, Brand } from "../types";
import { motion } from "motion/react";

interface CatalogProps {
  products: Product[];
  brands: Brand[];
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, flavor: string, quantity: number) => void;
}

export default function Catalog({
  products,
  brands,
  onSelectProduct,
  onAddToCart
}: CatalogProps) {
  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  
  // Active Category tab
  const [activeCategory, setActiveCategory] = useState<string>("Tudo");

  // Filter sidebar states
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<number>(350);
  const [selectedPuffRanges, setSelectedPuffRanges] = useState<string[]>([]);
  const [selectedFlavors, setSelectedFlavors] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Derive unique categories from products
  const categories = ["Tudo", "Pods descartáveis", "Pods recarregáveis", "Vapes", "Essências", "Nic Salt", "Juice Freebase", "Coils", "Resistências", "Acessórios", "Carregadores"];

  // Derive all unique flavors for filter list
  const allFlavors = Array.from(
    new Set(products.flatMap(p => p.flavors))
  ).slice(0, 15); // limit to top 15 flavors to keep UI beautiful and scannable

  // Derive all unique product types
  const allTypes = Array.from(new Set(products.map(p => p.type)));

  const toggleBrand = (brandName: string) => {
    setSelectedBrands(prev => 
      prev.includes(brandName) ? prev.filter(b => b !== brandName) : [...prev, brandName]
    );
  };

  const togglePuffRange = (range: string) => {
    setSelectedPuffRanges(prev => 
      prev.includes(range) ? prev.filter(r => r !== range) : [...prev, range]
    );
  };

  const toggleFlavor = (flavor: string) => {
    setSelectedFlavors(prev => 
      prev.includes(flavor) ? prev.filter(f => f !== flavor) : [...prev, flavor]
    );
  };

  const toggleType = (type: string) => {
    setSelectedTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const resetAllFilters = () => {
    setSelectedBrands([]);
    setPriceRange(350);
    setSelectedPuffRanges([]);
    setSelectedFlavors([]);
    setSelectedTypes([]);
    setOnlyInStock(false);
    setSearchQuery("");
  };

  // Filter products logically
  const filteredProducts = products.filter(product => {
    // Search match with intelligent mapping for common terms/typos in Brazil
    const query = searchQuery.toLowerCase().trim();
    
    // Normalize terms
    let normalizedQueries = [query];
    
    if (query.includes("barra elgo") || query.includes("barra elg") || query.includes("elgo")) {
      normalizedQueries.push("elf bar");
      normalizedQueries.push("bc5000");
    }
    if (query.includes("mary perdida") || query.includes("perdida mary") || query.includes("mary perdid") || query.includes("oss5000") || query.includes("os5000")) {
      normalizedQueries.push("lost mary");
      normalizedQueries.push("os5000");
    }
    if (query.includes("vaporesso drag") || query.includes("drag s2")) {
      normalizedQueries.push("drag");
      normalizedQueries.push("voopoo");
    }
    if (query.includes("ignite 10000") || query.includes("ignite 10mil") || query.includes("ignite v100")) {
      normalizedQueries.push("ignite v100");
      normalizedQueries.push("10000");
    }
    if (query.includes("ignite v15000") || query.includes("ignite 15000") || query.includes("ignite 15mil") || query.includes("ignite v150")) {
      normalizedQueries.push("ignite v150");
      normalizedQueries.push("15000");
    }
    if (query.includes("ignite 50000") || query.includes("ignite 5000") || query.includes("ignite v50")) {
      normalizedQueries.push("ignite v50");
      normalizedQueries.push("5000");
    }
    if (query.includes("blvk nic") || query.includes("blvk salt") || query.includes("blvk juice")) {
      normalizedQueries.push("blvk");
      normalizedQueries.push("salt");
    }

    const matchesSearch = normalizedQueries.some(q => 
      product.name.toLowerCase().includes(q) ||
      product.brand.toLowerCase().includes(q) ||
      (product.puffs && product.puffs.toString().includes(q)) ||
      product.flavors.some(f => f.toLowerCase().includes(q)) ||
      (product.category && product.category.toLowerCase().includes(q)) ||
      (product.description && product.description.toLowerCase().includes(q))
    );

    // Category match
    const matchesCategory = activeCategory === "Tudo" || product.category === activeCategory;

    // Brand match
    const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(product.brand);

    // Price match
    const matchesPrice = product.price <= priceRange;

    // Puffs match
    let matchesPuffs = true;
    if (selectedPuffRanges.length > 0 && product.puffs) {
      matchesPuffs = selectedPuffRanges.some(range => {
        if (range === "<5000") return (product.puffs ?? 0) < 5000;
        if (range === "5000-10000") return (product.puffs ?? 0) >= 5000 && (product.puffs ?? 0) <= 10000;
        if (range === "10000+") return (product.puffs ?? 0) > 10000;
        return false;
      });
    }

    // Flavors match
    const matchesFlavors = selectedFlavors.length === 0 || 
      product.flavors.some(f => selectedFlavors.includes(f));

    // Type match
    const matchesType = selectedTypes.length === 0 || selectedTypes.includes(product.type);

    // Stock availability
    const totalStock = Object.values(product.stock || {}).reduce((a, b) => a + b, 0);
    const matchesStock = !onlyInStock || totalStock > 0;

    return matchesSearch && matchesCategory && matchesBrand && matchesPrice && matchesPuffs && matchesFlavors && matchesType && matchesStock;
  });

  return (
    <div className="space-y-6">
      {/* Category Tab Selector - horizontal and scrollable */}
      <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-none border-b border-neutral-800/60 pr-4">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer ${
              activeCategory === cat
                ? "bg-amber-500 border-amber-500 text-neutral-950 shadow-md font-bold"
                : "bg-neutral-950 border-neutral-850 text-neutral-400 hover:text-white hover:border-neutral-700"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search and Toggle Filter buttons */}
      <div className="flex gap-2">
        <div className="relative flex-1 bg-neutral-950 border border-neutral-850 rounded-xl flex items-center px-3.5 focus-within:border-amber-500 transition-colors">
          <Search className="w-4 h-4 text-neutral-500 mr-2.5" />
          <input
            type="text"
            placeholder="Pesquisar por nome, marca, puff ou sabor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-white focus:outline-none placeholder-neutral-600 py-3"
          />
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`px-4 py-3 rounded-xl border flex items-center gap-2 text-xs font-semibold transition-all cursor-pointer ${
            showFilters 
              ? "border-amber-500 bg-amber-500/10 text-amber-500" 
              : "border-neutral-850 bg-neutral-950 text-neutral-400 hover:text-white hover:border-neutral-700"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filtros Avançados
          { (selectedBrands.length > 0 || priceRange < 350 || selectedPuffRanges.length > 0 || selectedFlavors.length > 0 || selectedTypes.length > 0 || onlyInStock) && (
            <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
          )}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Expandable Sidebar Filters */}
        {showFilters && (
          <motion.div 
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "100%" }}
            className="w-full lg:w-72 bg-neutral-950 border border-neutral-850 rounded-xl p-5 space-y-5 shrink-0"
          >
            <div className="flex justify-between items-center border-b border-neutral-800 pb-2">
              <h3 className="text-xs font-bold uppercase text-amber-500 tracking-wider">Filtros Ativos</h3>
              <button 
                onClick={resetAllFilters}
                className="text-[10px] text-neutral-500 hover:text-amber-400 font-bold uppercase tracking-wider"
              >
                Limpar Tudo
              </button>
            </div>

            {/* Price Range Slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Preço Máximo:</span>
                <span className="text-white font-mono font-bold">R$ {priceRange.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="20"
                max="350"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full accent-amber-500 h-1 bg-neutral-800 rounded-lg cursor-pointer"
              />
            </div>

            {/* Brands Checkbox Checklist */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">Marca</h4>
              <div className="max-h-[140px] overflow-y-auto pr-1 space-y-1.5 scrollbar-none">
                {brands.map(brand => {
                  const isChecked = selectedBrands.includes(brand.name);
                  return (
                    <button
                      key={brand.id}
                      onClick={() => toggleBrand(brand.name)}
                      className="flex items-center gap-2 text-xs text-neutral-400 hover:text-white transition-colors w-full text-left"
                    >
                      <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-all ${isChecked ? "border-amber-500 bg-amber-500 text-neutral-950" : "border-neutral-800 bg-neutral-900"}`}>
                        {isChecked && <Check className="w-2.5 h-2.5 stroke-[4px]" />}
                      </div>
                      <span>{brand.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Puffs Checklist */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">Quantidade de Puffs</h4>
              <div className="space-y-1.5">
                {[
                  { range: "<5000", label: "Menos de 5000 Puffs" },
                  { range: "5000-10000", label: "5000 - 10000 Puffs" },
                  { range: "10000+", label: "Mais de 10000 Puffs" }
                ].map(r => {
                  const isChecked = selectedPuffRanges.includes(r.range);
                  return (
                    <button
                      key={r.range}
                      onClick={() => togglePuffRange(r.range)}
                      className="flex items-center gap-2 text-xs text-neutral-400 hover:text-white transition-colors w-full text-left"
                    >
                      <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-all ${isChecked ? "border-amber-500 bg-amber-500 text-neutral-950" : "border-neutral-800 bg-neutral-900"}`}>
                        {isChecked && <Check className="w-2.5 h-2.5 stroke-[4px]" />}
                      </div>
                      <span>{r.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Flavors Checklist */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">Sabores</h4>
              <div className="max-h-[140px] overflow-y-auto pr-1 space-y-1.5 scrollbar-none">
                {allFlavors.map(flavor => {
                  const isChecked = selectedFlavors.includes(flavor);
                  return (
                    <button
                      key={flavor}
                      onClick={() => toggleFlavor(flavor)}
                      className="flex items-center gap-2 text-xs text-neutral-400 hover:text-white transition-colors w-full text-left"
                    >
                      <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-all ${isChecked ? "border-amber-500 bg-amber-500 text-neutral-950" : "border-neutral-800 bg-neutral-900"}`}>
                        {isChecked && <Check className="w-2.5 h-2.5 stroke-[4px]" />}
                      </div>
                      <span className="truncate">{flavor}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Type Filter */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">Tipo</h4>
              <div className="space-y-1.5">
                {allTypes.map(type => {
                  const isChecked = selectedTypes.includes(type);
                  return (
                    <button
                      key={type}
                      onClick={() => toggleType(type)}
                      className="flex items-center gap-2 text-xs text-neutral-400 hover:text-white transition-colors w-full text-left"
                    >
                      <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-all ${isChecked ? "border-amber-500 bg-amber-500 text-neutral-950" : "border-neutral-800 bg-neutral-900"}`}>
                        {isChecked && <Check className="w-2.5 h-2.5 stroke-[4px]" />}
                      </div>
                      <span>{type}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stock Availability */}
            <div className="pt-2 border-t border-neutral-800">
              <button
                onClick={() => setOnlyInStock(!onlyInStock)}
                className="flex items-center gap-2 text-xs text-neutral-400 hover:text-white transition-colors w-full text-left"
              >
                <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-all ${onlyInStock ? "border-amber-500 bg-amber-500 text-neutral-950" : "border-neutral-800 bg-neutral-900"}`}>
                  {onlyInStock && <Check className="w-2.5 h-2.5 stroke-[4px]" />}
                </div>
                <span>Apenas Pronta Entrega</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* Product Grid */}
        <div className="flex-1 w-full">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-neutral-950/20 border border-neutral-850 rounded-xl space-y-2">
              <p className="text-sm text-neutral-400 font-medium">Nenhum produto encontrado com os filtros selecionados.</p>
              <button 
                onClick={resetAllFilters}
                className="text-xs text-amber-500 hover:text-amber-400 font-bold underline"
              >
                Limpar todos os filtros e tentar novamente
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredProducts.map((product) => {
                const totalStock = Object.values(product.stock || {}).reduce((a, b) => a + b, 0);
                const isOutOfStock = totalStock <= 0;
                
                // Calculate average rating
                const avgRating = product.reviews && product.reviews.length > 0
                  ? (product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length).toFixed(1)
                  : "5.0";

                return (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="group bg-neutral-950 border border-neutral-850 hover:border-amber-500/30 rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-300 gold-glow-hover relative"
                  >
                    {/* Badge */}
                    <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start">
                      <span className="text-[9px] uppercase font-mono tracking-wider bg-neutral-900/90 text-amber-500 border border-amber-500/30 px-2 py-0.5 rounded backdrop-blur-sm">
                        {product.brand}
                      </span>
                      {product.puffs && (
                        <span className="text-[9px] uppercase font-mono tracking-wider bg-amber-500 text-neutral-950 px-2 py-0.5 rounded font-bold">
                          {product.puffs} puffs
                        </span>
                      )}
                    </div>

                    {/* Stock Alert Badge */}
                    {isOutOfStock && (
                      <span className="absolute top-3 right-3 z-10 text-[9px] uppercase font-mono tracking-wider bg-red-500 text-white px-2 py-0.5 rounded font-bold">
                        Esgotado
                      </span>
                    )}

                    {/* Image Stage */}
                    <div 
                      onClick={() => onSelectProduct(product)}
                      className="p-5 bg-gradient-to-b from-neutral-900 to-neutral-950 border-b border-neutral-900 flex items-center justify-center h-48 relative overflow-hidden cursor-pointer"
                    >
                      {/* High-contrast crisp white background container to make e-commerce product photos pop */}
                      <div className="bg-white rounded-xl p-3.5 w-36 h-36 flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-105 border border-white">
                        <img 
                          src={product.image} 
                          alt={product.name} 
                          referrerPolicy="no-referrer"
                          className="max-h-28 max-w-[110px] object-contain"
                        />
                      </div>
                      <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                        <button className="px-4 py-2 bg-amber-500 text-neutral-950 font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 cursor-pointer">
                          <Eye className="w-4 h-4" /> Ver Detalhes
                        </button>
                      </div>
                    </div>

                    {/* Content Section */}
                    <div className="p-4 space-y-3.5 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start gap-1">
                          <h3 
                            onClick={() => onSelectProduct(product)}
                            className="text-sm font-display font-bold text-white group-hover:text-amber-400 transition-colors cursor-pointer line-clamp-1 flex-1"
                          >
                            {product.name}
                          </h3>
                        </div>

                        {/* Brand and Model Row */}
                        <div className="flex gap-2 text-[10px] text-neutral-400">
                          <span>Marca: <strong className="text-neutral-300">{product.brand}</strong></span>
                          <span>•</span>
                          <span>Modelo: <strong className="text-neutral-300">{product.specs?.["Modelo"] || "N/A"}</strong></span>
                        </div>

                        {/* Flavors direct display list */}
                        <div className="text-[11px] text-neutral-400 bg-neutral-900/40 p-2 rounded-lg border border-neutral-850">
                          <span className="font-semibold text-neutral-500 block text-[9px] uppercase tracking-wider mb-0.5">Sabores Disponíveis</span>
                          <span className="text-neutral-300 line-clamp-1">
                            {product.flavors.slice(0, 3).join(", ")}
                            {product.flavors.length > 3 && ` e mais +${product.flavors.length - 3}`}
                          </span>
                        </div>

                        {/* Rating & Flavors count */}
                        <div className="flex items-center justify-between text-[11px] text-neutral-400">
                          <div className="flex items-center gap-0.5 text-amber-500">
                            <Star className="w-3 h-3 fill-amber-500" />
                            <span className="text-white font-medium ml-0.5">{avgRating}</span>
                            <span className="text-[10px] text-neutral-500"> ({product.reviews?.length || 0})</span>
                          </div>
                          <span>{product.flavors.length} sabores</span>
                        </div>
                      </div>

                      {/* Pricing and Quick Actions */}
                      <div className="pt-3 border-t border-neutral-900 flex items-center justify-between mt-auto">
                        <div className="space-y-1">
                          <div className="flex flex-col">
                            <span className="text-[9px] text-neutral-500 uppercase font-bold leading-none">Média Mercado</span>
                            <span className="text-xs text-neutral-400 font-mono font-bold leading-tight">R$ {(product.avgPrice || product.price).toFixed(2)}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[9px] text-neutral-500 uppercase font-bold leading-none">Faixa de Preço</span>
                            <span className="text-[10px] text-amber-500/80 font-mono font-medium leading-none">
                              R$ {(product.minPrice || (product.price * 0.9)).toFixed(2)} - R$ {(product.maxPrice || (product.price * 1.15)).toFixed(2)}
                            </span>
                          </div>
                          <div className="flex flex-col pt-0.5">
                            <span className="text-[9px] text-amber-400 uppercase font-bold leading-none">Preço Mix Vapor</span>
                            <span className="text-sm font-mono font-bold text-amber-400 leading-tight">R$ {product.price.toFixed(2)}</span>
                          </div>
                        </div>

                        {!isOutOfStock ? (
                          <button
                            onClick={() => onSelectProduct(product)}
                            className="p-2.5 bg-amber-500 hover:bg-amber-600 text-neutral-950 rounded-lg shadow-lg flex items-center justify-center transition-colors cursor-pointer"
                            title="Ver detalhes para comprar"
                          >
                            <ShoppingCart className="w-4.5 h-4.5" />
                          </button>
                        ) : (
                          <button
                            disabled
                            className="p-2.5 bg-neutral-800 text-neutral-500 rounded-lg cursor-not-allowed"
                            title="Indisponível"
                          >
                            <ShoppingCart className="w-4.5 h-4.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
