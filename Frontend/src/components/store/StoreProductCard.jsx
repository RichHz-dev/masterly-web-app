import React, { useState } from "react";
import { ShoppingBag } from "lucide-react";

function StoreProductCard({
  product,
  addToCart,
  isLoggedIn,
  currentUser
}) {
  const [selectedSize, setSelectedSize] = useState("M");
  const stockAvailable = product.stockPhysical - product.stockCommitted;
  const isCreditUser = isLoggedIn && currentUser?.creditEnabled;

  return (
    <div className="group relative flex flex-col justify-between h-full bg-white border border-slate-100/80 hover:border-blue-100 hover:shadow-xl rounded-xl p-3 pb-4 transition-all duration-300">
      <div className="relative aspect-[3/4] bg-slate-100 rounded-lg overflow-hidden border border-slate-200 shadow-sm">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        
        {/* Hover Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button
            onClick={() => addToCart(product, 1, selectedSize)}
            className="w-full py-2.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-md flex items-center justify-center gap-1.5 shadow-2xl hover:bg-blue-600 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Agregar
          </button>
        </div>

        {/* Stock Badge */}
        {isCreditUser ? (
          <div className="absolute top-3 left-3 px-2 py-0.5 bg-blue-600 text-white text-[7px] font-black uppercase tracking-widest rounded-sm shadow border border-blue-400">
            A Pedido
          </div>
        ) : (
          <>
            {stockAvailable <= product.minStock && stockAvailable > 0 && (
              <div className="absolute top-3 left-3 px-2 py-0.5 bg-rose-600 text-white text-[7px] font-black uppercase tracking-widest rounded-sm shadow">
                Últimas Unidades
              </div>
            )}
            {stockAvailable <= 0 && (
              <div className="absolute top-3 left-3 px-2 py-0.5 bg-slate-400 text-white text-[7px] font-black uppercase tracking-widest rounded-sm shadow">
                A Pedido
              </div>
            )}
          </>
        )}
      </div>

      <div className="mt-3 space-y-2.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start">
            <span className="text-[9px] font-bold text-blue-600 uppercase tracking-[0.2em]">{product.category}</span>
            <div className="text-sm font-black text-slate-950">S/ {product.price}</div>
          </div>
          <h3 className="font-bold text-slate-800 text-xs tracking-tight line-clamp-1 mt-0.5">{product.name}</h3>
          
          <div className="mt-1 flex items-center justify-between text-[8px] font-bold uppercase tracking-widest text-slate-400">
            {isCreditUser ? <span className="text-blue-500">Garantía Producción</span> : <span>{Math.max(0, stockAvailable)} disponibles</span>}
          </div>
        </div>

        {/* Size Selector Pills row */}
        <div className="space-y-1">
          <span className="text-[8px] font-black uppercase text-slate-400 tracking-wider">Talla:</span>
          <div className="flex gap-1">
            {["S", "M", "L", "XL"].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSelectedSize(sz)}
                className={`flex-1 py-1 text-[9px] font-bold transition-all rounded ${
                  selectedSize === sz 
                    ? "bg-blue-600 text-white shadow-sm font-black" 
                    : "bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700 border border-slate-150"
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => addToCart(product, 1, selectedSize)}
          className="w-full py-2 bg-slate-50 hover:bg-blue-50 hover:text-blue-600 text-slate-700 text-[9px] font-black uppercase tracking-widest rounded transition-colors border border-slate-100"
        >
          Agregar Talla {selectedSize}
        </button>
      </div>
    </div>
  );
}

export default StoreProductCard;
