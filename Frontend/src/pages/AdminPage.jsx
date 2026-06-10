import React, { useState } from "react";
import {
  ShoppingBag,
  Package,
  Truck,
  Users,
  ChevronRight,
  Plus,
  Search,
  Filter,
  AlertCircle,
  Clock,
  CheckCircle2,
  ClipboardList,
  User,
  History,
  LayoutDashboard,
  Eye,
  EyeOff,
  Globe,
  X,
  Edit3,
  CreditCard,
  FileText,
  UserPlus,
  Banknote,
  TrendingUp
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import SidebarItem from "../components/ui/SidebarItem";
import StatCard from "../components/ui/StatCard";

function AdminPage({
  products,
  setProducts,
  productionOrders,
  setProductionOrders,
  createProductionOrder,
  updateStage,
  users,
  setUsers,
  orders,
  setOrders,
  handleShipOrder,
  kardex,
  onAddStock,
  invoices,
  setInvoices,
  suppliers,
  setSuppliers,
  currentUser,
  setIsLoggedIn,
  setCurrentUser,
  setView
}) {
  const [adminTab, setAdminTab] = useState("dashboard");

  return (
    <div className="space-y-6">
      {currentUser && currentUser.role === "admin" ? (
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full lg:w-64 bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl lg:sticky lg:top-24 h-fit">
            <div className="space-y-4">
              <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                <span className="font-serif italic font-black text-xs text-blue-500 uppercase tracking-widest">
                  Masterly ERP
                </span>
                <span className="text-[8px] font-bold bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded uppercase tracking-wider">
                  Admin Active
                </span>
              </div>
              
              <SidebarItem
                active={adminTab === "dashboard"}
                onClick={() => setAdminTab("dashboard")}
                icon={LayoutDashboard}
                label="Dashboard"
              />
              
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4 py-2 mt-4">Comercio</div>
              <SidebarItem
                active={adminTab === "sales"}
                onClick={() => setAdminTab("sales")}
                icon={Banknote}
                label="Gestionar Ventas"
              />
              <SidebarItem
                active={adminTab === "ecommerce"}
                onClick={() => setAdminTab("ecommerce")}
                icon={ShoppingBag}
                label="Portal E-commerce"
              />
              
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4 py-2 mt-4">Logística</div>
              <SidebarItem
                active={adminTab === "inventory"}
                onClick={() => setAdminTab("inventory")}
                icon={Package}
                label="Almacén & Kardex"
              />
              <SidebarItem
                active={adminTab === "invoices"}
                onClick={() => setAdminTab("invoices")}
                icon={ClipboardList}
                label="Comprobantes"
              />
              <SidebarItem
                active={adminTab === "production"}
                onClick={() => setAdminTab("production")}
                icon={ClipboardList}
                label="Producción (OP)"
              />
              
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4 py-2 mt-4">Cuentas</div>
              <SidebarItem
                active={adminTab === "users"}
                onClick={() => setAdminTab("users")}
                icon={Users}
                label="Gestionar Usuarios"
              />
              <SidebarItem
                active={adminTab === "suppliers"}
                onClick={() => setAdminTab("suppliers")}
                icon={Truck}
                label="Proveedores"
              />
              
              <div className="mt-8 p-4 bg-slate-950/50 rounded-xl border border-slate-800/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-800 overflow-hidden">
                    <img
                      src={`https://ui-avatars.com/api/?name=${currentUser?.name}&background=0f172a&color=fff`}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      alt=""
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{currentUser?.name}</p>
                    <button 
                      onClick={() => {
                        setIsLoggedIn(false);
                        setCurrentUser(null);
                        setView("store");
                      }} 
                      className="text-[10px] text-slate-500 underline cursor-pointer hover:text-red-400"
                    >
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Admin Content */}
          <section className="flex-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={adminTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {adminTab === "dashboard" && (
                  <AdminDashboard 
                    products={products} 
                    productionOrders={productionOrders} 
                    users={users} 
                    orders={orders} 
                  />
                )}
                
                {adminTab === "inventory" && (
                  <InventoryView
                    products={products}
                    kardex={kardex}
                    onNewProduction={createProductionOrder}
                    onAddStock={onAddStock}
                  />
                )}
                
                {adminTab === "invoices" && (
                  <InvoicesView
                    invoices={invoices}
                    onCancelInvoice={(id) => {
                      setInvoices((prev) => 
                        prev.map((inv) => inv.id === id ? { ...inv, status: "Anulado" } : inv)
                      );
                    }}
                  />
                )}
                
                {adminTab === "production" && (
                  <ProductionView
                    productionOrders={productionOrders}
                    products={products}
                    salesOrders={orders}
                    updateStage={updateStage}
                    setProductionOrders={setProductionOrders}
                  />
                )}
                
                {adminTab === "suppliers" && (
                  <SuppliersView
                    suppliers={suppliers}
                    onAddSupplier={(s) => setSuppliers((prev) => [...prev, s])}
                  />
                )}
                
                {adminTab === "sales" && (
                  <SalesManagementView
                    orders={orders}
                    products={products}
                    onShipOrder={handleShipOrder}
                    onUpdateOrder={(id, updates) => {
                      setOrders((prev) => 
                        prev.map((o) => o.id === id ? { ...o, ...updates } : o)
                      );
                    }}
                  />
                )}
                
                {adminTab === "users" && (
                  <UsersManagementView
                    users={users}
                    onUpdateUser={(id, updates) => {
                      setUsers((prev) => 
                        prev.map((u) => u.id === id ? { ...u, ...updates } : u)
                      );
                    }}
                    onAddUser={(user) => setUsers((prev) => [...prev, user])}
                  />
                )}
                
                {adminTab === "ecommerce" && (
                  <EcommerceView
                    products={products}
                    onUpdateProduct={(id, updates) => {
                      setProducts((prev) => 
                        prev.map((p) => p.id === id ? { ...p, ...updates } : p)
                      );
                    }}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </section>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20">
          <AlertCircle className="w-16 h-16 text-rose-500 mb-4" />
          <h2 className="text-2xl font-serif italic font-bold">Sin Autorización</h2>
          <p className="text-slate-500 mb-8">No tienes permisos para acceder al área administrativa.</p>
          <button 
            onClick={() => {
              setView("store");
            }} 
            className="px-8 py-3 bg-slate-900 text-white font-bold rounded-lg shadow-xl"
          >
            Volver a la Tienda
          </button>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------
   SUB-VIEWS DEFINED BELOW FOR ENCAPSULATION
   ------------------------------------------------------------------------- */

function AdminDashboard({ products, productionOrders, users, orders }) {
  const lowStock = products.filter((p) => p.stockPhysical - p.stockCommitted <= p.minStock);
  const activeOPs = productionOrders.filter((op) => op.currentStage !== "Finalizado");
  const totalSales = orders.reduce((acc, o) => acc + o.total, 0);
  const totalCustomers = users.filter((u) => u.role === "customer").length;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Ventas Totales" value={`S/ ${totalSales.toLocaleString()}`} icon={TrendingUp} trend="+8.4%" color="emerald" />
        <StatCard label="Cartera Clientes" value={totalCustomers.toString()} icon={Users} trend="Creciendo" color="blue" />
        <StatCard label="Órdenes Activas" value={activeOPs.length.toString()} icon={ClipboardList} trend="Normal" color="indigo" />
        <StatCard label="Alertas de Stock" value={lowStock.length.toString()} icon={AlertCircle} trend={lowStock.length > 0 ? "Crítico" : "Ok"} color={lowStock.length > 0 ? "rose" : "emerald"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-700">Resumen de Producción Activa</h2>
            <button className="text-xs font-bold text-blue-600 hover:underline">Ver reporte</button>
          </div>
          <div className="p-4 space-y-4">
            {productionOrders.slice(0, 3).map((op) => {
              const firstItem = op.items?.[0];
              const product = products.find((p) => p.id === firstItem?.productId);
              const itemCount = op.items?.length || 0;
              return (
                <div key={op.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-12 bg-white rounded-lg border border-slate-200 overflow-hidden group">
                        {product ? (
                          <img src={product.image} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-slate-400 text-[10px]">OP</div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-slate-800 truncate">
                          {itemCount > 1 ? `Lote Mixto (${itemCount} modelos)` : firstItem?.productName || "Orden s/n"}
                        </div>
                        <div className="text-[10px] uppercase font-bold text-slate-400">Iniciado: {op.startDate}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-slate-900">{op.progress}%</div>
                      <div className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                        op.currentStage === "Corte" 
                          ? "bg-blue-100 text-blue-700" 
                          : op.currentStage === "Costura" 
                            ? "bg-indigo-100 text-indigo-700" 
                            : "bg-purple-100 text-purple-700"
                      }`}>
                        {op.currentStage}
                      </div>
                    </div>
                  </div>
                  <div className="h-1 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-700 ${
                      op.currentStage === "Corte" 
                        ? "bg-blue-500" 
                        : op.currentStage === "Costura" 
                          ? "bg-indigo-500" 
                          : "bg-purple-500"
                    }`} style={{ width: `${op.progress}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col space-y-4 border-t-4 border-t-rose-500">
          <h2 className="font-bold text-slate-700">Alertas Kardex</h2>
          <div className="space-y-3 overflow-auto">
            {lowStock.length === 0 ? (
              <div className="text-center py-8 text-slate-400 italic text-sm">No hay alertas activas</div>
            ) : (
              lowStock.map((p) => (
                <div key={p.id} className="p-3 bg-red-50 border-l-4 border-red-500 rounded flex justify-between items-start">
                  <div className="pr-2">
                    <p className="text-[10px] font-bold text-red-700 uppercase leading-none mb-1">Stock Crítico</p>
                    <p className="text-sm font-medium text-slate-700">{p.name}</p>
                  </div>
                  <span className="text-xs font-bold text-red-700 underline cursor-pointer">Pedir</span>
                </div>
              ))
            )}
          </div>
          <button className="w-full py-2 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200">
            Generar OC Automática
          </button>
        </div>
      </div>
    </div>
  );
}

function InventoryView({
  products,
  kardex,
  onNewProduction,
  onAddStock
}) {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [incomeItems, setIncomeItems] = useState([]);
  const [tempProductId, setTempProductId] = useState("");
  const [tempQuantity, setTempQuantity] = useState(10);

  const handleAddItem = () => {
    if (!tempProductId) return;
    setIncomeItems((prev) => [...prev, { productId: tempProductId, quantity: tempQuantity }]);
    setTempProductId("");
    setTempQuantity(10);
  };

  const handleRemoveItem = (index) => {
    setIncomeItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleIncomeSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const reason = formData.get("reason");
    const docRef = formData.get("docRef");
    const location = formData.get("location");
    if (incomeItems.length === 0) {
      alert("Debe agregar al menos un producto.");
      return;
    }
    incomeItems.forEach((item) => {
      onAddStock(item.productId, item.quantity, reason, docRef, location);
    });
    setIsModalOpen(false);
    setIncomeItems([]);
  };

  const openAddStock = (productId) => {
    if (productId) {
      setIncomeItems([{ productId, quantity: 10 }]);
    } else {
      setIncomeItems([]);
    }
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Control de Almacén</h2>
          <p className="text-xs font-medium text-slate-500 italic font-serif">Gestión de existencias producidas y movimientos de inventario terminado.</p>
        </div>
        <button
          onClick={() => openAddStock()}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 active:scale-95"
        >
          <Package className="w-4 h-4" /> Registrar Ingreso
        </button>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200"
            >
              <div className="p-8 space-y-6 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase">Ingreso de Producción</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Entrada de prendas terminadas a almacén</p>
                  </div>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:bg-red-50 hover:text-red-500 transition-colors">
                    <X className="w-5 h-5 animate-pulse" />
                  </button>
                </div>

                <div className="space-y-4 bg-slate-50/50 p-5 rounded-2xl border border-slate-200 shadow-inner">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-1">Agregar Prenda o Modelo</label>
                    <div className="flex gap-2">
                      <select
                        value={tempProductId}
                        onChange={(e) => setTempProductId(e.target.value)}
                        className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none font-bold text-slate-700 focus:ring-2 focus:ring-blue-500/20"
                      >
                        <option value="" disabled>Seleccione modelo...</option>
                        {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                      <input
                        type="number"
                        value={tempQuantity}
                        onChange={(e) => setTempQuantity(Number(e.target.value))}
                        min="1"
                        className="w-24 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none font-mono font-black focus:ring-2 focus:ring-blue-500/20"
                      />
                      <button
                        type="button"
                        onClick={handleAddItem}
                        className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-200 active:scale-90"
                      >
                        <Plus className="w-5 h-5 hover:rotate-90 transition-transform" />
                      </button>
                    </div>
                  </div>

                  {incomeItems.length > 0 ? (
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-1">Prendas a Ingresar</label>
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                        {incomeItems.map((item, idx) => {
                          const product = products.find((p) => p.id === item.productId);
                          return (
                            <div key={idx} className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-blue-500">
                              <div className="min-w-0">
                                <p className="text-xs font-black text-slate-900 uppercase truncate">{product?.name}</p>
                                <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">Cant: {item.quantity} Uds</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(idx)}
                                className="p-1.5 text-slate-300 hover:text-red-500 transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="py-8 text-center border-2 border-dashed border-slate-150 rounded-xl">
                      <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest font-mono">Agregue prendas de la lista</p>
                    </div>
                  )}
                </div>

                <form onSubmit={handleIncomeSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Ubicación (Almacén)</label>
                      <input name="location" placeholder="Ejem: ESTANTE-1" className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm outline-none font-bold uppercase focus:ring-2 focus:ring-blue-500/20" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Nro Parte / Guía</label>
                      <div className="relative">
                        <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input name="docRef" placeholder="PIN-001" className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm outline-none font-mono focus:ring-2 focus:ring-blue-500/20" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Taller de Origen / Motivo</label>
                    <input name="reason" placeholder="Ejem: Ingreso del Taller de Costura o Lote #XX" required className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm outline-none font-medium focus:ring-2 focus:ring-blue-500/20" />
                  </div>

                  <button
                    type="submit"
                    disabled={incomeItems.length === 0}
                    className={`w-full py-4 text-white font-black uppercase tracking-widest rounded-xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 ${
                      incomeItems.length > 0 ? "bg-slate-950 hover:bg-blue-600" : "bg-slate-300 cursor-not-allowed text-slate-500 shadow-none"
                    }`}
                  >
                    <Package className="w-5 h-5 animate-bounce" /> Confirmar Ingreso al Inventario
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-4">
        {products.map((p) => (
          <div key={p.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="p-5 flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-slate-50 rounded-xl overflow-hidden border border-slate-200 p-1">
                  <img src={p.image} alt="" className="w-full h-full object-cover rounded-lg" referrerPolicy="no-referrer" />
                </div>
                <div>
                  <h4 className="font-black text-slate-900 text-base uppercase tracking-tight leading-tight">{p.name}</h4>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded border border-blue-105">
                      ID: {p.id.padStart(3, "0")}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      {p.category}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-8">
                <div className="text-center">
                  <div className="text-[9px] text-slate-400 uppercase font-black tracking-[0.2em] mb-0.5 font-mono">Físico</div>
                  <div className="text-xl font-black text-slate-950">
                    {p.stockPhysical} <span className="text-[10px] font-normal text-slate-400 uppercase tracking-widest ml-0.5">uds</span>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-[9px] text-slate-400 uppercase font-black tracking-[0.2em] mb-0.5 font-mono">Comprometido</div>
                  <div className="text-xl font-black text-blue-600">
                    {p.stockCommitted} <span className="text-[10px] font-normal text-slate-400 uppercase tracking-widest ml-0.5">uds</span>
                  </div>
                </div>
                <div className="text-center bg-blue-50 px-4 py-2 rounded-xl border border-blue-100">
                  <div className="text-[9px] text-blue-500 uppercase font-black tracking-[0.2em] mb-0.5 font-mono">Web (Disponible)</div>
                  <div className={`text-2xl font-black ${p.stockPhysical - p.stockCommitted <= p.minStock ? "text-rose-600" : "text-blue-700"}`}>
                    {p.stockPhysical - p.stockCommitted} <span className="text-xs font-normal text-blue-400 uppercase tracking-widest ml-1">uds</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openAddStock(p.id)}
                    className="p-3 bg-white text-blue-600 rounded-xl hover:bg-blue-50 transition-all border border-slate-200 shadow-sm shadow-blue-900/5 active:scale-95 group"
                    title="Añadir Stock"
                  >
                    <Plus className="w-5 h-5 group-hover:scale-125 transition-transform" />
                  </button>
                  <button
                    onClick={() => onNewProduction([{ product: p, quantity: 10 }])}
                    className="p-3 bg-white text-slate-600 rounded-xl hover:bg-slate-50 transition-all border border-slate-200 shadow-sm active:scale-95"
                    title="Producir más"
                  >
                    <ClipboardList className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setSelectedProduct(selectedProduct?.id === p.id ? null : p)}
                    className={`p-3 rounded-xl transition-all border shadow-sm active:scale-95 ${
                      selectedProduct?.id === p.id 
                        ? "bg-slate-950 text-white border-slate-950 shadow-slate-900/20" 
                        : "bg-white text-slate-600 hover:bg-slate-50 border-slate-200"
                    }`}
                    title="Ver Historial (Kardex)"
                  >
                    <History className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            <AnimatePresence>
              {selectedProduct?.id === p.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-slate-50/55 border-t border-slate-100 p-6 overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h5 className="font-black text-slate-900 text-[10px] uppercase tracking-[0.2em] flex items-center gap-2">
                       🚀 Movimientos Recientes de Kardex
                    </h5>
                    <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline px-3 py-1 bg-white border border-slate-200 rounded-lg shadow-sm font-sans">
                      Exportar Reporte
                    </button>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xl shadow-slate-950/5">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 text-slate-400 text-[9px] uppercase font-black tracking-widest border-b border-slate-200 font-mono">
                        <tr>
                          <th className="px-6 py-4">Fecha</th>
                          <th className="px-6 py-4">Operación</th>
                          <th className="px-6 py-4">Referencia / Glosa</th>
                          <th className="px-6 py-4 text-right">Cantidad</th>
                          <th className="px-6 py-4 text-right">Saldo Final</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 italic text-sm font-serif">
                        {kardex.filter((k) => k.productId === p.id).reverse().map((entry) => (
                          <tr key={entry.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="px-6 py-4 font-mono text-[11px] text-slate-500">
                              {entry.date}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                                entry.type === "Ingreso" 
                                  ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                                  : "bg-rose-50 text-rose-600 border-rose-100"
                              }`}>
                                {entry.type}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-slate-600 font-sans not-italic">
                              <div className="font-bold text-slate-800 text-xs">{entry.reason}</div>
                              <div className="flex items-center gap-3 mt-1.5">
                                {entry.documentRef && (
                                  <div className="text-[9px] font-black text-indigo-600 flex items-center gap-1 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                                    <FileText className="w-3 h-3" /> {entry.documentRef}
                                  </div>
                                )}
                                {entry.location && (
                                  <div className="text-[9px] font-black text-amber-600 flex items-center gap-1 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100">
                                    <Globe className="w-3 h-3" /> {entry.location}
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className={`px-6 py-4 text-right font-black text-sm font-mono ${entry.type === "Ingreso" ? "text-emerald-600" : "text-rose-600"}`}>
                              {entry.type === "Ingreso" ? "+" : "-"}{entry.quantity}
                            </td>
                            <td className="px-6 py-4 text-right font-black text-slate-950 text-base font-mono">{entry.balance}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductionView({ productionOrders, products, salesOrders, updateStage, setProductionOrders }) {
  const [selectedOP, setSelectedOP] = useState(null);
  const [showProductSelector, setShowProductSelector] = useState(null);

  const updateExtras = (opId, productId, extras) => {
    setProductionOrders((prev) => prev.map(
      (op) => op.id === opId ? {
        ...op,
        items: op.items.map(
          (item) => item.productId === productId ? { ...item, quantityExtras: extras } : item
        )
      } : op
    ));
  };

  const addExtraProduct = (opId, product) => {
    setProductionOrders((prev) => prev.map((op) => {
      if (op.id !== opId) return op;
      const existing = op.items.find((i) => i.productId === product.id);
      if (existing) {
        alert("Este producto ya está en la lista de producción.");
        return op;
      }
      return {
        ...op,
        items: [...op.items, {
          productId: product.id,
          productName: product.name,
          quantityOrdered: 0,
          quantityExtras: 1
        }]
      };
    }));
    setShowProductSelector(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-emerald-500";
      case "in-progress":
        return "bg-blue-500 animate-pulse";
      default:
        return "bg-slate-200";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Órdenes de Producción (OP)</h2>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold hover:border-slate-300 transition-all shadow-sm uppercase tracking-wider font-mono">Filtrar Etapa</button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {productionOrders.map((op) => {
          const firstItem = op.items?.[0];
          const product = products.find((p) => p.id === firstItem?.productId);
          const salesOrder = op.orderId ? salesOrders.find((o) => o.id === op.orderId) : null;
          return (
            <div key={op.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow border-t-4 border-t-blue-500">
              <div className="p-6">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex gap-4">
                    <div className="w-14 h-16 bg-slate-50 border border-slate-200 rounded-xl overflow-hidden group">
                      {product ? (
                        <img src={product.image} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                          <span className="text-[10px] font-black uppercase leading-none font-mono">OP</span>
                          <span className="text-lg font-bold leading-tight text-slate-700">{op.id.split("-")[1]}</span>
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-xl font-bold text-slate-800 tracking-tight">Fabricación Lote {op.id}</h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
                        {op.orderId && (
                          <div className="flex flex-col gap-1">
                            <span className="flex items-center gap-1 bg-blue-50 text-blue-600 px-2 py-0.5 rounded border border-blue-100 w-fit">
                              <FileText className="w-3 h-3" /> {op.orderId}
                            </span>
                            {salesOrder && (
                              <span className="text-[10px] font-black text-slate-650 uppercase">
                                Cliente: {salesOrder.customerName}
                              </span>
                            )}
                          </div>
                        )}
                        <span className="flex items-center gap-1"> <Clock className="w-3 h-3" /> {op.startDate}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                        <span className="text-slate-650 italic font-sans lowercase font-normal">{op.items.length} modelos en proceso</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest ${op.currentStage === "Finalizado" ? "bg-emerald-100 text-emerald-700 font-mono" : "bg-blue-100 text-blue-700 font-mono"}`}>
                      {op.currentStage}
                    </div>
                    <div className="text-2xl font-black text-slate-900 leading-none tracking-tighter">{Math.round(op.progress)}%</div>
                  </div>
                </div>

                {/* Progress Timeline */}
                <div className="relative h-1 w-full bg-slate-100 rounded-full mb-10 mt-4">
                  <div className="absolute h-full bg-blue-600 rounded-full transition-all duration-700" style={{ width: `${op.progress}%` }} />
                  <div className="absolute -top-1.5 inset-x-0 flex justify-between">
                    {op.stages.map((s, i) => (
                      <div key={s.name} className="flex flex-col items-center">
                        <div className={`w-4 h-4 rounded-full border-4 border-white shadow-sm transition-colors ${getStatusColor(s.status)}`} />
                        <span className="absolute top-6 text-[10px] font-bold uppercase tracking-tighter text-slate-400">{s.name}</span>
                      </div>
                    ))}
                    <div className="flex flex-col items-center">
                      <div className={`w-4 h-4 rounded-full border-4 border-white shadow-sm transition-colors ${op.currentStage === "Finalizado" ? "bg-emerald-500" : "bg-slate-200"}`} />
                      <span className={`absolute top-6 text-[10px] font-bold uppercase tracking-tighter ${op.currentStage === "Finalizado" ? "text-emerald-600" : "text-slate-400"}`}>Fin</span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Contenido de la Producción / Extras</p>
                    <button
                      onClick={() => setShowProductSelector(showProductSelector === op.id ? null : op.id)}
                      className="text-[10px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-1 hover:text-blue-700 transition-colors"
                    >
                      <Plus className="w-3 h-3" /> Añadir otro modelo como extra
                    </button>
                  </div>

                  {showProductSelector === op.id && (
                    <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 grid grid-cols-2 md:grid-cols-4 gap-2 animate-in fade-in slide-in-from-top-2">
                      {products.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => addExtraProduct(op.id, p)}
                          className="bg-white p-2 rounded border border-slate-200 text-left hover:border-blue-400 transition-all group"
                        >
                          <p className="text-[10px] font-bold text-slate-900 group-hover:text-blue-600 truncate">{p.name}</p>
                          <p className="text-[8px] font-medium text-slate-400 uppercase tracking-wider">Añadir como extra</p>
                        </button>
                      ))}
                    </div>
                  )}

                  {op.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-slate-900">{item.productName}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pedido Clientes: {item.quantityOrdered} uds</p>
                        {item.selectedSize && (
                          <span className="inline-block mt-1 text-[8px] font-black uppercase tracking-wider bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded border border-blue-150">
                            Talla: {item.selectedSize}
                          </span>
                        )}
                        {item.sizeDistribution && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {Object.entries(item.sizeDistribution).map(([sz, qty]) => qty > 0 && (
                              <span key={sz} className="text-[8px] font-bold bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-650">
                                Talla {sz}: {qty}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-4">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Extras Almacén</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              value={item.quantityExtras || 0}
                              onChange={(e) => updateExtras(op.id, item.productId, Number(e.target.value))}
                              className="w-16 px-2 py-1 text-xs font-black bg-white border border-slate-200 rounded focus:ring-2 focus:ring-blue-500/20 outline-none font-mono"
                            />
                            <span className="text-[10px] font-bold text-slate-400">UDS</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Total Producción</p>
                          <p className="text-lg font-black text-emerald-700 font-mono">{(item.quantityOrdered || 0) + (item.quantityExtras || 0)} uds</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-12 flex items-center justify-end">
                  <button
                    onClick={() => setSelectedOP(selectedOP === op.id ? null : op.id)}
                    className="flex items-center gap-2 px-5 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold active:scale-95 transition-all shadow-lg shadow-slate-200 font-mono"
                  >
                    Gestión Interfaz <ChevronRight className={`w-4 h-4 transition-transform ${selectedOP === op.id ? "rotate-90" : ""}`} />
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {selectedOP === op.id && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    className="bg-slate-50 border-t border-slate-200 overflow-hidden"
                  >
                    <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                      {op.stages.map((stage) => (
                        <div key={stage.name} className={`p-4 rounded-xl border transition-all ${
                          stage.status === "completed" 
                            ? "bg-white border-slate-200 opacity-75" 
                            : stage.status === "in-progress" 
                              ? "bg-white border-blue-200 shadow-xl shadow-blue-500/5 ring-1 ring-blue-500/10" 
                              : "bg-slate-100 border-slate-200"
                        }`}>
                          <div className="flex items-center justify-between mb-3">
                            <span className={`text-[10px] uppercase font-black tracking-widest ${stage.status === "pending" ? "text-slate-400" : "text-blue-600"}`}>{stage.name}</span>
                            {stage.status === "completed" && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                          </div>
                          
                          <div className="space-y-4">
                            {stage.status === "pending" ? (
                              <button
                                onClick={() => updateStage(op.id, stage.name, "in-progress", "Sastre VIP")}
                                className="w-full py-1.5 bg-white border border-slate-200 text-slate-800 rounded text-[10px] font-bold hover:bg-slate-50 transition-colors uppercase tracking-widest font-mono"
                              >
                                Iniciar
                              </button>
                            ) : (
                              <>
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 text-xs font-bold text-slate-700 italic">
                                    <User className="w-3.5 h-3.5 text-slate-400" /> {stage.responsible || "Asignado"}
                                  </div>
                                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tight font-mono">
                                    {stage.startTime && <div className="flex items-center gap-1">Ent: {stage.startTime.split(" ")[1] || stage.startTime}</div>}
                                    {stage.endTime && <div className="flex items-center gap-1">Sal: {stage.endTime.split(" ")[1] || stage.endTime}</div>}
                                  </div>
                                </div>
                                {stage.status === "in-progress" && (
                                  <button
                                    onClick={() => updateStage(op.id, stage.name, "completed", stage.responsible)}
                                    className="w-full py-1.5 bg-blue-600 text-white rounded text-[10px] font-bold shadow-md shadow-blue-200 active:scale-95 transition-all uppercase tracking-widest"
                                  >
                                    Terminar
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SuppliersView({ suppliers, onAddSupplier }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newSupplier = {
      id: `S${Date.now()}`,
      name: formData.get("name"),
      contact: formData.get("contact"),
      email: formData.get("email"),
      category: formData.get("category")
    };
    onAddSupplier(newSupplier);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Gestión de Proveedores</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all font-mono"
        >
          <Plus className="w-4 h-4 hover:rotate-90 transition-transform" /> Nuevo Proveedor
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm border-t-4 border-t-slate-800">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200 font-mono">
            <tr>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Proveedor</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Categoría</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Contacto</th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {suppliers.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-bold text-slate-800 text-sm tracking-tight">{s.name}</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase font-mono">{s.email}</div>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-650 rounded text-[9px] font-black uppercase border border-slate-200">{s.category}</span>
                </td>
                <td className="px-6 py-4 text-xs text-slate-550 font-medium italic font-serif">{s.contact}</td>
                <td className="px-6 py-4 text-right">
                  <button className="text-blue-600 font-bold text-[10px] uppercase tracking-widest hover:underline font-mono">Ver Historial</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200"
            >
              <div className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">Nuevo Proveedor</h3>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:bg-slate-100">
                    <Plus className="w-5 h-5 rotate-45" />
                  </button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Nombre Empresa</label>
                    <input name="name" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 shadow-inner" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Email</label>
                    <input name="email" type="email" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 shadow-inner" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Contacto</label>
                      <input name="contact" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 shadow-inner" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Categoría</label>
                      <select name="category" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none">
                        <option value="Telas">Telas</option>
                        <option value="Insumos">Insumos</option>
                        <option value="Empaque">Empaque</option>
                        <option value="Transporte">Transporte</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="w-full py-4 bg-slate-950 text-white font-black uppercase tracking-widest rounded-xl shadow-xl hover:bg-blue-600 transition-all active:scale-95 font-mono">
                    Registrar Proveedor
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function EcommerceView({ products, onUpdateProduct }) {
  const [editingId, setEditingId] = useState(null);

  const handleSave = (id, e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onUpdateProduct(id, {
      name: formData.get("name"),
      category: formData.get("category"),
      price: Number(formData.get("price")),
      description: formData.get("description")
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Globe className="w-6 h-6 text-blue-600" /> Gestión E-commerce
          </h2>
          <p className="text-xs font-medium text-slate-500 italic font-serif">Administra la presencia de Masterly en la web y canales digitales</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {products.map((p) => (
          <div key={p.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <form onSubmit={(e) => handleSave(p.id, e)} className="p-5 flex items-center gap-6 flex-wrap md:flex-nowrap">
              <div className="flex items-center gap-4 min-w-[240px]">
                <div className="w-16 h-20 bg-slate-50 rounded-lg overflow-hidden border border-slate-200 shadow-inner group">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all" referrerPolicy="no-referrer" />
                </div>
                <div className="space-y-1">
                  {editingId === p.id ? (
                    <div className="space-y-2">
                      <input
                        name="name"
                        defaultValue={p.name}
                        className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded text-sm font-black uppercase tracking-tight"
                      />
                      <select
                        name="category"
                        defaultValue={p.category}
                        className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded text-[9px] font-black uppercase tracking-widest text-blue-600"
                      >
                        <option value="Formal">Formal</option>
                        <option value="Casual">Casual</option>
                        <option value="Exterior">Exterior</option>
                      </select>
                    </div>
                  ) : (
                    <>
                      <h4 className="font-black text-slate-900 text-sm leading-tight uppercase tracking-tight">{p.name}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                          {p.category}
                        </span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                          REF: {p.id.padStart(4, "0")}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-1 items-center justify-between gap-8 border-l border-slate-100 pl-8">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] block font-mono">Precio Web</label>
                  <div className="flex items-center gap-2">
                    {editingId === p.id ? (
                      <input name="price" type="number" defaultValue={p.price} className="w-20 px-2 py-1 bg-slate-50 border border-slate-200 rounded text-sm font-mono font-bold font-mono" />
                    ) : (
                      <span className="text-lg font-black text-slate-950 font-mono tracking-tighter">S/ {p.price.toFixed(2)}</span>
                    )}
                    <button type="button" onClick={() => setEditingId(editingId === p.id ? null : p.id)} className="p-1 hover:bg-slate-100 rounded text-slate-400 transition-colors">
                      <Edit3 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] block font-mono">Visibilidad</label>
                  <button
                    type="button"
                    onClick={() => onUpdateProduct(p.id, { isPublic: !p.isPublic })}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[10px] font-black uppercase tracking-widest transition-all ${
                      p.isPublic 
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100" 
                        : "bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {p.isPublic ? <><Eye className="w-3 h-3 animate-pulse" /> Público</> : <><EyeOff className="w-3 h-3" /> Oculto</>}
                  </button>
                </div>

                <div className="space-y-1 flex-1 max-w-[250px]">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] block text-right font-mono">Descripción Store</label>
                  {editingId === p.id ? (
                    <textarea name="description" defaultValue={p.description} className="w-full px-2 py-1 bg-slate-50 border border-slate-200 rounded text-[11px] font-medium min-h-[60px]" />
                  ) : (
                    <p className="text-[11px] text-slate-500 font-medium italic line-clamp-2 leading-tight text-right font-serif">
                      {p.description || "Sin descripción asignada para el portal web."}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  {editingId === p.id ? (
                    <>
                      <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest shadow-xl shadow-blue-900/10 active:scale-95 transition-all font-mono">
                        Guardar
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all active:scale-95 font-mono"
                      >
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => setEditingId(p.id)} className="px-4 py-2 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest shadow-xl shadow-slate-900/10 hover:bg-blue-600 transition-all active:scale-95 font-mono">
                      Modificar
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-white font-serif italic text-lg font-bold">Resumen de Ventas Web</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1 font-mono">Hoy</p>
              <p className="text-2xl font-black text-white tracking-tighter font-mono">S/ 480.00</p>
            </div>
            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1 font-mono">Pedidos</p>
              <p className="text-2xl font-black text-white tracking-tighter font-mono">04</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SalesManagementView({
  orders,
  products,
  onUpdateOrder,
  onShipOrder
}) {
  const [filter, setFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filteredOrders = orders.filter((o) => filter === "all" || o.type === filter);

  const handleStatusChange = (orderId, newStatus) => {
    onUpdateOrder(orderId, { status: newStatus });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Banknote className="w-6 h-6 text-emerald-600" /> Gestión de Ventas
          </h2>
          <p className="text-xs font-medium text-slate-500 italic font-serif">Control de ingresos, pedidos personalizados y cobranza</p>
        </div>
        <div className="flex gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm font-mono">
          <button onClick={() => setFilter("all")} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filter === "all" ? "bg-slate-900 text-white" : "text-slate-500 hover:bg-slate-50"}`}>Todos</button>
          <button onClick={() => setFilter("direct")} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filter === "direct" ? "bg-emerald-600 text-white" : "text-slate-500 hover:bg-slate-50"}`}>Venta Directa</button>
          <button onClick={() => setFilter("pedido")} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filter === "pedido" ? "bg-blue-600 text-white" : "text-slate-500 hover:bg-slate-50"}`}>A Pedido</button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200 font-mono">
            <tr>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Orden / Fecha</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Cliente</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Tipo / Estado</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Total / Cobro</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredOrders.map((order) => (
              <tr key={order.id} className="hover:bg-slate-50/50 transition-colors group">
                <td className="px-6 py-4">
                  <div className="font-mono text-xs font-black text-slate-900">{order.id}</div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tight font-mono">{order.date}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-black text-slate-400 text-[10px] border border-slate-200 uppercase font-mono">
                      {order.customerName.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-800 leading-none">{order.customerName}</div>
                      <div className="text-[9px] text-slate-400 font-bold uppercase mt-1 tracking-tighter">ID: {order.userId}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1.5">
                    <span className={`w-fit px-2 py-0.5 rounded-sm text-[9px] font-black uppercase tracking-widest border font-mono ${
                      order.type === "pedido" 
                        ? "bg-blue-50 text-blue-700 border-blue-200" 
                        : "bg-emerald-50 text-emerald-700 border-emerald-200"
                    }`}>
                      {order.type === "pedido" ? "A Pedido" : "Directa"}
                    </span>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`text-[10px] font-bold border-none bg-transparent focus:ring-0 p-0 cursor-pointer font-mono ${
                        order.status === "Pagado Total" 
                          ? "text-emerald-600" 
                          : order.status === "Pagado Parcial" 
                            ? "text-blue-600" 
                            : "text-amber-650"
                      }`}
                    >
                      <option value="Pendiente">Pendiente</option>
                      <option value="Pagado Parcial">Pagado Parcial</option>
                      <option value="Pagado Total">Pagado Total</option>
                      <option value="En Producción">En Producción</option>
                      <option value="Enviado">Enviado</option>
                    </select>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="space-y-1">
                    <div className="text-sm font-black text-slate-950 font-mono tracking-tighter">S/ {order.total.toFixed(2)}</div>
                    {order.type === "pedido" && order.initialPayment && (
                      <div className="flex flex-col gap-0.5">
                        <div className="text-[9px] text-slate-400 font-bold uppercase font-mono">Inicial: S/ {order.initialPayment}</div>
                        <div className="flex items-center gap-1 font-mono">
                          <div className="h-1 w-12 bg-slate-105 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500" style={{ width: `${(order.initialPayment / order.total) * 100}%` }} />
                          </div>
                          <span className="text-[8px] font-black text-emerald-600">{Math.round((order.initialPayment / order.total) * 100)}%</span>
                        </div>
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-right flex items-center justify-end gap-2 font-mono">
                  {order.status !== "Enviado" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onShipOrder(order.id);
                      }}
                      className="px-3 py-1.5 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-lg shadow-emerald-500/20 hover:bg-emerald-700 transition-all active:scale-95 flex items-center gap-1.5"
                    >
                      <Truck className="w-3.5 h-3.5" /> Despachar
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)}
                    className="p-2 hover:bg-white hover:shadow-md rounded-lg text-slate-400 hover:text-blue-600 transition-all border border-transparent hover:border-slate-100"
                  >
                    <ChevronRight className={`w-4 h-4 transition-transform ${selectedOrder?.id === order.id ? "rotate-90" : ""}`} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="text-sms font-black uppercase tracking-widest text-slate-400">Detalle de Productos</h3>
                <div className="space-y-3">
                  {selectedOrder.items.map((item, idx) => {
                    const product = products.find((p) => p.id === item.productId);
                    return (
                      <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-12 bg-white rounded border border-slate-200 overflow-hidden">
                            {product ? (
                              <img src={product.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="w-full h-full bg-slate-100" />
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900">{product?.name || `REF: ${item.productId}`}</p>
                            <p className="text-[10px] text-slate-500 font-medium">Cant: {item.quantity} x S/ {item.price}</p>
                            {item.selectedSize && (
                              <span className="inline-block mt-1 text-[8px] font-black uppercase tracking-wider bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded border border-blue-150">
                                Talla: {item.selectedSize}
                              </span>
                            )}
                            {item.sizeDistribution && (
                              <div className="flex flex-wrap gap-1 mt-1 font-mono">
                                {Object.entries(item.sizeDistribution).map(([sz, quantity]) => quantity > 0 && (
                                  <span key={sz} className="text-[8px] font-bold bg-slate-105 border border-slate-200 px-1 py-0.5 rounded text-slate-605">
                                    Talla {sz}: {quantity}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <span className="text-xs font-black text-slate-900 font-mono">S/ {(item.quantity * item.price).toFixed(2)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {selectedOrder.type === "pedido" && selectedOrder.installments && (
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-blue-600 flex items-center gap-2">
                    <CalendarClock className="w-4 h-4" /> Plan de Cuotas
                  </h3>
                  <div className="space-y-3 font-mono">
                    {selectedOrder.installments.map((inst, idx) => (
                      <div key={idx} className="p-3 border border-blue-100 bg-blue-50/30 rounded-xl flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-black text-blue-900 uppercase">Cuota {idx + 1} de {inst.total}</p>
                          <p className="text-[10px] text-blue-500 font-bold uppercase tracking-widest">Vence: {inst.dueDate}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black text-blue-950">S/ {inst.amount}</p>
                          <span className="text-[8px] font-black uppercase px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full font-serif font-bold">Pendiente</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InvoicesView({ invoices, onCancelInvoice }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");

  const filtered = invoices.filter((inv) => {
    const matchesSearch = inv.customerName.toLowerCase().includes(searchTerm.toLowerCase()) 
      || inv.number.includes(searchTerm) 
      || inv.customerDocument.includes(searchTerm);
    const matchesType = filterType === "all" || inv.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-indigo-600" /> Registro de Comprobantes
          </h2>
          <p className="text-xs font-medium text-slate-500 italic font-serif">Historial legal de Boletas y Facturas emitidas por Masterly</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por cliente, DNI/RUC o número..."
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm font-mono">
          <button onClick={() => setFilterType("all")} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filterType === "all" ? "bg-indigo-600 text-white" : "text-slate-500"}`}>Todos</button>
          <button onClick={() => setFilterType("Boleta")} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filterType === "Boleta" ? "bg-indigo-600 text-white" : "text-slate-500"}`}>Boletas</button>
          <button onClick={() => setFilterType("Factura")} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filterType === "Factura" ? "bg-indigo-600 text-white" : "text-slate-500"}`}>Facturas</button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200 font-mono">
            <tr>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Comprobante</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Cliente / Documento</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Fecha / Estado</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Total (Inc. IGV)</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((inv) => (
              <tr key={inv.id} className="hover:bg-slate-50/5 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-black text-slate-900 text-sm tracking-tight font-mono">{inv.series}-{inv.number}</div>
                  <div className="text-[9px] font-bold text-indigo-500 uppercase tracking-[0.1em] font-mono">{inv.type}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-bold text-slate-800">{inv.customerName}</div>
                  <div className="text-[10px] font-mono text-slate-400">{inv.customerDocument}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-xs text-slate-500 font-medium mb-1 font-mono">{inv.date}</div>
                  <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase font-mono ${inv.status === "Emitido" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-red-50 text-red-650 border border-red-100"}`}>
                    {inv.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="font-mono font-black text-slate-950">S/ {inv.total.toFixed(2)}</div>
                  <div className="text-[9px] text-slate-400 font-mono">IGV: S/ {inv.igv.toFixed(2)}</div>
                </td>
                <td className="px-6 py-4 text-right font-mono">
                  <div className="flex items-center justify-end gap-2">
                    <button className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:text-indigo-600 hover:bg-white hover:shadow-md transition-all">
                      <Eye className="w-4 h-4" />
                    </button>
                    {inv.status === "Emitido" && (
                      <button
                        onClick={() => {
                          if (confirm("¿Está seguro de anular este comprobante?")) onCancelInvoice(inv.id);
                        }}
                        className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:text-red-600 hover:bg-white hover:shadow-md transition-all"
                      >
                        <AlertCircle className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-20 text-center text-slate-400 font-serif italic">
                  No se encontraron comprobantes emitidos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UsersManagementView({
  users,
  onUpdateUser,
  onAddUser
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const handleOpenModal = (user) => {
    setEditingUser(user || null);
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const userData = {
      name: formData.get("name"),
      email: formData.get("email"),
      role: formData.get("role"),
      creditEnabled: formData.get("creditEnabled") === "true",
      creditLimit: Number(formData.get("creditLimit") || 0)
    };
    if (editingUser) {
      onUpdateUser(editingUser.id, userData);
    } else {
      const newUser = {
        ...userData,
        id: `U${Date.now()}`,
        creditUsed: 0,
        joinDate: new Date().toISOString().split("T")[0]
      };
      onAddUser(newUser);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-600" /> Gestión de Usuarios
          </h2>
          <p className="text-xs font-medium text-slate-500 italic font-serif">Administra el equipo y cartera de clientes minoristas/mayoristas</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-5 py-2.5 bg-slate-950 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-slate-900/10 hover:bg-blue-600 transition-all active:scale-95 font-mono"
        >
          <UserPlus className="w-4 h-4 hover:scale-125 transition-transform" /> Nuevo Usuario
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map((user) => (
          <div key={user.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-5 scale-150 rotate-12 group-hover:opacity-10 transition-opacity">
              {user.role === "admin" ? <Lock className="w-16 h-16" /> : <TrendingUp className="w-16 h-16" />}
            </div>

            <div className="flex items-start justify-between relative z-10">
              <div className="flex gap-4">
                <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shadow-lg shadow-slate-200/50 ${user.role === "admin" ? "bg-slate-950 text-white border-slate-900" : "bg-white text-blue-600 border-slate-100"}`}>
                  <img
                    src={`https://ui-avatars.com/api/?name=${user.name}&background=${user.role === "admin" ? "0f172a" : "white"}&color=${user.role === "admin" ? "fff" : "2563eb"}`}
                    className="w-full h-full object-cover rounded-xl"
                    referrerPolicy="no-referrer"
                    alt=""
                  />
                </div>
                <div>
                  <h4 className="font-black text-slate-900 text-sm uppercase tracking-tight">{user.name}</h4>
                  <p className="text-[10px] text-slate-400 font-bold font-mono">{user.email}</p>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-[0.2em] font-mono ${user.role === "admin" ? "bg-rose-50 text-rose-600 border border-rose-100" : "bg-blue-50 text-blue-600 border border-blue-101"}`}>
                {user.role}
              </span>
            </div>

            <div className="mt-8 space-y-4 relative z-10">
              {user.role === "customer" && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 animate-pulse">
                      <CreditCard className={`w-3.5 h-3.5 ${user.creditEnabled ? "text-emerald-600" : "text-slate-300"}`} />
                      <span className="text-[9px] font-black text-slate-900 uppercase tracking-widest font-mono">Línea de Crédito</span>
                    </div>
                    <button
                      onClick={() => onUpdateUser(user.id, { creditEnabled: !user.creditEnabled })}
                      className={`w-8 h-4 rounded-full transition-all relative ${user.creditEnabled ? "bg-emerald-500" : "bg-slate-300"}`}
                    >
                      <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow-sm transition-all ${user.creditEnabled ? "left-4" : "left-0.5"}`} />
                    </button>
                  </div>
                  
                  {user.creditEnabled && (
                    <div className="space-y-2 pt-2 border-t border-slate-200">
                      <div className="flex justify-between items-baseline font-mono">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Límite Total:</span>
                        <span className="text-xs font-black text-slate-900">S/ {user.creditLimit}</span>
                      </div>
                      <div className="space-y-1 font-mono">
                        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-600 rounded-full" style={{ width: `${(user.creditUsed / user.creditLimit) * 100}%` }} />
                        </div>
                        <div className="flex justify-between text-[8px] font-black uppercase tracking-widest">
                          <span className="text-blue-600">Usado: S/ {user.creditUsed || 0}</span>
                          <span className="text-slate-400">Disp: S/ {user.creditLimit - (user.creditUsed || 0)}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {!user.creditEnabled && (
                    <div className="text-[10px] text-slate-400 font-medium italic text-center py-1">
                      Este cliente no tiene acceso a ventas "A Pedido".
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <div className="text-[9px] text-slate-400 font-bold uppercase tracking-widest font-mono">Miembro desde: {user.joinDate}</div>
                <div className="flex items-center gap-2 font-mono">
                  <button
                    onClick={() => handleOpenModal(user)}
                    className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-blue-600 transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200"
            >
              <div className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                      {editingUser ? "Editar Usuario" : "Nuevo Usuario"}
                    </h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1 font-mono">
                      {editingUser ? `ID: ${editingUser.id}` : "Complete los datos"}
                    </p>
                  </div>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:bg-slate-100">
                    <Plus className="w-5 h-5 rotate-45" />
                  </button>
                </div>

                <form onSubmit={handleSave} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nombre Completo</label>
                    <input name="name" defaultValue={editingUser?.name} required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 shadow-inner" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email</label>
                    <input name="email" type="email" defaultValue={editingUser?.email} required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 shadow-inner" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Rol</label>
                      <select name="role" defaultValue={editingUser?.role || "customer"} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none">
                        <option value="customer">Cliente</option>
                        <option value="admin">Administrador</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-bold text-blue-900">Configuración de Crédito</span>
                      </div>
                      <select name="creditEnabled" defaultValue={editingUser?.creditEnabled ? "true" : "false"} className="text-[10px] font-bold bg-white border border-blue-200 rounded px-2 py-1">
                        <option value="false">Deshabilitado</option>
                        <option value="true">Habilitado</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-blue-400">Límite de Crédito (S/)</label>
                      <input name="creditLimit" type="number" defaultValue={editingUser?.creditLimit || 0} className="w-full px-4 py-2 bg-white border border-blue-200 rounded-xl text-sm outline-none font-mono" />
                    </div>
                  </div>

                  <button type="submit" className="w-full py-4 bg-slate-950 text-white font-black uppercase tracking-widest rounded-xl shadow-xl hover:bg-blue-600 transition-all active:scale-95 font-mono">
                    {editingUser ? "Actualizar Usuario" : "Crear Usuario"}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminPage;
