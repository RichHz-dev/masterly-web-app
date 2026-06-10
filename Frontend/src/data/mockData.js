export const STAGES = ["Corte", "Costura", "Acabado", "Planchado", "Empaquetado"];

export const INITIAL_PRODUCTS = [
  {
    id: "1",
    name: "Camisa Oxford Blanca Premium",
    price: 120,
    image: "https://images.unsplash.com/photo-1598033129183-c4f50c7176c8?auto=format&fit=crop&q=80&w=800",
    stockPhysical: 10,
    stockCommitted: 0,
    minStock: 20,
    category: "Formal",
    description: "Camisa 100% algodón de alta densidad con acabado Oxford.",
    isPublic: true
  },
  {
    id: "2",
    name: "Camisa Lino Azul Cielo",
    price: 95,
    image: "https://images.unsplash.com/photo-1598032895397-b9472434ef93?auto=format&fit=crop&q=80&w=800",
    stockPhysical: 10,
    stockCommitted: 0,
    minStock: 15,
    category: "Casual",
    description: "Frescura y estilo para climas cálidos.",
    isPublic: true
  },
  {
    id: "3",
    name: "Camisa Franela Cuadros Roja",
    price: 85,
    image: "https://images.unsplash.com/photo-1508427953056-b00b8d78ebf5?auto=format&fit=crop&q=80&w=800",
    stockPhysical: 10,
    stockCommitted: 0,
    minStock: 10,
    category: "Casual",
    description: "Comodidad y calidez para el uso diario.",
    isPublic: true
  },
  {
    id: "4",
    name: "Camisa de Pana Verde Bosque",
    price: 150,
    image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=800",
    stockPhysical: 10,
    stockCommitted: 0,
    minStock: 5,
    category: "Exterior",
    description: "Robustez y elegancia para el aire libre.",
    isPublic: true
  }
];

export const INITIAL_SUPPLIERS = [
  { id: "S1", name: "Textiles El Cóndor", contact: "Juan Perez", email: "ventas@condor.com", category: "Telas" },
  { id: "S2", name: "Botones & Cierres S.A.", contact: "Maria Garcia", email: "maria@botones.com", category: "Insumos" }
];

export const INITIAL_USERS = [
  {
    id: "U1",
    name: "Admin Masterly",
    email: "admin@masterly.com",
    role: "admin",
    creditEnabled: false,
    creditLimit: 0,
    creditUsed: 0,
    joinDate: "2024-01-01"
  },
  {
    id: "U2",
    name: "Roberto Gómez",
    email: "roberto@email.com",
    role: "customer",
    creditEnabled: true,
    creditLimit: 5000,
    creditUsed: 0,
    joinDate: "2024-02-15"
  },
  {
    id: "U3",
    name: "Tienda Central Tacna",
    email: "tacna@email.com",
    role: "customer",
    creditEnabled: false,
    creditLimit: 0,
    creditUsed: 0,
    joinDate: "2024-03-10"
  },
  {
    id: "U4",
    name: "Usuario de Prueba",
    email: "test@masterly.com",
    role: "customer",
    creditEnabled: true,
    creditLimit: 10000,
    creditUsed: 0,
    joinDate: "2024-05-09"
  }
];

export const INITIAL_ORDERS = [];
export const INITIAL_KARDEX = [];
