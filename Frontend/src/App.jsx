import { useState, useMemo } from "react";
import {
  ShoppingBag,
  AlertCircle,
  Clock,
  User,
  Mail,
  Lock,
  Plus,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Mock Data
import {
  STAGES,
  INITIAL_PRODUCTS,
  INITIAL_USERS,
  INITIAL_ORDERS,
  INITIAL_SUPPLIERS,
  INITIAL_KARDEX
} from "./data/mockData";

// Components & Page Modules
import PaymentModal from "./components/ui/PaymentModal";
import StorePage from "./pages/StorePage";
import ProductsPage from "./pages/ProductsPage";
import OnDemandPage from "./pages/OnDemandPage";
import CollectionsPage from "./pages/CollectionsPage";
import AboutUsPage from "./pages/AboutUsPage";
import AdminPage from "./pages/AdminPage";

function App() {
  const [view, setView] = useState("store");
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [loginMode, setLoginMode] = useState("login");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [productionOrders, setProductionOrders] = useState([]);
  const [suppliers, setSuppliers] = useState(INITIAL_SUPPLIERS);
  const [kardex, setKardex] = useState(INITIAL_KARDEX);
  const [cart, setCart] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [invoiceSeries] = useState({ BOLETA: "B001", FACTURA: "F001" });
  const [documentType, setDocumentType] = useState("Boleta");
  const [customerDocument, setCustomerDocument] = useState("");

  const addToCart = (product, qty = 1, selectedSize, sizeDistribution) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.product.id === product.id && 
                  item.selectedSize === selectedSize && 
                  JSON.stringify(item.sizeDistribution) === JSON.stringify(sizeDistribution)
      );
      const stockAvailable = product.stockPhysical - product.stockCommitted;
      const isCreditUser = isLoggedIn && currentUser?.creditEnabled;
      
      if (existing) {
        if (!isCreditUser && !sizeDistribution && existing.quantity + qty > stockAvailable) {
          alert("No hay más stock disponible para entrega inmediata. Puede solicitar una Orden a Pedido.");
          return prev;
        }
        return prev.map(
          (item) => item.product.id === product.id && 
                    item.selectedSize === selectedSize && 
                    JSON.stringify(item.sizeDistribution) === JSON.stringify(sizeDistribution) 
                    ? { ...item, quantity: item.quantity + qty } 
                    : item
        );
      }
      if (!isCreditUser && !sizeDistribution && stockAvailable <= 0) {
        alert("Producto sin stock para entrega inmediata. Puede solicitar una Orden a Pedido.");
        return prev;
      }
      return [...prev, { product, quantity: qty, selectedSize, sizeDistribution }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId, selectedSize, sizeDistribution) => {
    setCart((prev) => prev.filter(
      (item) => !(item.product.id === productId && 
                  item.selectedSize === selectedSize && 
                  JSON.stringify(item.sizeDistribution) === JSON.stringify(sizeDistribution))
    ));
  };

  const updateCartQuantity = (productId, delta, selectedSize, sizeDistribution) => {
    setCart((prev) => prev.map((item) => {
      if (item.product.id === productId && 
          item.selectedSize === selectedSize && 
          JSON.stringify(item.sizeDistribution) === JSON.stringify(sizeDistribution)) {
        const newQuantity = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQuantity };
      }
      return item;
    }));
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  }, [cart]);

  const createProductionOrder = (items, orderId) => {
    const newOP = {
      id: `OP-${Math.floor(Math.random() * 1e3).toString().padStart(3, "0")}`,
      orderId,
      items: items.map((i) => ({
        productId: i.product.id,
        productName: i.product.name,
        quantityOrdered: i.quantity,
        quantityExtras: 0,
        selectedSize: i.selectedSize,
        sizeDistribution: i.sizeDistribution
      })),
      currentStage: "Corte",
      progress: 0,
      startDate: new Date().toISOString().split("T")[0],
      stages: STAGES.map((s) => ({
        name: s,
        status: "pending",
        responsible: ""
      }))
    };
    setProductionOrders((prev) => [newOP, ...prev]);
    updateStage(newOP.id, "Corte", "in-progress", "Operario 1");
  };

  const handleCheckout = (type = "direct", docType = "Boleta", docNumber = "00000000") => {
    if (!currentUser) {
      setIsLoginOpen(true);
      return;
    }
    const orderId = `ORD-${Date.now().toString().slice(-4)}`;
    const newOrder = {
      id: orderId,
      userId: currentUser.id,
      customerName: currentUser.name,
      items: cart.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
        price: i.product.price,
        selectedSize: i.selectedSize,
        sizeDistribution: i.sizeDistribution
      })),
      total: cartTotal,
      type,
      status: type === "pedido" ? "Pagado Parcial" : "Pagado Total",
      date: new Date().toISOString().split("T")[0],
      initialPayment: type === "pedido" ? cartTotal * 0.5 : undefined,
      estimatedDelivery: type === "pedido" ? new Date(Date.now() + 14 * 24 * 60 * 60 * 1e3).toISOString().split("T")[0] : undefined,
      installments: type === "pedido" ? [
        { total: 2, paid: 0, amount: cartTotal * 0.25, dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1e3).toISOString().split("T")[0] },
        { total: 2, paid: 0, amount: cartTotal * 0.25, dueDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1e3).toISOString().split("T")[0] }
      ] : undefined
    };

    const subtotal = cartTotal / 1.18;
    const igv = cartTotal - subtotal;
    const series = docType === "Boleta" ? invoiceSeries.BOLETA : invoiceSeries.FACTURA;
    const invoiceNum = (invoices.filter((i) => i.type === docType).length + 1).toString().padStart(6, "0");
    const newInvoice = {
      id: `INV-${Date.now()}`,
      orderId,
      type: docType,
      series,
      number: invoiceNum,
      customerName: currentUser.name,
      customerDocument: docNumber,
      date: new Date().toISOString().split("T")[0],
      items: [...newOrder.items],
      subtotal: Number(subtotal.toFixed(2)),
      igv: Number(igv.toFixed(2)),
      total: cartTotal,
      status: "Emitido"
    };

    setInvoices((prev) => [newInvoice, ...prev]);
    setOrders((prev) => [newOrder, ...prev]);

    if (type === "direct") {
      setProducts((prev) => prev.map((p) => {
        const cartItem = cart.find((i) => i.product.id === p.id);
        if (cartItem) {
          return { ...p, stockCommitted: (p.stockCommitted || 0) + cartItem.quantity };
        }
        return p;
      }));
      alert(`¡Venta Directa Exitosa! Se ha emitido su ${docType}: ${series}-${invoiceNum}. Los productos han sido reservados.`);
    } else {
      createProductionOrder(cart.map((i) => ({
        product: i.product,
        quantity: i.quantity,
        selectedSize: i.selectedSize,
        sizeDistribution: i.sizeDistribution
      })), orderId);
      alert(`¡Orden "A Pedido" Generada! El pedido ${orderId} ha entrado a fabricación. Comprobante: ${series}-${invoiceNum}.`);
    }
    setCart([]);
    setIsCartOpen(false);
  };

  const handleShipOrder = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    
    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: "Enviado" } : o));
    setProducts((prevProducts) => {
      return prevProducts.map((p) => {
        const orderItems = order.items.filter((i) => i.productId === p.id);
        if (orderItems.length > 0) {
          const totalQty = orderItems.reduce((sum, item) => sum + item.quantity, 0);
          return {
            ...p,
            stockPhysical: p.stockPhysical - totalQty,
            stockCommitted: Math.max(0, (p.stockCommitted || 0) - totalQty)
          };
        }
        return p;
      });
    });

    order.items.forEach((item) => {
      setKardex((prev) => {
        const prod = products.find((p) => p.id === item.productId);
        const newEntry = {
          id: `K${Date.now()}-${item.productId}-${Math.random().toString(36).substr(2, 5)}`,
          productId: item.productId,
          date: new Date().toISOString().split("T")[0],
          type: "Salida",
          quantity: item.quantity,
          reason: `Despacho Orden ${orderId}`,
          balance: prod ? prod.stockPhysical - item.quantity : 0
        };
        return [...prev, newEntry];
      });
    });
    alert(`¡Orden ${orderId} despachada! Stock físico y comprometido actualizados.`);
  };

  const onAddStock = (id, q, reason, docRef, location) => {
    setProducts((prev) => prev.map((p) => p.id === id ? { ...p, stockPhysical: (p.stockPhysical || 0) + q } : p));
    setKardex((prev) => {
      const prod = products.find((p) => p.id === id);
      const newEntry = {
        id: `K${Date.now()}-${id}`,
        productId: id,
        date: new Date().toISOString().split("T")[0],
        type: "Ingreso",
        quantity: q,
        reason,
        documentRef: docRef,
        location,
        balance: (prod ? prod.stockPhysical : 0) + q
      };
      return [...prev, newEntry];
    });
  };

  const updateStage = (opId, stageName, status, responsible) => {
    const op = productionOrders.find((o) => o.id === opId);
    if (!op) return;
    
    const currentIndex = STAGES.indexOf(stageName);
    const isLastStage = currentIndex === STAGES.length - 1;
    const willFinish = status === "completed" && isLastStage && op.currentStage !== "Finalizado";
    
    setProductionOrders((prev) => prev.map((o) => {
      if (o.id !== opId) return o;
      const newStages = o.stages.map((s) => {
        if (s.name === stageName) {
          return {
            ...s,
            status,
            responsible,
            startTime: status === "in-progress" ? new Date().toLocaleString() : s.startTime,
            endTime: status === "completed" ? new Date().toLocaleString() : s.endTime
          };
        }
        return s;
      });
      const completedCount = newStages.filter((s) => s.status === "completed").length;
      const progress = (completedCount / STAGES.length) * 100;
      let nextStage = o.currentStage;
      if (status === "completed") {
        nextStage = currentIndex < STAGES.length - 1 ? STAGES[currentIndex + 1] : "Finalizado";
      }
      return { ...o, stages: newStages, progress, currentStage: nextStage };
    }));

    if (willFinish) {
      setProducts((prevProducts) => {
        return prevProducts.map((p) => {
          const item = op.items.find((i) => i.productId === p.id);
          if (item) {
            const totalProduced = item.quantityOrdered + (item.quantityExtras || 0);
            return {
              ...p,
              stockPhysical: (p.stockPhysical || 0) + totalProduced,
              stockCommitted: op.orderId ? (p.stockCommitted || 0) + item.quantityOrdered : p.stockCommitted || 0
            };
          }
          return p;
        });
      });
      
      op.items.forEach((item) => {
        const prod = products.find((p) => p.id === item.productId);
        const totalProduced = item.quantityOrdered + (item.quantityExtras || 0);
        const newKardexEntry = {
          id: `K${Date.now()}-${item.productId}-PROD-${Math.random().toString(36).substr(2, 4)}`,
          productId: item.productId,
          date: new Date().toISOString().split("T")[0],
          type: "Ingreso",
          quantity: totalProduced,
          reason: `OP Finalizada ${opId} (Incluye ${item.quantityExtras || 0} extras)`,
          balance: (prod ? prod.stockPhysical : 0) + totalProduced
        };
        setKardex((prev) => [...prev, newKardexEntry]);
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-slate-900 font-sans">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView("store")}>
            <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/10 border border-slate-100 overflow-hidden">
              <img
                src="/src/logo.png"
                alt="Masterly Logo"
                className="w-full h-full object-contain scale-[1.3]"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.src = "https://ui-avatars.com/api/?name=M&background=0f172a&color=fff";
                }}
              />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-2xl tracking-tighter leading-none text-slate-950">MASTERLY</span>
              <span className="text-[9px] uppercase tracking-[0.2em] font-black text-blue-600">Línea de Vestir ideal para ti</span>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => setView("store")} className={`text-sm font-black uppercase tracking-widest transition-all ${view === "store" ? "text-blue-600 border-b-2 border-blue-600 pb-1" : "text-slate-500 hover:text-slate-900 pb-1 border-b-2 border-transparent"}`}>Inicio</button>
            <button onClick={() => setView("products")} className={`text-sm font-black uppercase tracking-widest transition-all ${view === "products" ? "text-blue-600 border-b-2 border-blue-600 pb-1" : "text-slate-500 hover:text-slate-900 pb-1 border-b-2 border-transparent"}`}>Productos</button>
            {isLoggedIn && currentUser?.creditEnabled && (
              <button onClick={() => setView("pedido")} className={`text-sm font-black uppercase tracking-widest transition-all ${view === "pedido" ? "text-blue-600 border-b-2 border-blue-600 pb-1" : "text-slate-500 hover:text-slate-900 pb-1 border-b-2 border-transparent"}`}>A Pedido</button>
            )}
            <button onClick={() => setView("collections")} className={`text-sm font-black uppercase tracking-widest transition-all ${view === "collections" ? "text-blue-600 border-b-2 border-blue-600 pb-1" : "text-slate-500 hover:text-slate-900 pb-1 border-b-2 border-transparent"}`}>Colecciones</button>
            <button onClick={() => setView("about")} className={`text-sm font-black uppercase tracking-widest transition-all ${view === "about" ? "text-blue-600 border-b-2 border-blue-600 pb-1" : "text-slate-500 hover:text-slate-900 pb-1 border-b-2 border-transparent"}`}>Sobre Nosotros</button>
            
            <div className="w-px h-4 bg-slate-200" />
            
            {!isLoggedIn ? (
              <button
                onClick={() => setIsLoginOpen(true)}
                className="px-5 py-2 bg-slate-950 text-white rounded-lg text-xs font-black uppercase tracking-widest transition-all hover:bg-blue-600 shadow-xl shadow-slate-900/10 active:scale-95 flex items-center gap-2"
              >
                <User className="w-3 h-3" /> Iniciar Sesión
              </button>
            ) : (
              <>
                {currentUser?.role === "admin" && (
                  <button
                    onClick={() => setView(view === "admin" ? "store" : "admin")}
                    className={`px-5 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${view === "admin" ? "bg-blue-600 text-white shadow-lg" : "bg-slate-100 text-slate-900 hover:bg-slate-200"}`}
                  >
                    Panel {view === "admin" ? "Tienda" : "Admin"}
                  </button>
                )}
                <button
                  onClick={() => {
                    setIsLoggedIn(false);
                    setCurrentUser(null);
                    setView("store");
                  }}
                  className="px-5 py-2 bg-slate-100 text-slate-600 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
                >
                  Cerrar Sesión
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-6">
            {(view === "store" || view === "products" || view === "pedido") && (
              <div className="relative group">
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="relative p-2.5 text-slate-900 bg-white rounded-full border border-slate-100 shadow-sm transition-all hover:border-blue-500 hover:text-blue-600"
                >
                  <ShoppingBag className="w-5 h-5" />
                  {cart.length > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 text-white text-[9px] font-black flex items-center justify-center rounded-full border-2 border-white shadow-lg"
                    >
                      {cart.reduce((acc, i) => acc + i.quantity, 0)}
                    </motion.span>
                  )}
                </button>
              </div>
            )}
            <div className="w-10 h-10 rounded-xl bg-slate-100 p-0.5 border border-slate-200">
              <img 
                className="w-full h-full rounded-[10px] object-cover" 
                src={isLoggedIn 
                  ? currentUser?.role === "admin" 
                    ? "https://ui-avatars.com/api/?name=Admin+User&background=0f172a&color=fff" 
                    : "https://ui-avatars.com/api/?name=Cliente+VIP&background=0284c7&color=fff" 
                  : "https://ui-avatars.com/api/?name=Invitado&background=cbd5e1&color=fff"
                } 
                alt="User" 
                referrerPolicy="no-referrer" 
              />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content View routing with motion transitions */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
          >
            {view === "store" && (
              <StorePage 
                products={products} 
                addToCart={addToCart} 
                isLoggedIn={isLoggedIn} 
                currentUser={currentUser} 
                setView={setView} 
              />
            )}
            
            {view === "products" && (
              <ProductsPage 
                products={products} 
                addToCart={addToCart} 
                isLoggedIn={isLoggedIn} 
                currentUser={currentUser} 
              />
            )}
            
            {view === "pedido" && (
              <OnDemandPage 
                products={products} 
                addToCart={addToCart} 
                isLoggedIn={isLoggedIn} 
                currentUser={currentUser} 
              />
            )}
            
            {view === "collections" && (
              <CollectionsPage 
                products={products} 
                addToCart={addToCart} 
              />
            )}
            
            {view === "about" && (
              <AboutUsPage />
            )}
            
            {view === "admin" && (
              <AdminPage
                products={products}
                setProducts={setProducts}
                productionOrders={productionOrders}
                setProductionOrders={setProductionOrders}
                createProductionOrder={createProductionOrder}
                updateStage={updateStage}
                users={users}
                setUsers={setUsers}
                orders={orders}
                setOrders={setOrders}
                handleShipOrder={handleShipOrder}
                kardex={kardex}
                onAddStock={onAddStock}
                invoices={invoices}
                setInvoices={setInvoices}
                suppliers={suppliers}
                setSuppliers={setSuppliers}
                currentUser={currentUser}
                setIsLoggedIn={setIsLoggedIn}
                setCurrentUser={setCurrentUser}
                setView={setView}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Login Modal */}
      <AnimatePresence>
        {isLoginOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLoginOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200"
            >
              <div className="h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600" />
              <div className="p-10 space-y-8">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 shadow-xl overflow-hidden p-2">
                    <img
                      src="/src/logo.png"
                      className="w-full h-full object-contain scale-[1.3]"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.src = "https://ui-avatars.com/api/?name=M&background=0f172a&color=fff";
                      }}
                      alt=""
                    />
                  </div>
                  <div>
                    <h2 className="text-3xl font-serif italic font-black text-slate-950 tracking-tight">
                      {loginMode === "login" ? "Bienvenido" : "Crear Cuenta"}
                    </h2>
                    <p className="text-slate-550 text-sm font-medium mt-1">
                      {loginMode === "login" ? "Acceda a su terminal administrativa" : "Únete a la excelencia en vestimenta"}
                    </p>
                  </div>
                </div>

                <form 
                  className="space-y-4" 
                  onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const email = formData.get("email");
                    const password = formData.get("password");
                    const isAdmin = email === "admin@masterly.com" && password === "admin";
                    
                    const foundUser = users.find((u) => u.email === email) || {
                      id: `U${Date.now()}`,
                      name: formData.get("name") || "Nuevo Usuario",
                      email,
                      role: isAdmin ? "admin" : "customer",
                      creditEnabled: false,
                      creditLimit: 0,
                      creditUsed: 0,
                      joinDate: new Date().toISOString().split("T")[0]
                    };
                    
                    if (loginMode === "register" && !users.find((u) => u.email === email)) {
                      setUsers((prev) => [...prev, foundUser]);
                    }
                    setIsLoggedIn(true);
                    setCurrentUser(foundUser);
                    setIsLoginOpen(false);
                    if (isAdmin || foundUser.role === "admin") {
                      setView("admin");
                    } else {
                      setView("store");
                    }
                  }}
                >
                  {loginMode === "register" && (
                    <div className="space-y-1.5 text-left">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Nombre Completo</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          name="name"
                          type="text"
                          placeholder="Juan Pérez"
                          required
                          className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                        />
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1 font-mono">Correo Electrónico</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        name="email"
                        defaultValue={loginMode === "login" ? "admin@masterly.com" : ""}
                        type="email"
                        placeholder="admin@masterly.com"
                        required
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1 font-mono">Contraseña</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        name="password"
                        defaultValue={loginMode === "login" ? "admin" : ""}
                        type="password"
                        placeholder="Contraseña"
                        required
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 bg-slate-950 text-white font-black uppercase tracking-[0.2em] rounded-xl shadow-xl shadow-slate-900/20 hover:bg-blue-600 transition-all active:scale-95 text-xs font-mono"
                  >
                    {loginMode === "login" ? "Ingresar" : "Registrarme"}
                  </button>

                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => setLoginMode(loginMode === "login" ? "register" : "login")}
                      className="text-[10px] font-black text-blue-600 hover:text-blue-700 transition-colors uppercase tracking-[0.1em] font-mono"
                    >
                      {loginMode === "login" ? "¿No tienes cuenta? Regístrate" : "¿Ya tienes cuenta? Inicia Sesión"}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Shopping Cart Overlay */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-[110] flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
            >
              {/* Header */}
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-serif italic font-black text-slate-950">Tu Carrito</h2>
                  <span className="px-2 py-0.5 bg-slate-100 rounded text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">
                    {cart.reduce((acc, i) => acc + i.quantity, 0)} Items
                  </span>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <Plus className="w-5 h-5 text-slate-500 rotate-45" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-6">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                      <ShoppingBag className="w-8 h-8 text-slate-200" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Tu carrito está vacío</p>
                      <p className="text-xs text-slate-550 font-medium tracking-wide mt-1">Explora nuestra colección y encuentra algo ideal para ti.</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {cart.map((item, idx) => (
                      <div key={idx} className="flex gap-4 group">
                        <div className="w-20 h-24 bg-slate-50 rounded-lg overflow-hidden flex-shrink-0 border border-slate-100">
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="flex-1 flex flex-col justify-between py-1">
                          <div>
                            <div className="flex items-start justify-between">
                              <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight leading-tight">{item.product.name}</h4>
                              <button
                                onClick={() => removeFromCart(item.product.id, item.selectedSize, item.sizeDistribution)}
                                className="text-slate-350 hover:text-red-500 transition-colors"
                              >
                                <Plus className="w-4 h-4 rotate-45" />
                              </button>
                            </div>
                            
                            <div className="flex flex-col gap-1.5 mt-1">
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest font-mono">{item.product.category}</p>
                              {item.selectedSize && (
                                <span className="inline-block w-fit px-1.5 py-0.5 bg-blue-50 text-blue-600 text-[9px] font-black uppercase tracking-wider rounded border border-blue-100 font-mono">
                                  Talla: {item.selectedSize}
                                </span>
                              )}
                              {item.sizeDistribution && (
                                <div className="flex flex-wrap gap-1 font-mono">
                                  {Object.entries(item.sizeDistribution).map(([size, quantity]) => quantity > 0 && (
                                    <span key={size} className="px-1.5 py-0.5 bg-slate-50 border border-slate-150 text-slate-600 text-[8px] font-bold rounded">
                                      {size}: {quantity}p
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between mt-2 font-mono">
                            <div className="flex items-center gap-3 bg-slate-50 rounded-lg p-1 border border-slate-100">
                              <button
                                onClick={() => updateCartQuantity(item.product.id, -1, item.selectedSize, item.sizeDistribution)}
                                className="w-6 h-6 flex items-center justify-center text-slate-500 hover:bg-white hover:shadow-sm rounded transition-all"
                              >
                                -
                              </button>
                              <span className="text-[11px] font-black text-slate-950 w-4 text-center">{item.quantity}</span>
                              <button
                                onClick={() => updateCartQuantity(item.product.id, 1, item.selectedSize, item.sizeDistribution)}
                                className="w-6 h-6 flex items-center justify-center text-slate-500 hover:bg-white hover:shadow-sm rounded transition-all"
                              >
                                +
                              </button>
                            </div>
                            <span className="text-sm font-black text-slate-900 tracking-tighter">
                              S/ {(item.product.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-slate-100 space-y-4">
                <div className="space-y-4 font-mono">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
                    <span>Subtotal</span>
                    <span>S/ {cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
                    <span>Envío</span>
                    <span className="text-blue-600">Gratis</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 font-sans">
                    <span className="text-lg font-serif italic font-black text-slate-950">Total</span>
                    <span className="text-xl font-black text-slate-950 tracking-tighter font-mono">S/ {cartTotal.toFixed(2)}</span>
                  </div>
                </div>
                
                <button
                  disabled={cart.length === 0}
                  onClick={() => {
                    if (!isLoggedIn) {
                      setIsCartOpen(false);
                      setIsLoginOpen(true);
                    } else {
                      setIsCartOpen(false);
                      setIsPaymentModalOpen(true);
                    }
                  }}
                  className={`w-full py-4 text-white text-xs font-black uppercase tracking-[0.2em] rounded-xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 font-mono ${
                    cart.length > 0 ? "bg-slate-950 shadow-slate-900/20 hover:bg-blue-600" : "bg-slate-300 cursor-not-allowed text-slate-500 shadow-none"
                  }`}
                >
                  Proceder al Pago <ChevronRight className="w-4 h-4" />
                </button>
                
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="w-full text-center text-[10px] font-black text-slate-450 uppercase tracking-widest hover:text-slate-900 transition-colors font-mono"
                >
                  Continuar Comprando
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Payment Gateway Modal */}
      <AnimatePresence>
        {isPaymentModalOpen && (
          <PaymentModal
            isOpen={isPaymentModalOpen}
            onClose={() => setIsPaymentModalOpen(false)}
            cart={cart}
            cartTotal={cartTotal}
            currentUser={currentUser}
            isLoggedIn={isLoggedIn}
            handleCheckout={handleCheckout}
            documentType={documentType}
            setDocumentType={setDocumentType}
            customerDocument={customerDocument}
            setCustomerDocument={setCustomerDocument}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
