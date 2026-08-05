import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Zap, ShieldCheck, ExternalLink, Sparkles } from "lucide-react";
import { fetchStoreProducts, fetchStoreCategories, type StoreProduct, type StoreCategory } from "@/lib/supabase";
import { Header } from "@/app/components/Header";
import { BOTTOM_CHROME_HEIGHT } from "@/app/components/BottomNav";

export function Store() {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [purchasedSuccess, setPurchasedSuccess] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [items, cats] = await Promise.all([
        fetchStoreProducts(),
        fetchStoreCategories(),
      ]);
      setProducts(items);
      setCategories(cats);
      setLoading(false);
    })();
  }, []);

  const filteredProducts = selectedCategory === "all"
    ? products
    : products.filter((p) =>
        p.category_id === selectedCategory ||
        p.category_slug === selectedCategory ||
        p.category === selectedCategory
      );

  return (
    <div className="min-h-screen bg-black text-white flex flex-col no-scrollbar overflow-x-hidden">
      <Header title="맨즈 스토어" subtitle="GEAR & DIGITAL FOR MEN" />

      {purchasedSuccess && (
        <div className="mx-6 mt-4 p-4 bg-emerald-950/80 border border-emerald-500/50 rounded-xl flex items-center gap-3 text-emerald-300 text-xs font-bold animate-bounce">
          <Sparkles className="w-5 h-5 text-emerald-400" /> {purchasedSuccess}
        </div>
      )}

      <div className="px-6 py-4 flex items-center gap-3 overflow-x-auto no-scrollbar border-b border-zinc-800/60 scroll-smooth touch-pan-x">
        <button onClick={() => setSelectedCategory("all")} className={`px-5 py-2.5 text-xs rounded-full whitespace-nowrap flex-shrink-0 ${selectedCategory === "all" ? "bg-white text-black font-bold shadow-lg" : "bg-zinc-900 text-zinc-400 border border-zinc-800"}`}>전체</button>
        {categories.map((cat) => {
          const catKey = cat.slug || cat.id;
          return (
            <button key={cat.id} onClick={() => setSelectedCategory(catKey)} className={`px-5 py-2.5 text-xs rounded-full whitespace-nowrap flex-shrink-0 ${selectedCategory === catKey ? "bg-white text-black font-bold shadow-lg" : "bg-zinc-900 text-zinc-400 border border-zinc-800"}`}>{cat.name}</button>
          );
        })}
      </div>

      <div className="flex-1 px-6 py-6" style={{ paddingBottom: BOTTOM_CHROME_HEIGHT + 24 }}>
        {loading ? (
          <div className="py-20 text-center text-zinc-600 text-xs uppercase tracking-widest">Loading...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-20 text-center text-zinc-600 text-xs uppercase tracking-widest">상품이 없습니다</div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredProducts.map((product) => (
              <motion.div key={product.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col shadow-xl">
                <div className="relative aspect-video bg-zinc-900 overflow-hidden flex items-center justify-center">
                  {product.image_url ? <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" /> : <Zap className="w-10 h-10 text-zinc-700" />}
                  <span className={`absolute top-3 left-3 px-2 py-1 text-[10px] font-bold rounded-md ${product.is_digital ? "bg-purple-600 text-white" : "bg-zinc-800 text-zinc-300"}`}>{product.is_digital ? "DIGITAL" : "GEAR"}</span>
                </div>
                <div className="p-5 flex-1">
                  <h3 className="text-xl font-bold mb-2 uppercase" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>{product.name}</h3>
                  <p className="text-xs text-zinc-500 mb-4 line-clamp-2 leading-relaxed">{product.description}</p>
                  <div className="flex items-center justify-between mt-auto">
                    <p className="text-xl font-bold text-white">{(product.price || 0).toLocaleString()}원</p>
                    <button onClick={() => setSelectedProduct(product)} className="px-5 py-2.5 bg-white text-black text-xs font-bold rounded-xl active:scale-95 transition-all">상세보기</button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {selectedProduct && (
        <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-sm w-full p-8 shadow-2xl relative">
            <button onClick={() => setSelectedProduct(null)} className="absolute top-6 right-6 text-zinc-500 font-bold">✕</button>
            <h2 className="text-2xl font-bold mb-4 uppercase" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>{selectedProduct.name}</h2>
            <p className="text-sm text-zinc-400 mb-8 leading-relaxed">{selectedProduct.description}</p>
            <div className="p-4 bg-zinc-900 rounded-2xl mb-8 flex justify-between items-center"><span className="text-zinc-500 text-xs">PRICE</span><span className="text-xl font-bold text-white">{(selectedProduct.price || 0).toLocaleString()}원</span></div>
            <button className="w-full py-5 bg-white text-black font-bold rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95" onClick={() => { if (selectedProduct.outlink_url) window.open(selectedProduct.outlink_url, "_system"); setSelectedProduct(null); }}>
              {selectedProduct.is_digital ? <ShieldCheck className="w-5 h-5" /> : null} {selectedProduct.is_digital ? "인앱 결제 진행" : "구매 페이지로 이동"} <ExternalLink className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
