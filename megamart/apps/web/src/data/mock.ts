export type Product = {
  id: string;
  sku: string;
  name: string;
  barcode: string;
  price: number;
  cost: number;
  tax: number;
  stock: number;
};

export type Customer = {
  id: string;
  name: string;
  mobile: string;
};

export type Supplier = {
  id: string;
  name: string;
  mobile: string;
  address: string;
  gst: string;
};

export type PurchaseOrder = {
  id: string;
  supplier: string;
  items: number;
  total: number;
  status: "SENT" | "PARTIALLY_RECEIVED" | "RECEIVED";
  date: string;
};

export type AppUser = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "MANAGER" | "STAFF";
};

export const products: Product[] = [
  {
    id: "p1",
    sku: "RICE-25",
    name: "Basmati Rice 5kg",
    barcode: "8901001001001",
    price: 520,
    cost: 410,
    tax: 5,
    stock: 84,
  },
  {
    id: "p2",
    sku: "OIL-01",
    name: "Sunflower Oil 1L",
    barcode: "8901001001002",
    price: 165,
    cost: 128,
    tax: 5,
    stock: 120,
  },
  {
    id: "p3",
    sku: "MILK-500",
    name: "Farm Fresh Milk 500ml",
    barcode: "8901001001003",
    price: 32,
    cost: 26,
    tax: 0,
    stock: 48,
  },
  {
    id: "p4",
    sku: "SOAP-12",
    name: "Herbal Soap Pack",
    barcode: "8901001001004",
    price: 95,
    cost: 62,
    tax: 12,
    stock: 18,
  },
  {
    id: "p5",
    sku: "TEA-250",
    name: "Assam Tea 250g",
    barcode: "8901001001005",
    price: 145,
    cost: 98,
    tax: 5,
    stock: 7,
  },
  {
    id: "p6",
    sku: "ATCH-1",
    name: "Mango Pickle 400g",
    barcode: "8901001001006",
    price: 110,
    cost: 72,
    tax: 12,
    stock: 33,
  },
];

export const customers: Customer[] = [
  { id: "c1", name: "Anita Sharma", mobile: "9876543210" },
  { id: "c2", name: "Rahul Mehta", mobile: "9988776655" },
  { id: "c3", name: "Walk-in Guest", mobile: "" },
];

export const suppliers: Supplier[] = [
  {
    id: "s1",
    name: "FreshFarm Distributors",
    mobile: "9123456780",
    address: "Sector 21, Warehouse Hub",
    gst: "27AABCU9603R1ZM",
  },
  {
    id: "s2",
    name: "DailyNeeds Traders",
    mobile: "9001122334",
    address: "Industrial Estate, Block C",
    gst: "27AACCT1234D1Z5",
  },
];

export const purchaseOrders: PurchaseOrder[] = [
  {
    id: "PO-1042",
    supplier: "FreshFarm Distributors",
    items: 4,
    total: 18640,
    status: "SENT",
    date: "2026-07-28",
  },
  {
    id: "PO-1041",
    supplier: "DailyNeeds Traders",
    items: 6,
    total: 24320,
    status: "PARTIALLY_RECEIVED",
    date: "2026-07-25",
  },
  {
    id: "PO-1040",
    supplier: "FreshFarm Distributors",
    items: 3,
    total: 9800,
    status: "RECEIVED",
    date: "2026-07-20",
  },
];

export const users: AppUser[] = [
  { id: "u1", name: "Pushkar Singh", email: "admin@megamart.local", role: "ADMIN" },
  { id: "u2", name: "Neha Kapoor", email: "manager@megamart.local", role: "MANAGER" },
  { id: "u3", name: "Aman Verma", email: "staff@megamart.local", role: "STAFF" },
];

export const modules = [
  "Products",
  "Inventory",
  "Sales",
  "Purchase Orders",
  "Masters",
  "Reports",
  "Users",
] as const;

export function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

export function inventoryValue(list: Product[] = products) {
  return list.reduce((sum, p) => sum + p.cost * p.stock, 0);
}

export function totalStock(list: Product[] = products) {
  return list.reduce((sum, p) => sum + p.stock, 0);
}
