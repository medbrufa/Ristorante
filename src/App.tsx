import { useEffect, useMemo, useState } from "react";

type Role = "admin" | "viewer";
type AdminTab =
  | "dashboard"
  | "fornitori"
  | "prodotti"
  | "movimenti"
  | "laboratorio"
  | "magazzini"
  | "vini"
  | "impostazioni";
type ViewerTab = "viewer_acquisti" | "viewer_vini" | "viewer_menu";
type Tab = AdminTab | ViewerTab;

type User = {
  id: number;
  username: string;
  password: string;
  name: string;
  role: Role;
  allowedWarehouses: string[];
};

type Supplier = {
  id: number;
  name: string;
  contactName: string;
  phone: string;
  email: string;
  vatNumber: string;
  fiscalCode: string;
  notes: string;
  active: boolean;
};

type Warehouse = {
  id: number;
  name: string;
  active: boolean;
};

type LotStatus = "OK" | "Non Conforme" | "Esaurito";

type ProductLot = {
  id: number;
  receivedAt: string;
  supplier: string;
  product: string;
  category: string;
  internalBatch: string;
  quantity: string;
  unit: string;
  purchasePrice: string;
  totalValue: string;
  expiry: string;
  purchasedFor: string;
  allergens: string;
  status: LotStatus;
  notes: string;
  warehouse: string;
};

type MovementType = "Entrata" | "Uscita" | "Trasferimento";

type Movement = {
  id: number;
  date: string;
  type: MovementType;
  warehouse: string;
  destinationWarehouse: string;
  product: string;
  internalBatch: string;
  quantity: string;
  unit: string;
  operator: string;
  notes: string;
};

type LabProduction = {
  id: number;
  date: string;
  sourceProduct: string;
  sourceBatch: string;
  workType: string;
  pieces: string;
  generatedBatch: string;
  operator: string;
  notes: string;
};

type Wine = {
  id: number;
  name: string;
  winery: string;
  type: string;
  vintage: string;
  format: string;
  price: string;
  stock: string;
  notes: string;
};

type Settings = {
  categories: string[];
  units: string[];
  allergens: string[];
  workTypes: string[];
};

type MenuRequest = {
  id: number;
  text: string;
  createdBy: string;
  createdAt: string;
};

type AppState = {
  users: User[];
  suppliers: Supplier[];
  warehouses: Warehouse[];
  lots: ProductLot[];
  movements: Movement[];
  labProductions: LabProduction[];
  wines: Wine[];
  settings: Settings;
  menuProducts: string;
  menuRequests: MenuRequest[];
};

const STORAGE_KEY = "med-gestionale-completo-single-file-v3";
const today = new Date().toISOString().slice(0, 10);

const defaultState: AppState = {
  users: [
    {
      id: 1,
      username: "admin",
      password: "admin",
      name: "Admin MED",
      role: "admin",
      allowedWarehouses: [],
    },
    {
      id: 2,
      username: "viewer",
      password: "viewer",
      name: "Viewer MED",
      role: "viewer",
      allowedWarehouses: ["Magazzino Principale", "Cucina"],
    },
  ],
  suppliers: [
    {
      id: 1,
      name: "Orto MED",
      contactName: "",
      phone: "",
      email: "",
      vatNumber: "",
      fiscalCode: "",
      notes: "",
      active: true,
    },
  ],
  warehouses: [
    { id: 1, name: "Magazzino Principale", active: true },
    { id: 2, name: "Cucina", active: true },
  ],
  lots: [],
  movements: [],
  labProductions: [],
  wines: [],
  settings: {
    categories: ["Pesce", "Carne", "Verdure", "Preparazioni"],
    units: ["kg", "g", "L", "pz"],
    allergens: ["Nessuno", "Glutine", "Lattosio", "Frutta a guscio", "Uova", "Pesce"],
    workTypes: ["Porzionatura", "Pulizia", "Taglio", "Confezionamento"],
  },
  menuProducts: "",
  menuRequests: [],
};

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    return {
      ...defaultState,
      ...parsed,
      settings: {
        ...defaultState.settings,
        ...(parsed.settings || {}),
      },
    };
  } catch {
    return defaultState;
  }
}

function toNumber(value: string) {
  return Number(String(value || "0").replace(",", ".")) || 0;
}

const pageStyle: React.CSSProperties = {
  minHeight: "100vh",
  background: "#f8fafc",
  padding: 18,
  fontFamily:
    'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  color: "#111827",
};

const wrapStyle: React.CSSProperties = {
  maxWidth: 1280,
  margin: "0 auto",
  display: "grid",
  gap: 18,
};

const boxStyle: React.CSSProperties = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: 18,
  padding: 16,
  boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: 12,
  border: "1px solid #d1d5db",
  outline: "none",
  fontSize: 14,
  boxSizing: "border-box",
  display: "block",
  minHeight: 44,
};

const textareaStyle: React.CSSProperties = {
  ...inputStyle,
  minHeight: 110,
  resize: "vertical",
};

const buttonStyle: React.CSSProperties = {
  padding: "10px 14px",
  borderRadius: 12,
  border: "1px solid #111827",
  background: "#111827",
  color: "#ffffff",
  cursor: "pointer",
  fontSize: 14,
};

const buttonOutlineStyle: React.CSSProperties = {
  padding: "10px 14px",
  borderRadius: 12,
  border: "1px solid #d1d5db",
  background: "#ffffff",
  color: "#111827",
  cursor: "pointer",
  fontSize: 14,
};

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontSize: 24, fontWeight: 700 }}>{title}</div>
      {subtitle ? <div style={{ color: "#6b7280", marginTop: 4 }}>{subtitle}</div> : null}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <div style={{ marginBottom: 6, fontSize: 13, fontWeight: 600 }}>{children}</div>;
}

function Field({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        minWidth: 0,
      }}
    >
      {children}
    </div>
  );
}

export default function App() {
  const [db, setDb] = useState<AppState>(loadState);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [login, setLogin] = useState({ username: "", password: "" });
  const [editingUserId, setEditingUserId] = useState<number | null>(null);

  const [supplierForm, setSupplierForm] = useState<Omit<Supplier, "id">>({
    name: "",
    contactName: "",
    phone: "",
    email: "",
    vatNumber: "",
    fiscalCode: "",
    notes: "",
    active: true,
  });

  const [warehouseForm, setWarehouseForm] = useState<Omit<Warehouse, "id">>({
    name: "",
    active: true,
  });

  const [productForm, setProductForm] = useState<Omit<ProductLot, "id">>({
    receivedAt: today,
    supplier: "",
    product: "",
    category: defaultState.settings.categories[0],
    internalBatch: "",
    quantity: "",
    unit: defaultState.settings.units[0],
    purchasePrice: "",
    totalValue: "",
    expiry: today,
    purchasedFor: "",
    allergens: defaultState.settings.allergens[0],
    status: "OK",
    notes: "",
    warehouse: "Magazzino Principale",
  });

  const [movementForm, setMovementForm] = useState<Omit<Movement, "id">>({
    date: today,
    type: "Uscita",
    warehouse: "Magazzino Principale",
    destinationWarehouse: "",
    product: "",
    internalBatch: "",
    quantity: "",
    unit: defaultState.settings.units[0],
    operator: "",
    notes: "",
  });

  const [labForm, setLabForm] = useState<Omit<LabProduction, "id">>({
    date: today,
    sourceProduct: "",
    sourceBatch: "",
    workType: defaultState.settings.workTypes[0],
    pieces: "",
    generatedBatch: "",
    operator: "",
    notes: "",
  });

  const [wineForm, setWineForm] = useState<Omit<Wine, "id">>({
    name: "",
    winery: "",
    type: "",
    vintage: "",
    format: "0,75L",
    price: "",
    stock: "",
    notes: "",
  });

  const [userForm, setUserForm] = useState<Omit<User, "id">>({
    username: "",
    password: "",
    name: "",
    role: "viewer",
    allowedWarehouses: [],
  });

  const [settingsForm, setSettingsForm] = useState({
    category: "",
    unit: "",
    allergen: "",
    workType: "",
  });

  const [searchLots, setSearchLots] = useState("");
  const [menuRequestText, setMenuRequestText] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }, [db]);

  useEffect(() => {
    if (currentUser) {
      setMovementForm((prev) => ({ ...prev, operator: currentUser.name }));
      setLabForm((prev) => ({ ...prev, operator: currentUser.name }));
    }
  }, [currentUser]);

  const computedTotal = useMemo(() => {
    const quantity = toNumber(productForm.quantity);
    const price = toNumber(productForm.purchasePrice);
    return quantity && price ? String((quantity * price).toFixed(2)) : "";
  }, [productForm.quantity, productForm.purchasePrice]);

  const filteredLots = db.lots.filter((lot) =>
    JSON.stringify(lot).toLowerCase().includes(searchLots.toLowerCase())
  );

  const uniqueProducts = Array.from(new Set(db.lots.map((x) => x.product).filter(Boolean)));

  function getLotStock(lot: ProductLot) {
    let stock = toNumber(lot.quantity);
    db.movements
      .filter((m) => m.internalBatch === lot.internalBatch)
      .forEach((m) => {
        const q = toNumber(m.quantity);
        if (m.type === "Entrata") stock += q;
        if (m.type === "Uscita") stock -= q;
      });
    return stock;
  }

  function getProductStock(product: string) {
    return db.lots
      .filter((x) => x.product === product)
      .reduce((acc, lot) => acc + getLotStock(lot), 0);
  }

  function resetUserForm() {
    setEditingUserId(null);
    setUserForm({
      username: "",
      password: "",
      name: "",
      role: "viewer",
      allowedWarehouses: [],
    });
  }

  function loginUser() {
    const username = login.username.trim().toLowerCase();
    const password = login.password.trim();
    const user = db.users.find(
      (u) => u.username.toLowerCase() === username && u.password === password
    );
    if (!user) {
      alert("Credenziali errate");
      return;
    }
    setCurrentUser(user);
    setTab(user.role === "admin" ? "dashboard" : "viewer_acquisti");
  }

  function logoutUser() {
    setCurrentUser(null);
    setLogin({ username: "", password: "" });
  }

  function saveSupplier() {
    if (!supplierForm.name.trim()) {
      alert("Inserisci il nome fornitore");
      return;
    }
    setDb((prev) => ({
      ...prev,
      suppliers: [{ id: Date.now(), ...supplierForm }, ...prev.suppliers],
    }));
    setSupplierForm({
      name: "",
      contactName: "",
      phone: "",
      email: "",
      vatNumber: "",
      fiscalCode: "",
      notes: "",
      active: true,
    });
  }

  function saveWarehouse() {
    if (!warehouseForm.name.trim()) {
      alert("Inserisci il nome del magazzino");
      return;
    }
    setDb((prev) => ({
      ...prev,
      warehouses: [{ id: Date.now(), ...warehouseForm }, ...prev.warehouses],
    }));
    setWarehouseForm({ name: "", active: true });
  }

  function saveProduct() {
    if (!productForm.product.trim() || !productForm.internalBatch.trim()) {
      alert("Inserisci prodotto e lotto");
      return;
    }
    setDb((prev) => ({
      ...prev,
      lots: [
        {
          id: Date.now(),
          ...productForm,
          totalValue: productForm.totalValue || computedTotal,
        },
        ...prev.lots,
      ],
    }));

    setProductForm({
      receivedAt: today,
      supplier: "",
      product: "",
      category: db.settings.categories[0] || "",
      internalBatch: "",
      quantity: "",
      unit: db.settings.units[0] || "kg",
      purchasePrice: "",
      totalValue: "",
      expiry: today,
      purchasedFor: "",
      allergens: db.settings.allergens[0] || "Nessuno",
      status: "OK",
      notes: "",
      warehouse: db.warehouses[0]?.name || "Magazzino Principale",
    });
  }

  function saveMovement() {
    if (!movementForm.product || !movementForm.internalBatch) {
      alert("Inserisci prodotto e lotto");
      return;
    }

    const lot = db.lots.find((x) => x.internalBatch === movementForm.internalBatch);
    if (!lot) {
      alert("Lotto non trovato");
      return;
    }

    const available = getLotStock(lot);

    if (
      (movementForm.type === "Uscita" || movementForm.type === "Trasferimento") &&
      toNumber(movementForm.quantity) > available
    ) {
      alert("Quantità superiore alla giacenza");
      return;
    }

    if (movementForm.type === "Trasferimento") {
      if (!movementForm.destinationWarehouse) {
        alert("Seleziona il magazzino destinazione");
        return;
      }

      setDb((prev) => ({
        ...prev,
        movements: [
          {
            id: Date.now(),
            ...movementForm,
            type: "Uscita",
            destinationWarehouse: "",
            notes: `Trasferimento verso ${movementForm.destinationWarehouse}`,
          },
          {
            id: Date.now() + 1,
            ...movementForm,
            type: "Entrata",
            warehouse: movementForm.destinationWarehouse,
            destinationWarehouse: "",
            notes: `Trasferimento da ${movementForm.warehouse}`,
          },
          ...prev.movements,
        ],
      }));
    } else {
      setDb((prev) => ({
        ...prev,
        movements: [{ id: Date.now(), ...movementForm }, ...prev.movements],
      }));
    }

    setMovementForm({
      date: today,
      type: "Uscita",
      warehouse: db.warehouses[0]?.name || "Magazzino Principale",
      destinationWarehouse: "",
      product: "",
      internalBatch: "",
      quantity: "",
      unit: db.settings.units[0] || "kg",
      operator: currentUser?.name || "",
      notes: "",
    });
  }

  function saveLabProduction() {
    if (!labForm.sourceProduct || !labForm.sourceBatch || !labForm.pieces) {
      alert("Compila i campi laboratorio");
      return;
    }

    const sourceLot = db.lots.find((x) => x.internalBatch === labForm.sourceBatch);
    if (!sourceLot) {
      alert("Lotto origine non trovato");
      return;
    }

    const generatedBatch = `${labForm.sourceBatch}-LAV-${String(Date.now()).slice(-4)}`;

    const newLot: ProductLot = {
      id: Date.now() + 1,
      receivedAt: today,
      supplier: "Produzione interna",
      product: `${labForm.sourceProduct} lavorato`,
      category: sourceLot.category,
      internalBatch: generatedBatch,
      quantity: labForm.pieces,
      unit: "pz",
      purchasePrice:
        toNumber(labForm.pieces) > 0
          ? (toNumber(sourceLot.totalValue) / toNumber(labForm.pieces)).toFixed(2)
          : "",
      totalValue: sourceLot.totalValue,
      expiry: sourceLot.expiry,
      purchasedFor: sourceLot.purchasedFor,
      allergens: sourceLot.allergens,
      status: "OK",
      notes: labForm.notes,
      warehouse: sourceLot.warehouse,
    };

    setDb((prev) => ({
      ...prev,
      labProductions: [{ id: Date.now(), ...labForm, generatedBatch }, ...prev.labProductions],
      lots: [newLot, ...prev.lots],
      movements: [
        {
          id: Date.now() + 2,
          date: today,
          type: "Uscita",
          warehouse: sourceLot.warehouse,
          destinationWarehouse: "",
          product: sourceLot.product,
          internalBatch: sourceLot.internalBatch,
          quantity: sourceLot.quantity,
          unit: sourceLot.unit,
          operator: currentUser?.name || "",
          notes: `Scarico per lavorazione ${generatedBatch}`,
        },
        ...prev.movements,
      ],
    }));

    setLabForm({
      date: today,
      sourceProduct: "",
      sourceBatch: "",
      workType: db.settings.workTypes[0] || "",
      pieces: "",
      generatedBatch: "",
      operator: currentUser?.name || "",
      notes: "",
    });
  }

  function saveWine() {
    if (!wineForm.name.trim()) {
      alert("Inserisci nome vino");
      return;
    }
    setDb((prev) => ({
      ...prev,
      wines: [{ id: Date.now(), ...wineForm }, ...prev.wines],
    }));
    setWineForm({
      name: "",
      winery: "",
      type: "",
      vintage: "",
      format: "0,75L",
      price: "",
      stock: "",
      notes: "",
    });
  }

  function saveUser() {
    if (!userForm.username.trim() || !userForm.password.trim()) {
      alert("Inserisci username e password");
      return;
    }

    if (editingUserId) {
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === editingUserId ? { ...u, ...userForm } : u)),
      }));
    } else {
      if (db.users.some((u) => u.username.toLowerCase() === userForm.username.toLowerCase())) {
        alert("Utente già presente");
        return;
      }
      setDb((prev) => ({
        ...prev,
        users: [{ id: Date.now(), ...userForm }, ...prev.users],
      }));
    }

    resetUserForm();
  }

  function startEditUser(user: User) {
    setEditingUserId(user.id);
    setUserForm({
      username: user.username,
      password: user.password,
      name: user.name,
      role: user.role,
      allowedWarehouses: user.allowedWarehouses,
    });
  }

  function addSettingValue(key: keyof Settings, value: string) {
    const clean = value.trim();
    if (!clean) return;

    setDb((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [key]: [...new Set([...(prev.settings[key] as string[]), clean])],
      },
    }));
  }

  function printLabel(lot: ProductLot) {
    const popup = window.open("", "_blank", "width=400,height=600");
    if (!popup) return;

    popup.document.write(`
      <html>
        <head>
          <title>Etichetta</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; }
            .box { border: 2px solid #000; border-radius: 8px; padding: 16px; width: 280px; }
            h2 { margin: 0 0 12px; }
            p { margin: 6px 0; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="box">
            <h2>${lot.product}</h2>
            <p><strong>Lotto:</strong> ${lot.internalBatch}</p>
            <p><strong>Scadenza:</strong> ${lot.expiry || "-"}</p>
            <p><strong>Allergeni:</strong> ${lot.allergens || "Nessuno"}</p>
            <p><strong>Quantità:</strong> ${lot.quantity} ${lot.unit}</p>
          </div>
        </body>
      </html>
    `);

    popup.document.close();
    popup.focus();
    setTimeout(() => popup.print(), 250);
  }

  const viewerLots = db.lots.filter(
    (lot) =>
      String(lot.purchasedFor || "").trim().toLowerCase() ===
      String(currentUser?.username || "").trim().toLowerCase()
  );

  if (!currentUser) {
    return (
      <div style={pageStyle}>
        <div style={{ maxWidth: 420, margin: "60px auto", ...boxStyle }}>
          <SectionTitle title="MED" subtitle="Accesso gestionale" />
          <div style={{ display: "grid", gap: 12 }}>
            <Field>
              <Label>Username</Label>
              <input
                style={inputStyle}
                value={login.username}
                onChange={(e) => setLogin((p) => ({ ...p, username: e.target.value }))}
              />
            </Field>
            <Field>
              <Label>Password</Label>
              <input
                type="password"
                style={inputStyle}
                value={login.password}
                onChange={(e) => setLogin((p) => ({ ...p, password: e.target.value }))}
              />
            </Field>
            <button style={buttonStyle} onClick={loginUser}>
              Accedi
            </button>
            <div style={{ fontSize: 12, color: "#6b7280" }}>
              Demo admin: admin / admin
            </div>
          </div>
        </div>
      </div>
    );
  }

  const adminTabs: Tab[] = [
    "dashboard",
    "fornitori",
    "prodotti",
    "movimenti",
    "laboratorio",
    "magazzini",
    "vini",
    "impostazioni",
  ];
  const viewerTabs: Tab[] = ["viewer_acquisti", "viewer_vini", "viewer_menu"];

  return (
    <div style={pageStyle}>
      <div style={wrapStyle}>
        <div
          style={{
            ...boxStyle,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 34, fontWeight: 700 }}>Gestionale MED</div>
            <div style={{ color: "#6b7280", marginTop: 4 }}>
              {currentUser.role === "admin" ? "Amministratore" : "Viewer"} • {currentUser.name}
            </div>
          </div>
          <button style={buttonOutlineStyle} onClick={logoutUser}>
            Esci
          </button>
        </div>

        <div style={{ ...boxStyle, display: "flex", flexWrap: "wrap", gap: 10 }}>
          {(currentUser.role === "admin" ? adminTabs : viewerTabs).map((item) => (
            <button
              key={item}
              onClick={() => setTab(item)}
              style={tab === item ? buttonStyle : buttonOutlineStyle}
            >
              {item === "dashboard" && "Dashboard"}
              {item === "fornitori" && "Fornitori"}
              {item === "prodotti" && "Prodotti"}
              {item === "movimenti" && "Movimenti"}
              {item === "laboratorio" && "Laboratorio"}
              {item === "magazzini" && "Magazzini"}
              {item === "vini" && "Vini"}
              {item === "impostazioni" && "Impostazioni"}
              {item === "viewer_acquisti" && "Acquisti"}
              {item === "viewer_vini" && "Vini"}
              {item === "viewer_menu" && "Menù"}
            </button>
          ))}
        </div>

        {tab === "dashboard" && currentUser.role === "admin" ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 14,
            }}
          >
            <div style={boxStyle}>
              <div style={{ color: "#6b7280" }}>Prodotti</div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{db.lots.length}</div>
            </div>
            <div style={boxStyle}>
              <div style={{ color: "#6b7280" }}>Movimenti</div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{db.movements.length}</div>
            </div>
            <div style={boxStyle}>
              <div style={{ color: "#6b7280" }}>Laboratorio</div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{db.labProductions.length}</div>
            </div>
            <div style={boxStyle}>
              <div style={{ color: "#6b7280" }}>Vini</div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{db.wines.length}</div>
            </div>
            <div style={boxStyle}>
              <div style={{ color: "#6b7280" }}>Utenti</div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{db.users.length}</div>
            </div>
            <div style={boxStyle}>
              <div style={{ color: "#6b7280" }}>Magazzini</div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{db.warehouses.length}</div>
            </div>
            <div style={{ ...boxStyle, gridColumn: "1 / -1" }}>
              <SectionTitle title="Giacenze prodotti" />
              <div style={{ display: "grid", gap: 10 }}>
                {uniqueProducts.length === 0 ? (
                  <div style={{ color: "#6b7280" }}>Nessun prodotto registrato.</div>
                ) : (
                  uniqueProducts.map((product) => (
                    <div
                      key={product}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        border: "1px solid #e5e7eb",
                        borderRadius: 14,
                        padding: 12,
                      }}
                    >
                      <div>{product}</div>
                      <div style={{ fontWeight: 700 }}>{getProductStock(product)}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "fornitori" ? (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={boxStyle}>
              <SectionTitle title="Anagrafica fornitori" />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: 16,
                  alignItems: "start",
                }}
              >
                <Field>
                  <Label>Nome</Label>
                  <input
                    style={inputStyle}
                    value={supplierForm.name}
                    onChange={(e) => setSupplierForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Referente</Label>
                  <input
                    style={inputStyle}
                    value={supplierForm.contactName}
                    onChange={(e) =>
                      setSupplierForm((p) => ({ ...p, contactName: e.target.value }))
                    }
                  />
                </Field>
                <Field>
                  <Label>Telefono</Label>
                  <input
                    style={inputStyle}
                    value={supplierForm.phone}
                    onChange={(e) => setSupplierForm((p) => ({ ...p, phone: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Email</Label>
                  <input
                    style={inputStyle}
                    value={supplierForm.email}
                    onChange={(e) => setSupplierForm((p) => ({ ...p, email: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Partita IVA</Label>
                  <input
                    style={inputStyle}
                    value={supplierForm.vatNumber}
                    onChange={(e) =>
                      setSupplierForm((p) => ({ ...p, vatNumber: e.target.value }))
                    }
                  />
                </Field>
                <Field>
                  <Label>Codice fiscale</Label>
                  <input
                    style={inputStyle}
                    value={supplierForm.fiscalCode}
                    onChange={(e) =>
                      setSupplierForm((p) => ({ ...p, fiscalCode: e.target.value }))
                    }
                  />
                </Field>
                <div style={{ gridColumn: "1 / -1" }}>
                  <Label>Note</Label>
                  <textarea
                    style={textareaStyle}
                    value={supplierForm.notes}
                    onChange={(e) => setSupplierForm((p) => ({ ...p, notes: e.target.value }))}
                  />
                </div>
                <div>
                  <button style={buttonStyle} onClick={saveSupplier}>
                    Salva fornitore
                  </button>
                </div>
              </div>
            </div>
            <div style={boxStyle}>
              <SectionTitle title="Elenco fornitori" />
              <div style={{ display: "grid", gap: 10 }}>
                {db.suppliers.map((s) => (
                  <div
                    key={s.id}
                    style={{
                      border: "1px solid #e5e7eb",
                      borderRadius: 14,
                      padding: 12,
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>{s.name}</div>
                    <div style={{ color: "#6b7280", fontSize: 14 }}>
                      {s.contactName || "Nessun referente"}
                    </div>
                    <div style={{ color: "#6b7280", fontSize: 14 }}>
                      P.IVA: {s.vatNumber || "-"} • CF: {s.fiscalCode || "-"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "prodotti" ? (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={boxStyle}>
              <SectionTitle title="Registrazione prodotto" />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: 16,
                  alignItems: "start",
                }}
              >
                <Field>
                  <Label>Data ricezione</Label>
                  <input
                    type="date"
                    style={inputStyle}
                    value={productForm.receivedAt}
                    onChange={(e) => setProductForm((p) => ({ ...p, receivedAt: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Fornitore</Label>
                  <select
                    style={inputStyle}
                    value={productForm.supplier}
                    onChange={(e) => setProductForm((p) => ({ ...p, supplier: e.target.value }))}
                  >
                    <option value=""></option>
                    {db.suppliers
                      .filter((s) => s.active)
                      .map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                  </select>
                </Field>
                <Field>
                  <Label>Prodotto</Label>
                  <input
                    style={inputStyle}
                    value={productForm.product}
                    onChange={(e) => setProductForm((p) => ({ ...p, product: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Categoria</Label>
                  <select
                    style={inputStyle}
                    value={productForm.category}
                    onChange={(e) => setProductForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    {db.settings.categories.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <Field>
                  <Label>Lotto interno</Label>
                  <input
                    style={inputStyle}
                    value={productForm.internalBatch}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, internalBatch: e.target.value }))
                    }
                  />
                </Field>
                <Field>
                  <Label>Quantità</Label>
                  <input
                    style={inputStyle}
                    value={productForm.quantity}
                    onChange={(e) => setProductForm((p) => ({ ...p, quantity: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Unità</Label>
                  <select
                    style={inputStyle}
                    value={productForm.unit}
                    onChange={(e) => setProductForm((p) => ({ ...p, unit: e.target.value }))}
                  >
                    {db.settings.units.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <Field>
                  <Label>Prezzo unitario</Label>
                  <input
                    style={inputStyle}
                    value={productForm.purchasePrice}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, purchasePrice: e.target.value }))
                    }
                  />
                </Field>
                <Field>
                  <Label>Totale</Label>
                  <input
                    style={inputStyle}
                    value={productForm.totalValue || computedTotal}
                    onChange={(e) => setProductForm((p) => ({ ...p, totalValue: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Scadenza</Label>
                  <input
                    type="date"
                    style={inputStyle}
                    value={productForm.expiry}
                    onChange={(e) => setProductForm((p) => ({ ...p, expiry: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Acquistato per</Label>
                  <select
                    style={inputStyle}
                    value={productForm.purchasedFor}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, purchasedFor: e.target.value }))
                    }
                  >
                    <option value="">Generico / Nessun utente</option>
                    {db.users.map((u) => (
                      <option key={u.id} value={u.username}>
                        {u.name ? `${u.name} (${u.username})` : u.username}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field>
                  <Label>Allergeni</Label>
                  <select
                    style={inputStyle}
                    value={productForm.allergens}
                    onChange={(e) => setProductForm((p) => ({ ...p, allergens: e.target.value }))}
                  >
                    {db.settings.allergens.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <Field>
                  <Label>Stato</Label>
                  <select
                    style={inputStyle}
                    value={productForm.status}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, status: e.target.value as LotStatus }))
                    }
                  >
                    <option>OK</option>
                    <option>Non Conforme</option>
                    <option>Esaurito</option>
                  </select>
                </Field>
                <Field>
                  <Label>Magazzino</Label>
                  <select
                    style={inputStyle}
                    value={productForm.warehouse}
                    onChange={(e) => setProductForm((p) => ({ ...p, warehouse: e.target.value }))}
                  >
                    {db.warehouses
                      .filter((w) => w.active)
                      .map((w) => (
                        <option key={w.id}>{w.name}</option>
                      ))}
                  </select>
                </Field>
                <div style={{ gridColumn: "1 / -1" }}>
                  <Label>Note</Label>
                  <textarea
                    style={textareaStyle}
                    value={productForm.notes}
                    onChange={(e) => setProductForm((p) => ({ ...p, notes: e.target.value }))}
                  />
                </div>
                <div>
                  <button style={buttonStyle} onClick={saveProduct}>
                    Salva prodotto
                  </button>
                </div>
              </div>
            </div>
            <div style={boxStyle}>
              <SectionTitle title="Registro prodotti" subtitle="Con etichette e giacenze" />
              <input
                style={{ ...inputStyle, marginBottom: 12 }}
                placeholder="Cerca..."
                value={searchLots}
                onChange={(e) => setSearchLots(e.target.value)}
              />
              <div style={{ display: "grid", gap: 10 }}>
                {filteredLots.map((lot) => (
                  <div
                    key={lot.id}
                    style={{
                      border: "1px solid #e5e7eb",
                      borderRadius: 14,
                      padding: 12,
                      display: "grid",
                      gap: 6,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 10,
                        alignItems: "center",
                        flexWrap: "wrap",
                      }}
                    >
                      <div style={{ fontWeight: 700 }}>{lot.product}</div>
                      <button style={buttonOutlineStyle} onClick={() => printLabel(lot)}>
                        Stampa etichetta
                      </button>
                    </div>
                    <div style={{ color: "#6b7280", fontSize: 14 }}>
                      Lotto: {lot.internalBatch} • Fornitore: {lot.supplier || "-"}
                    </div>
                    <div style={{ color: "#6b7280", fontSize: 14 }}>
                      Magazzino: {lot.warehouse} • Giacenza: {getLotStock(lot)} {lot.unit}
                    </div>
                    <div style={{ color: "#6b7280", fontSize: 14 }}>
                      Scadenza: {lot.expiry} • Allergeni: {lot.allergens}
                    </div>
                    <div style={{ color: "#6b7280", fontSize: 14 }}>
                      Acquistato per: {lot.purchasedFor || "Generico"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "movimenti" ? (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={boxStyle}>
              <SectionTitle title="Movimenti" />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: 16,
                  alignItems: "start",
                }}
              >
                <Field>
                  <Label>Data</Label>
                  <input
                    type="date"
                    style={inputStyle}
                    value={movementForm.date}
                    onChange={(e) => setMovementForm((p) => ({ ...p, date: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Tipo</Label>
                  <select
                    style={inputStyle}
                    value={movementForm.type}
                    onChange={(e) =>
                      setMovementForm((p) => ({
                        ...p,
                        type: e.target.value as MovementType,
                      }))
                    }
                  >
                    <option>Entrata</option>
                    <option>Uscita</option>
                    <option>Trasferimento</option>
                  </select>
                </Field>
                <Field>
                  <Label>Magazzino</Label>
                  <select
                    style={inputStyle}
                    value={movementForm.warehouse}
                    onChange={(e) => setMovementForm((p) => ({ ...p, warehouse: e.target.value }))}
                  >
                    {db.warehouses
                      .filter((w) => w.active)
                      .map((w) => (
                        <option key={w.id}>{w.name}</option>
                      ))}
                  </select>
                </Field>
                {movementForm.type === "Trasferimento" ? (
                  <Field>
                    <Label>Magazzino destinazione</Label>
                    <select
                      style={inputStyle}
                      value={movementForm.destinationWarehouse}
                      onChange={(e) =>
                        setMovementForm((p) => ({
                          ...p,
                          destinationWarehouse: e.target.value,
                        }))
                      }
                    >
                      <option value=""></option>
                      {db.warehouses
                        .filter((w) => w.active && w.name !== movementForm.warehouse)
                        .map((w) => (
                          <option key={w.id}>{w.name}</option>
                        ))}
                    </select>
                  </Field>
                ) : null}
                <Field>
                  <Label>Prodotto</Label>
                  <select
                    style={inputStyle}
                    value={movementForm.product}
                    onChange={(e) => {
                      const value = e.target.value;
                      const firstLot = db.lots.find((x) => x.product === value);
                      setMovementForm((p) => ({
                        ...p,
                        product: value,
                        internalBatch: firstLot?.internalBatch || "",
                      }));
                    }}
                  >
                    <option value=""></option>
                    {uniqueProducts.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <Field>
                  <Label>Lotto</Label>
                  <select
                    style={inputStyle}
                    value={movementForm.internalBatch}
                    onChange={(e) =>
                      setMovementForm((p) => ({ ...p, internalBatch: e.target.value }))
                    }
                  >
                    <option value=""></option>
                    {db.lots
                      .filter((x) => x.product === movementForm.product)
                      .map((x) => (
                        <option key={x.id}>{x.internalBatch}</option>
                      ))}
                  </select>
                </Field>
                <Field>
                  <Label>Quantità</Label>
                  <input
                    style={inputStyle}
                    value={movementForm.quantity}
                    onChange={(e) => setMovementForm((p) => ({ ...p, quantity: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Unità</Label>
                  <select
                    style={inputStyle}
                    value={movementForm.unit}
                    onChange={(e) => setMovementForm((p) => ({ ...p, unit: e.target.value }))}
                  >
                    {db.settings.units.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <Field>
                  <Label>Operatore</Label>
                  <input style={inputStyle} value={movementForm.operator} readOnly />
                </Field>
                <div style={{ gridColumn: "1 / -1" }}>
                  <Label>Note</Label>
                  <textarea
                    style={textareaStyle}
                    value={movementForm.notes}
                    onChange={(e) => setMovementForm((p) => ({ ...p, notes: e.target.value }))}
                  />
                </div>
                <div>
                  <button style={buttonStyle} onClick={saveMovement}>
                    Salva movimento
                  </button>
                </div>
              </div>
            </div>
            <div style={boxStyle}>
              <SectionTitle title="Storico movimenti" />
              <div style={{ display: "grid", gap: 10 }}>
                {db.movements.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      border: "1px solid #e5e7eb",
                      borderRadius: 14,
                      padding: 12,
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>{m.product}</div>
                    <div style={{ color: "#6b7280", fontSize: 14 }}>
                      {m.type} • {m.internalBatch} • {m.quantity} {m.unit}
                    </div>
                    <div style={{ color: "#6b7280", fontSize: 14 }}>
                      {m.date} • {m.warehouse}
                      {m.destinationWarehouse ? ` → ${m.destinationWarehouse}` : ""}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "laboratorio" ? (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={boxStyle}>
              <SectionTitle title="Laboratorio" subtitle="Crea sub-lotti automatici" />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: 16,
                  alignItems: "start",
                }}
              >
                <Field>
                  <Label>Data</Label>
                  <input
                    type="date"
                    style={inputStyle}
                    value={labForm.date}
                    onChange={(e) => setLabForm((p) => ({ ...p, date: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Prodotto origine</Label>
                  <select
                    style={inputStyle}
                    value={labForm.sourceProduct}
                    onChange={(e) => {
                      const value = e.target.value;
                      const firstLot = db.lots.find((x) => x.product === value);
                      setLabForm((p) => ({
                        ...p,
                        sourceProduct: value,
                        sourceBatch: firstLot?.internalBatch || "",
                      }));
                    }}
                  >
                    <option value=""></option>
                    {uniqueProducts.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <Field>
                  <Label>Lotto origine</Label>
                  <select
                    style={inputStyle}
                    value={labForm.sourceBatch}
                    onChange={(e) => setLabForm((p) => ({ ...p, sourceBatch: e.target.value }))}
                  >
                    <option value=""></option>
                    {db.lots
                      .filter((x) => x.product === labForm.sourceProduct)
                      .map((x) => (
                        <option key={x.id}>{x.internalBatch}</option>
                      ))}
                  </select>
                </Field>
                <Field>
                  <Label>Tipo lavorazione</Label>
                  <select
                    style={inputStyle}
                    value={labForm.workType}
                    onChange={(e) => setLabForm((p) => ({ ...p, workType: e.target.value }))}
                  >
                    {db.settings.workTypes.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Field>
                <Field>
                  <Label>Pezzi creati</Label>
                  <input
                    style={inputStyle}
                    value={labForm.pieces}
                    onChange={(e) => setLabForm((p) => ({ ...p, pieces: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Operatore</Label>
                  <input style={inputStyle} value={labForm.operator} readOnly />
                </Field>
                <div style={{ gridColumn: "1 / -1" }}>
                  <Label>Note</Label>
                  <textarea
                    style={textareaStyle}
                    value={labForm.notes}
                    onChange={(e) => setLabForm((p) => ({ ...p, notes: e.target.value }))}
                  />
                </div>
                <div>
                  <button style={buttonStyle} onClick={saveLabProduction}>
                    Registra lavorazione
                  </button>
                </div>
              </div>
            </div>
            <div style={boxStyle}>
              <SectionTitle title="Storico lavorazioni" />
              <div style={{ display: "grid", gap: 10 }}>
                {db.labProductions.map((x) => (
                  <div
                    key={x.id}
                    style={{
                      border: "1px solid #e5e7eb",
                      borderRadius: 14,
                      padding: 12,
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>{x.sourceProduct}</div>
                    <div style={{ color: "#6b7280", fontSize: 14 }}>
                      Lotto origine: {x.sourceBatch}
                    </div>
                    <div style={{ color: "#6b7280", fontSize: 14 }}>
                      Sub-lotto creato: {x.generatedBatch}
                    </div>
                    <div style={{ color: "#6b7280", fontSize: 14 }}>
                      {x.workType} • {x.pieces} pezzi
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "magazzini" ? (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={boxStyle}>
              <SectionTitle title="Magazzini" />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: 16,
                  alignItems: "start",
                }}
              >
                <Field>
                  <Label>Nome magazzino</Label>
                  <input
                    style={inputStyle}
                    value={warehouseForm.name}
                    onChange={(e) => setWarehouseForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Attivo</Label>
                  <select
                    style={inputStyle}
                    value={warehouseForm.active ? "si" : "no"}
                    onChange={(e) =>
                      setWarehouseForm((p) => ({ ...p, active: e.target.value === "si" }))
                    }
                  >
                    <option value="si">Sì</option>
                    <option value="no">No</option>
                  </select>
                </Field>
                <div>
                  <button style={buttonStyle} onClick={saveWarehouse}>
                    Salva magazzino
                  </button>
                </div>
              </div>
            </div>
            <div style={boxStyle}>
              <SectionTitle title="Elenco magazzini" />
              <div style={{ display: "grid", gap: 10 }}>
                {db.warehouses.map((w) => (
                  <div
                    key={w.id}
                    style={{
                      border: "1px solid #e5e7eb",
                      borderRadius: 14,
                      padding: 12,
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>{w.name}</div>
                    <div style={{ color: "#6b7280", fontSize: 14 }}>
                      {w.active ? "Attivo" : "Non attivo"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "vini" ? (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={boxStyle}>
              <SectionTitle title="Vini" />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: 16,
                  alignItems: "start",
                }}
              >
                <Field>
                  <Label>Nome</Label>
                  <input
                    style={inputStyle}
                    value={wineForm.name}
                    onChange={(e) => setWineForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Cantina</Label>
                  <input
                    style={inputStyle}
                    value={wineForm.winery}
                    onChange={(e) => setWineForm((p) => ({ ...p, winery: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Tipologia</Label>
                  <input
                    style={inputStyle}
                    value={wineForm.type}
                    onChange={(e) => setWineForm((p) => ({ ...p, type: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Annata</Label>
                  <input
                    style={inputStyle}
                    value={wineForm.vintage}
                    onChange={(e) => setWineForm((p) => ({ ...p, vintage: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Formato</Label>
                  <input
                    style={inputStyle}
                    value={wineForm.format}
                    onChange={(e) => setWineForm((p) => ({ ...p, format: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Prezzo</Label>
                  <input
                    style={inputStyle}
                    value={wineForm.price}
                    onChange={(e) => setWineForm((p) => ({ ...p, price: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Stock</Label>
                  <input
                    style={inputStyle}
                    value={wineForm.stock}
                    onChange={(e) => setWineForm((p) => ({ ...p, stock: e.target.value }))}
                  />
                </Field>
                <div style={{ gridColumn: "1 / -1" }}>
                  <Label>Note</Label>
                  <textarea
                    style={textareaStyle}
                    value={wineForm.notes}
                    onChange={(e) => setWineForm((p) => ({ ...p, notes: e.target.value }))}
                  />
                </div>
                <div>
                  <button style={buttonStyle} onClick={saveWine}>
                    Salva vino
                  </button>
                </div>
              </div>
            </div>
            <div style={boxStyle}>
              <SectionTitle title="Lista vini" />
              <div style={{ display: "grid", gap: 10 }}>
                {db.wines.map((w) => (
                  <div
                    key={w.id}
                    style={{
                      border: "1px solid #e5e7eb",
                      borderRadius: 14,
                      padding: 12,
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>{w.name}</div>
                    <div style={{ color: "#6b7280", fontSize: 14 }}>
                      {w.winery} • {w.type}
                    </div>
                    <div style={{ color: "#6b7280", fontSize: 14 }}>
                      € {w.price || "-"} • Stock {w.stock || "-"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "impostazioni" ? (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={boxStyle}>
              <SectionTitle title="Utenti" />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: 16,
                  alignItems: "start",
                }}
              >
                <Field>
                  <Label>Nome</Label>
                  <input
                    style={inputStyle}
                    value={userForm.name}
                    onChange={(e) => setUserForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Username</Label>
                  <input
                    style={inputStyle}
                    value={userForm.username}
                    onChange={(e) => setUserForm((p) => ({ ...p, username: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Password</Label>
                  <input
                    style={inputStyle}
                    value={userForm.password}
                    onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))}
                  />
                </Field>
                <Field>
                  <Label>Ruolo</Label>
                  <select
                    style={inputStyle}
                    value={userForm.role}
                    onChange={(e) =>
                      setUserForm((p) => ({ ...p, role: e.target.value as Role }))
                    }
                  >
                    <option value="admin">admin</option>
                    <option value="viewer">viewer</option>
                  </select>
                </Field>

                {userForm.role === "viewer" ? (
                  <div style={{ gridColumn: "1 / -1" }}>
                    <Label>Magazzini visibili</Label>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {db.warehouses.map((w) => (
                        <button
                          key={w.id}
                          style={
                            userForm.allowedWarehouses.includes(w.name)
                              ? buttonStyle
                              : buttonOutlineStyle
                          }
                          onClick={() =>
                            setUserForm((prev) => ({
                              ...prev,
                              allowedWarehouses: prev.allowedWarehouses.includes(w.name)
                                ? prev.allowedWarehouses.filter((x) => x !== w.name)
                                : [...prev.allowedWarehouses, w.name],
                            }))
                          }
                        >
                          {w.name}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div style={{ display: "flex", gap: 8 }}>
                  <button style={buttonStyle} onClick={saveUser}>
                    {editingUserId ? "Salva modifiche" : "Aggiungi utente"}
                  </button>
                  {editingUserId ? (
                    <button style={buttonOutlineStyle} onClick={resetUserForm}>
                      Annulla
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <div style={boxStyle}>
              <SectionTitle title="Elenco utenti" />
              <div style={{ display: "grid", gap: 10 }}>
                {db.users.map((u) => (
                  <div
                    key={u.id}
                    style={{
                      border: "1px solid #e5e7eb",
                      borderRadius: 14,
                      padding: 12,
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>{u.name || u.username}</div>
                      <div style={{ color: "#6b7280", fontSize: 14 }}>
                        {u.username} • {u.role}
                      </div>
                    </div>
                    <button style={buttonOutlineStyle} onClick={() => startEditUser(u)}>
                      Modifica
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div style={boxStyle}>
              <SectionTitle title="Parametri" />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: 16,
                  alignItems: "start",
                }}
              >
                <Field>
                  <Label>Nuova categoria</Label>
                  <input
                    style={inputStyle}
                    value={settingsForm.category}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, category: e.target.value }))}
                  />
                  <button
                    style={buttonOutlineStyle}
                    onClick={() => {
                      addSettingValue("categories", settingsForm.category);
                      setSettingsForm((p) => ({ ...p, category: "" }));
                    }}
                  >
                    Aggiungi
                  </button>
                </Field>
                <Field>
                  <Label>Nuova unità</Label>
                  <input
                    style={inputStyle}
                    value={settingsForm.unit}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, unit: e.target.value }))}
                  />
                  <button
                    style={buttonOutlineStyle}
                    onClick={() => {
                      addSettingValue("units", settingsForm.unit);
                      setSettingsForm((p) => ({ ...p, unit: "" }));
                    }}
                  >
                    Aggiungi
                  </button>
                </Field>
                <Field>
                  <Label>Nuovo allergene</Label>
                  <input
                    style={inputStyle}
                    value={settingsForm.allergen}
                    onChange={(e) =>
                      setSettingsForm((p) => ({ ...p, allergen: e.target.value }))
                    }
                  />
                  <button
                    style={buttonOutlineStyle}
                    onClick={() => {
                      addSettingValue("allergens", settingsForm.allergen);
                      setSettingsForm((p) => ({ ...p, allergen: "" }));
                    }}
                  >
                    Aggiungi
                  </button>
                </Field>
                <Field>
                  <Label>Nuova lavorazione</Label>
                  <input
                    style={inputStyle}
                    value={settingsForm.workType}
                    onChange={(e) =>
                      setSettingsForm((p) => ({ ...p, workType: e.target.value }))
                    }
                  />
                  <button
                    style={buttonOutlineStyle}
                    onClick={() => {
                      addSettingValue("workTypes", settingsForm.workType);
                      setSettingsForm((p) => ({ ...p, workType: "" }));
                    }}
                  >
                    Aggiungi
                  </button>
                </Field>
              </div>
            </div>
          </div>
        ) : null}

        {tab === "viewer_acquisti" ? (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={boxStyle}>
              <SectionTitle title="I tuoi acquisti" />
              <div style={{ display: "grid", gap: 10 }}>
                {viewerLots.length === 0 ? (
                  <div style={{ color: "#6b7280" }}>
                    Nessun acquisto collegato al tuo utente.
                  </div>
                ) : (
                  viewerLots.map((lot) => (
                    <div
                      key={lot.id}
                      style={{
                        border: "1px solid #e5e7eb",
                        borderRadius: 14,
                        padding: 12,
                      }}
                    >
                      <div style={{ fontWeight: 700 }}>{lot.product}</div>
                      <div style={{ color: "#6b7280", fontSize: 14 }}>
                        {lot.receivedAt} • {lot.supplier}
                      </div>
                      <div style={{ color: "#6b7280", fontSize: 14 }}>
                        € {lot.purchasePrice || "-"} • Totale € {lot.totalValue || "-"}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "viewer_vini" ? (
          <div style={boxStyle}>
            <SectionTitle title="Lista vini" />
            <div style={{ display: "grid", gap: 10 }}>
              {db.wines.map((w) => (
                <div
                  key={w.id}
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: 14,
                    padding: 12,
                  }}
                >
                  <div style={{ fontWeight: 700 }}>{w.name}</div>
                  <div style={{ color: "#6b7280", fontSize: 14 }}>
                    {w.winery} • {w.type}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {tab === "viewer_menu" ? (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={boxStyle}>
              <SectionTitle title="Menù settimanale" />
              <textarea
                style={{ ...textareaStyle, minHeight: 140 }}
                value={db.menuProducts}
                onChange={(e) => setDb((prev) => ({ ...prev, menuProducts: e.target.value }))}
              />
            </div>
            <div style={boxStyle}>
              <SectionTitle title="Richiesta modifica menù" />
              <textarea
                style={textareaStyle}
                value={menuRequestText}
                onChange={(e) => setMenuRequestText(e.target.value)}
              />
              <div style={{ marginTop: 12 }}>
                <button
                  style={buttonStyle}
                  onClick={() => {
                    if (!menuRequestText.trim()) return;
                    setDb((prev) => ({
                      ...prev,
                      menuRequests: [
                        {
                          id: Date.now(),
                          text: menuRequestText,
                          createdBy: currentUser.name,
                          createdAt: new Date().toLocaleString(),
                        },
                        ...prev.menuRequests,
                      ],
                    }));
                    setMenuRequestText("");
                  }}
                >
                  Invia richiesta
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
