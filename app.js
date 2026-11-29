import React, { useState, useEffect, useMemo, useRef } from "react";
import { initializeApp, getApps } from "firebase/app";
import {
  getDatabase,
  ref,
  set,
  get,
  onValue,
  update,
  runTransaction
} from "firebase/database";
import { firebaseConfig, CAFE_ID } from "./firebase-config.js";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80";

const CART_KEY = "nightbiteCart";
const CUSTOMER_KEY = "nightbiteCustomer";
const LAST_ORDER_KEY = "nightbiteLastOrderId";
const KITCHEN_AUTH_KEY = "nightbiteKitchenAuth";
const KITCHEN_PASSCODE = "chef2024";

const STATUS_STEPS = [
  { key: "confirmed", label: "Order Confirmed", sub: "Received by NightBite kitchen" },
  { key: "preparing", label: "Preparing", sub: "Your hot food is being cooked" },
  { key: "out_for_delivery", label: "Out for Delivery", sub: "Rider is heading to your hostel" },
  { key: "delivered", label: "Complete Delivery", sub: "Delivered — enjoy your study fuel!" }
];

const DEFAULT_MENU_DATA = {
  settings: {
    cafeName: "NightBite",
    tagline: "LATE NIGHT HOSTEL DELIVERY",
    currency: "₹",
    whatsappNumber: "919876543210",
    heroImage:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1000&q=80",
    menuNote: "Late-night delivery straight to your hostel gate or block. Prices shown in ₹."
  },
  categories: ["Bites", "Burgers", "Pizza", "Drinks", "Desserts"],
  items: [
    {
      id: "item-01",
      name: "Loaded Peri-Peri Fries",
      description: "Crispy golden fries tossed in fiery peri-peri with cheesy hostel-special dip.",
      price: 169,
      category: "Bites",
      image: "https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=800&q=80",
      tag: "ALL-NIGHTER FUEL",
      badge: "Crispy & spicy",
      veg: true,
      available: true
    },
    {
      id: "item-02",
      name: "Crispy Chicken Popcorn",
      description: "Bite-sized crunchy chicken strips with smoky chipotle mayo — easy to eat while studying.",
      price: 219,
      category: "Bites",
      image: "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80",
      tag: "ROOMMATE SHARE",
      badge: "Zero mess bite",
      veg: false,
      available: true
    },
    {
      id: "item-03",
      name: "Midnight Paneer Tikka Wrap",
      description: "Char-grilled spiced paneer, crunchy onions, and mint mayo rolled in a toasted tortilla.",
      price: 229,
      category: "Bites",
      image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80",
      tag: "EXAM FAVOURITE",
      badge: "Heavy & filling",
      veg: true,
      available: true
    },
    {
      id: "item-04",
      name: "NightBite Crunch Burger",
      description: "Crunchy herb patty, molten cheddar, jalapenos, and our signature NightBite sauce.",
      price: 249,
      category: "Burgers",
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
      tag: "NIGHTBITE SIGNATURE",
      badge: "Hostel bestseller",
      veg: true,
      available: true
    },
    {
      id: "item-05",
      name: "2 AM Smoky BBQ Chicken Burger",
      description: "Juicy grilled chicken, smoky BBQ glaze, double cheese, and crisp lettuce.",
      price: 299,
      category: "Burgers",
      image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
      tag: "BESTSELLER",
      badge: "Smoky & loaded",
      veg: false,
      available: true
    },
    {
      id: "item-06",
      name: "Double Cheese Melt Burger",
      description: "Spiced patty stacked with double cheese slices and tangy garlic mayo.",
      price: 279,
      category: "Burgers",
      image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80",
      tag: "CHEESE OVERLOAD",
      badge: "Extra cheesy",
      veg: true,
      available: true
    },
    {
      id: "item-07",
      name: "Hostel Squad Margherita",
      description: "Rich tomato sauce, stretchy mozzarella, and oregano baked on a crisp crust.",
      price: 299,
      category: "Pizza",
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
      tag: "SQUAD PICK",
      badge: "6 slices",
      veg: true,
      available: true
    },
    {
      id: "item-08",
      name: "Firecracker Chicken Pizza",
      description: "Spicy chicken chunks, bell peppers, red paprika, and hot molten mozzarella.",
      price: 379,
      category: "Pizza",
      image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=800&q=80",
      tag: "WAKE-UP SPICE",
      badge: "For spice lovers",
      veg: false,
      available: true
    },
    {
      id: "item-09",
      name: "All-Nighter Cold Coffee",
      description: "Strong double-shot espresso blended with chilled milk and rich cocoa.",
      price: 169,
      category: "Drinks",
      image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80",
      tag: "STUDY BOOSTER",
      badge: "High caffeine",
      veg: true,
      available: true
    },
    {
      id: "item-10",
      name: "Mango Chill Cooler",
      description: "Sweet mango punch with zesty lime and fizzy soda.",
      price: 149,
      category: "Drinks",
      image: "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=800&q=80",
      tag: "REFRESHING",
      badge: "Cool & fruity",
      veg: true,
      available: true
    },
    {
      id: "item-11",
      name: "Mint Mojito Fizz",
      description: "Fresh lemon, crushed mint leaves, and chilled sparkling fizz.",
      price: 129,
      category: "Drinks",
      image: "https://images.unsplash.com/photo-1513558161293-cdaf765edfd47?auto=format&fit=crop&w=800&q=80",
      tag: "FEEL-GOOD SIP",
      badge: "Super fresh",
      veg: true,
      available: true
    },
    {
      id: "item-12",
      name: "Hot Choco Lava Cake",
      description: "Warm dark chocolate cake with a molten gooey centre for post-exam therapy.",
      price: 189,
      category: "Desserts",
      image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
      tag: "3 AM CRAVING",
      badge: "Served warm",
      veg: true,
      available: true
    }
  ]
};

/* ---------- Firebase Initialization ---------- */

const isFirebaseConfigured = Boolean(
  firebaseConfig &&
    firebaseConfig.databaseURL &&
    !firebaseConfig.databaseURL.includes("PASTE") &&
    !firebaseConfig.apiKey.includes("PASTE")
);

let db = null;
if (isFirebaseConfigured) {
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    db = getDatabase(app);
  } catch (err) {
    console.warn("Firebase initialization error:", err);
  }
}

/* ---------- Helper Functions ---------- */

function resolveImg(src) {
  const raw = String(src || "").trim();
  if (!raw) return FALLBACK_IMG;
  if (raw.startsWith("/")) return raw.slice(1);
  return raw;
}

function cleanPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 10) return "91" + digits;
  return digits;
}

function normalizeStatus(status) {
  if (!status || status === "new") return "confirmed";
  if (status === "ready") return "out_for_delivery";
  if (status === "completed") return "delivered";
  return status;
}

function statusTitle(status) {
  const s = normalizeStatus(status);
  if (s === "cancelled") return "Order Cancelled ❌";
  const found = STATUS_STEPS.find((step) => step.key === s);
  return found ? found.label : "Order Confirmed";
}

function buildTrackingUrl(orderId) {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("order", orderId);
  return url.href;
}

function buildWhatsAppBill(order, currencySymbol = "₹") {
  const symbol = order.currency || currencySymbol;
  const trackingUrl = buildTrackingUrl(order.orderId);
  const lines = (order.items || [])
    .map((item) => `• ${item.qty}x ${item.name} — ${symbol}${item.price * item.qty}`)
    .join("\n");

  return [
    `🌙 *NIGHTBITE — ONLINE BILL*`,
    `━━━━━━━━━━━━━━━━━━`,
    `*Order ID:* ${order.orderId}`,
    `*Status:* ${statusTitle(order.status)}`,
    `*Student:* ${order.customerName || "Student"} (${order.phone || "—"})`,
    `*Delivery Address:* ${order.address || order.table || "Hostel"}`,
    order.note ? `*Note:* ${order.note}` : null,
    `━━━━━━━━━━━━━━━━━━`,
    `*Order Items:*`,
    lines,
    `━━━━━━━━━━━━━━━━━━`,
    `*TOTAL BILL:* ${symbol}${order.total}`,
    `━━━━━━━━━━━━━━━━━━`,
    `📍 *Track live order status:*`,
    trackingUrl
  ]
    .filter(Boolean)
    .join("\n");
}

function SmartImage({ src, alt, className, style }) {
  const [imgSrc, setImgSrc] = useState(() => resolveImg(src));

  useEffect(() => {
    setImgSrc(resolveImg(src));
  }, [src]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      style={style}
      loading="lazy"
      onError={() => {
        if (imgSrc !== FALLBACK_IMG) setImgSrc(FALLBACK_IMG);
      }}
    />
  );
}

/* ==========================================================
   MAIN APP COMPONENT
   ========================================================== */

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const initialView = params.get("view") === "kitchen" ? "kitchen" : "menu";
  const initialHostel = (params.get("hostel") || params.get("table") || "").trim();
  const initialOrderParam = (params.get("order") || "").trim().toUpperCase();

  const [view, setView] = useState(initialView);
  const [menuData, setMenuData] = useState(DEFAULT_MENU_DATA);
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [customer, setCustomer] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CUSTOMER_KEY) || "{}");
      return {
        name: saved.name || "",
        phone: saved.phone || "",
        address: initialHostel || saved.address || "",
        note: ""
      };
    } catch {
      return { name: "", phone: "", address: initialHostel, note: "" };
    }
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [placing, setPlacing] = useState(false);

  const [trackModalOpen, setTrackModalOpen] = useState(false);
  const [trackInputId, setTrackInputId] = useState(
    () => localStorage.getItem(LAST_ORDER_KEY) || ""
  );
  const [trackError, setTrackError] = useState(false);

  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrMode, setQrMode] = useState("hostel");
  const [qrHostelName, setQrHostelName] = useState("");

  const [toastMsg, setToastMsg] = useState("");
  const toastTimerRef = useRef(null);

  const currency = menuData?.settings?.currency || "₹";
  const money = (amount) => `${currency}${Number(amount || 0).toLocaleString("en-IN")}`;

  function showToast(msg) {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(""), 2600);
  }

  /* Load menu-data.json on mount */
  useEffect(() => {
    fetch("./menu-data.json", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json && Array.isArray(json.items)) {
          setMenuData({
            settings: { ...DEFAULT_MENU_DATA.settings, ...(json.settings || {}) },
            categories:
              Array.isArray(json.categories) && json.categories.length
                ? json.categories
                : DEFAULT_MENU_DATA.categories,
            items: json.items
          });
        }
      })
      .catch(() => {
        /* Keep DEFAULT_MENU_DATA fallback */
      });
  }, []);

  /* Save cart to localStorage */
  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  /* Auto-open order tracker if ?order=NB-XXXX is in URL */
  useEffect(() => {
    if (initialOrderParam && view === "menu") {
      lookupAndOpenOrder(initialOrderParam);
    }
  }, [initialOrderParam, view]);

  /* Subscribe to live Firebase updates when viewing a trackedOrder */
  useEffect(() => {
    if (!db || !trackedOrder?.orderId) return;
    const orderRef = ref(db, `orders/${CAFE_ID}/${trackedOrder.orderId}`);
    const unsubscribe = onValue(orderRef, (snap) => {
      if (snap.exists()) {
        setTrackedOrder(snap.val());
      }
    });
    return () => unsubscribe();
  }, [trackedOrder?.orderId]);

  /* Cart Helpers */
  const getItem = (id) => menuData.items.find((item) => item.id === id);

  const qtyOf = (id) => {
    const found = cart.find((line) => line.id === id);
    return found ? found.qty : 0;
  };

  function setQty(id, nextQty) {
    const item = getItem(id);
    if (!item || item.available === false) return;
    const clamped = Math.max(0, Math.min(99, nextQty));

    setCart((prev) => {
      if (clamped === 0) return prev.filter((line) => line.id !== id);
      const exists = prev.find((line) => line.id === id);
      if (exists) {
        return prev.map((line) => (line.id === id ? { ...line, qty: clamped } : line));
      }
      return [...prev, { id, qty: clamped }];
    });
  }

  const cartStats = useMemo(() => {
    let count = 0;
    let total = 0;
    cart.forEach((line) => {
      const item = getItem(line.id);
      if (!item) return;
      count += line.qty;
      total += Number(item.price) * line.qty;
    });
    return { count, total };
  }, [cart, menuData.items]);

  const filteredItems = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return menuData.items.filter((item) => {
      const catMatch = activeCategory === "all" || item.category === activeCategory;
      const searchMatch =
        !term ||
        `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(term);
      return catMatch && searchMatch;
    });
  }, [menuData.items, activeCategory, searchTerm]);

  /* Order ID Generation & Placement */
  function newLocalOrderId() {
    const seq = Number(localStorage.getItem("nightbiteLocalSeq") || 0) + 1;
    localStorage.setItem("nightbiteLocalSeq", String(seq));
    return "NB-" + String(seq).padStart(4, "0");
  }

  async function nextOrderId() {
    try {
      const counterRef = ref(db, `counters/${CAFE_ID}/orderSeq`);
      const res = await runTransaction(counterRef, (curr) => (curr || 0) + 1);
      const seq = res.snapshot.val() || Date.now() % 10000;
      return "NB-" + String(seq).padStart(4, "0");
    } catch {
      return "NB-" + String(Date.now() % 100000).padStart(4, "0");
    }
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    if (placing || !cart.length) return;

    const name = customer.name.trim();
    const phone = customer.phone.trim();
    const phoneDigits = phone.replace(/\D/g, "");
    const address = customer.address.trim();
    const note = customer.note.trim();

    if (!name) {
      showToast("Please enter your name");
      return;
    }
    if (phoneDigits.length < 10) {
      showToast("Please enter a valid 10-digit WhatsApp number");
      return;
    }
    if (!address) {
      showToast("Please enter your hostel / block / drop gate");
      return;
    }

    try {
      localStorage.setItem(CUSTOMER_KEY, JSON.stringify({ name, phone, address }));
    } catch {
      /* ignore */
    }

    setPlacing(true);

    const items = cart
      .map((line) => {
        const item = getItem(line.id);
        if (!item) return null;
        return {
          id: line.id,
          name: item.name,
          price: Number(item.price),
          qty: line.qty,
          veg: item.veg !== false
        };
      })
      .filter(Boolean);

    const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    let orderId;

    if (db) {
      try {
        orderId = await nextOrderId();
        const payload = {
          orderId,
          items,
          total,
          currency,
          customerName: name,
          phone,
          address,
          table: address,
          note,
          status: "confirmed",
          createdAt: Date.now()
        };
        await set(ref(db, `orders/${CAFE_ID}/${orderId}`), payload);
      } catch {
        orderId = newLocalOrderId();
      }
    } else {
      orderId = newLocalOrderId();
    }

    const finalOrder = {
      orderId,
      items,
      total,
      currency,
      customerName: name,
      phone,
      address,
      table: address,
      note,
      status: "confirmed",
      createdAt: Date.now()
    };

    try {
      localStorage.setItem(LAST_ORDER_KEY, orderId);
      const localOrders = JSON.parse(localStorage.getItem("nightbiteOrders") || "[]");
      localOrders.unshift(finalOrder);
      localStorage.setItem("nightbiteOrders", JSON.stringify(localOrders.slice(0, 30)));
    } catch {
      /* ignore */
    }

    setCart([]);
    setCustomer((prev) => ({ ...prev, note: "" }));
    setTrackedOrder(finalOrder);
    setDrawerOpen(true);
    setPlacing(false);
  }

  async function lookupAndOpenOrder(rawId) {
    const cleanId = String(rawId || "").trim().toUpperCase();
    if (!cleanId) return false;

    let found = null;
    if (db) {
      try {
        const snap = await get(ref(db, `orders/${CAFE_ID}/${cleanId}`));
        if (snap.exists()) found = snap.val();
      } catch {
        /* ignore */
      }
    }

    if (!found) {
      try {
        const local = JSON.parse(localStorage.getItem("nightbiteOrders") || "[]");
        found = local.find((o) => String(o.orderId).toUpperCase() === cleanId) || null;
      } catch {
        /* ignore */
      }
    }

    if (!found) {
      showToast(`Order ${cleanId} not found`);
      return false;
    }

    setTrackedOrder(found);
    setTrackModalOpen(false);
    setDrawerOpen(true);
    return true;
  }

  /* QR URL Builder */
  const qrTargetUrl = useMemo(() => {
    const base = new URL(window.location.href);
    base.search = "";
    base.hash = "";
    if (qrMode === "kitchen") {
      base.searchParams.set("view", "kitchen");
      return base.href;
    }
    if (qrHostelName.trim()) {
      base.searchParams.set("hostel", qrHostelName.trim());
    }
    return base.href;
  }, [qrMode, qrHostelName]);

  const qrImageUrl = useMemo(() => {
    const service = new URL("https://api.qrserver.com/v1/create-qr-code/");
    service.searchParams.set("size", "400x400");
    service.searchParams.set("margin", "14");
    service.searchParams.set("data", qrTargetUrl);
    return service.toString();
  }, [qrTargetUrl]);

  /* If Kitchen View is active, render Kitchen & Dispatch Board */
  if (view === "kitchen") {
    return (
      <KitchenDispatchView
        db={db}
        currency={currency}
        onBackToMenu={() => {
          const url = new URL(window.location.href);
          url.searchParams.delete("view");
          window.history.replaceState({}, "", url.href);
          setView("menu");
        }}
      />
    );
  }

  const lastOrderId = localStorage.getItem(LAST_ORDER_KEY) || "";
  const cafePhone = cleanPhone(menuData?.settings?.whatsappNumber || "");

  return (
    <>
      <header className="site-header">
        <div className="shell header-inner">
          <a className="brand" href="#home" aria-label="NightBite home">
            <span className="brand-mark" aria-hidden="true">N</span>
            <span className="brand-text">
              <strong>
                NIGHT<span>BITE</span>
              </strong>
              <small>{menuData.settings.tagline || "LATE NIGHT HOSTEL DELIVERY"}</small>
            </span>
          </a>

          <nav className="main-nav" aria-label="Main navigation">
            <a href="#menu">Menu</a>
            <a href="#about">How it works</a>
          </nav>

          <div className="header-right">
            <button
              className="track-nav-btn"
              type="button"
              onClick={() => {
                setTrackInputId(localStorage.getItem(LAST_ORDER_KEY) || "");
                setTrackError(false);
                setTrackModalOpen(true);
              }}
            >
              <span aria-hidden="true">📍</span>
              <span>Track order</span>
            </button>

            <button
              className="cart-btn"
              type="button"
              onClick={() => {
                setTrackedOrder(null);
                setDrawerOpen(true);
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 5h2l2.3 10.4a2 2 0 0 0 2 1.6h7.4a2 2 0 0 0 2-1.6L21 8H7"></path>
                <circle cx="10" cy="20" r="1.3"></circle>
                <circle cx="18" cy="20" r="1.3"></circle>
              </svg>
              <span className="cart-btn__label">Cart</span>
              {cartStats.count > 0 && <b className="cart-count">{cartStats.count}</b>}
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero shell" id="home">
          <div className="hero-copy">
            <p className="eyebrow">Hostel gate locked? We got you.</p>
            <h1>
              2 AM cravings.
              <br />
              <span>Delivered to your hostel.</span>
            </h1>
            <p className="hero-description">
              Pulling an all-nighter for exams, coding till sunrise, or starving after
              hostel curfew? Don’t sleep hungry — NightBite brings hot, cheesy comfort
              food straight to your hostel block or gate.
            </p>

            <div className="hero-actions">
              <a className="button-primary" href="#menu">
                Order late-night food <span aria-hidden="true">↘</span>
              </a>
              <button
                className="button-ghost"
                type="button"
                onClick={() => {
                  setTrackInputId(localStorage.getItem(LAST_ORDER_KEY) || "");
                  setTrackError(false);
                  setTrackModalOpen(true);
                }}
              >
                Track existing order <span aria-hidden="true">→</span>
              </button>
            </div>

            <div className="service-note" style={{ marginTop: "22px" }}>
              <span className="service-dot" aria-hidden="true"></span>
              <span>
                Hostel drop <i>•</i> WhatsApp bill <i>•</i> Live order tracking
              </span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-orbit" aria-hidden="true"></div>
            <div className="hero-photo-wrap">
              <SmartImage
                className="hero-photo"
                src={menuData.settings.heroImage}
                alt="NightBite loaded burger for late-night cravings"
              />
            </div>
            <div className="hero-sticker" aria-hidden="true">
              <span>LATE</span>
              <strong>NIGHT</strong>
              <span>SAVIOUR</span>
            </div>
            <div className="hero-label" aria-hidden="true">
              <span>HOSTEL</span>
              <strong>NIGHTBITE</strong>
              <span>DELIVERY</span>
            </div>
          </div>
        </section>

        <section className="benefit-strip" aria-label="NightBite highlights">
          <div className="shell benefit-grid">
            <div className="benefit-item">
              <span className="benefit-symbol" aria-hidden="true">✦</span>
              <span>Made for late-night study sessions</span>
            </div>
            <div className="benefit-item">
              <span className="benefit-symbol" aria-hidden="true">✳</span>
              <span>Delivered to your hostel gate or block</span>
            </div>
            <div className="benefit-item">
              <span className="benefit-symbol" aria-hidden="true">↗</span>
              <span>Instant WhatsApp bill &amp; live tracking</span>
            </div>
          </div>
        </section>

        <section className="menu-section shell" id="menu">
          <div className="section-heading">
            <div>
              <p className="eyebrow">The NightBite menu</p>
              <h2>
                Fuel for <span>night owls.</span>
              </h2>
              <p className="section-intro">
                Add your cravings, enter your hostel details, and track your food live.
              </p>
            </div>

            <label className="search-box">
              <span className="sr-only">Search the menu</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.3"></circle>
                <path d="m15.5 15.5 4.2 4.2"></path>
              </svg>
              <input
                type="search"
                placeholder="Search burgers, fries, coffee…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </label>
          </div>

          <div className="filter-row">
            <div className="filter-list" role="group" aria-label="Filter menu by category">
              {["all", ...menuData.categories].map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    className={`filter-btn${isActive ? " is-active" : ""}`}
                    aria-pressed={isActive}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category === "all" ? "All" : category}
                  </button>
                );
              })}
            </div>
            <p className="result-count" aria-live="polite">
              {filteredItems.length} {filteredItems.length === 1 ? "dish" : "dishes"}
            </p>
          </div>

          <div className="menu-grid">
            {filteredItems.map((item) => {
              const available = item.available !== false;
              const qty = qtyOf(item.id);
              return (
                <article key={item.id} className="menu-card">
                  <div className="menu-card__image">
                    <SmartImage
                      src={item.image}
                      alt={item.name}
                      style={
                        available ? undefined : { opacity: 0.45, filter: "grayscale(0.5)" }
                      }
                    />
                    {available && item.tag && <span className="dish-tag">{item.tag}</span>}
                    {!available && <span className="dish-tag">SOLD OUT</span>}
                  </div>

                  <div className="menu-card__body">
                    <div className="menu-card__top">
                      <div>
                        <h3>{item.name}</h3>
                        <p>{item.description}</p>
                      </div>
                      <strong className="menu-price">{money(item.price)}</strong>
                    </div>

                    <div className="menu-card__bottom">
                      <span className="food-type">
                        <span
                          className={`food-mark${item.veg ? "" : " food-mark--nonveg"}`}
                        ></span>
                        {item.veg ? "Veg" : "Non-veg"}
                      </span>
                      <span className="card-extra">{item.badge || ""}</span>
                    </div>

                    <div className="card-actions">
                      {!available ? (
                        <button className="add-btn" type="button" disabled>
                          Sold out tonight
                        </button>
                      ) : qty > 0 ? (
                        <div className="qty-stepper">
                          <button
                            type="button"
                            onClick={() => setQty(item.id, qty - 1)}
                            aria-label="Remove one"
                          >
                            −
                          </button>
                          <span>{qty} in cart</span>
                          <button
                            type="button"
                            onClick={() => setQty(item.id, qty + 1)}
                            aria-label="Add one"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          className="add-btn"
                          type="button"
                          onClick={() => setQty(item.id, 1)}
                        >
                          + Add to cart
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredItems.length === 0 && (
            <p className="empty-state">No dishes found. Try another search or category.</p>
          )}

          <p className="menu-note">{menuData.settings.menuNote}</p>
        </section>

        <section className="about-section shell" id="about">
          <div className="about-copy">
            <p className="eyebrow">Built for hostel life</p>
            <h2>
              Curfew rules?
              <br />
              <span>Zero problem.</span>
            </h2>
            <p>
              We know the struggle — it’s 1:30 AM, assignments are due, the mess food was
              terrible, and hostel gates are locked. Place your order in seconds, get your
              online bill on WhatsApp, and watch your order move from{" "}
              <strong>Confirmed → Preparing → Out for Delivery → Complete Delivery</strong>.
            </p>
            <a className="text-link" href="#menu">
              Grab your midnight snack <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className="about-card">
            <span className="about-card__icon" aria-hidden="true">🌙</span>
            <p className="eyebrow">How NightBite works</p>
            <h3>
              Scan. Order.
              <br />
              Track on WhatsApp.
            </h3>
            <p>
              Enter your hostel block &amp; phone number at checkout. We’ll send your
              digital bill and live tracking link straight to WhatsApp and call you when
              our rider reaches your drop point.
            </p>
            <div className="about-pills">
              <span>No leaving hostel</span>
              <span>Live 4-step tracker</span>
              <span>WhatsApp digital bill</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell footer-main">
          <a className="brand" href="#home" aria-label="NightBite back to top">
            <span className="brand-mark" aria-hidden="true">N</span>
            <span className="brand-text">
              <strong>
                NIGHT<span>BITE</span>
              </strong>
              <small>LATE NIGHT HOSTEL DELIVERY</small>
            </span>
          </a>

          <div className="footer-qr">
            <p>NightBite team? Print hostel poster &amp; kitchen QR codes.</p>
            <button
              className="qr-button"
              type="button"
              onClick={() => {
                setQrMode("hostel");
                setQrModalOpen(true);
              }}
            >
              <span aria-hidden="true">▦</span> Generate QR codes
            </button>
            <button
              className="qr-button"
              type="button"
              onClick={() => setView("kitchen")}
            >
              👨‍🍳 Kitchen Board
            </button>
          </div>
        </div>

        <div className="shell footer-bottom">
          <span>© {new Date().getFullYear()} NightBite — Fueling late-night students</span>
          <a href="#home">Back to top ↑</a>
        </div>
      </footer>

      {/* Sticky Bottom Cart Bar */}
      <div className={`cart-bar${cartStats.count > 0 && !drawerOpen ? " show" : ""}`}>
        <div className="cart-bar__info">
          <strong>{money(cartStats.total)}</strong>
          <span>
            {cartStats.count} {cartStats.count === 1 ? "item" : "items"} in cart
          </span>
        </div>
        <button
          className="cart-bar__btn"
          type="button"
          onClick={() => {
            setTrackedOrder(null);
            setDrawerOpen(true);
          }}
        >
          Checkout &amp; Deliver →
        </button>
      </div>

      {/* Slide-out Cart & Live Tracker Drawer */}
      <div
        className={`cart-backdrop${drawerOpen ? " show" : ""}`}
        onClick={() => setDrawerOpen(false)}
      ></div>

      <aside
        className={`cart-drawer${drawerOpen ? " show" : ""}`}
        aria-hidden={!drawerOpen}
      >
        <div className="cart-head">
          <div>
            <h2>
              {trackedOrder ? `Order ${trackedOrder.orderId}` : "Your late-night order"}
            </h2>
            <p>
              {trackedOrder
                ? trackedOrder.address || "Hostel Delivery"
                : "Hot food delivered to your hostel."}
            </p>
          </div>
          <button
            className="cart-close"
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close panel"
          >
            ×
          </button>
        </div>

        <div className="cart-body">
          {trackedOrder ? (
            <OrderTrackerView
              order={trackedOrder}
              money={money}
              cafePhone={cafePhone}
              onCopyLink={async () => {
                const url = buildTrackingUrl(trackedOrder.orderId);
                try {
                  await navigator.clipboard.writeText(url);
                  showToast("Live tracking link copied!");
                } catch {
                  window.prompt("Copy your live tracking link:", url);
                }
              }}
            />
          ) : cart.length === 0 ? (
            <div className="cart-empty">
              <strong>Your cart is empty</strong>
              <span>Add your late-night cravings from the menu to place an order.</span>
              {lastOrderId && (
                <div style={{ marginTop: "16px" }}>
                  <button
                    className="link-btn"
                    type="button"
                    onClick={() => lookupAndOpenOrder(lastOrderId)}
                  >
                    📍 Track last order ({lastOrderId})
                  </button>
                </div>
              )}
            </div>
          ) : (
            <ul className="cart-lines">
              {cart.map((line) => {
                const item = getItem(line.id);
                if (!item) return null;
                return (
                  <li key={line.id} className="cart-line">
                    <div className="cart-line__info">
                      <strong>{item.name}</strong>
                      <span>{money(item.price)} each</span>
                    </div>
                    <div className="qty-stepper">
                      <button
                        type="button"
                        onClick={() => setQty(item.id, line.qty - 1)}
                      >
                        −
                      </button>
                      <span>{line.qty}</span>
                      <button
                        type="button"
                        onClick={() => setQty(item.id, line.qty + 1)}
                      >
                        +
                      </button>
                    </div>
                    <strong className="cart-line__total">
                      {money(item.price * line.qty)}
                    </strong>
                    <button
                      className="cart-line__x"
                      type="button"
                      onClick={() => setQty(item.id, 0)}
                    >
                      ×
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="cart-foot">
          {trackedOrder ? (
            <button
              className="link-btn"
              type="button"
              style={{ width: "100%" }}
              onClick={() => {
                setTrackedOrder(null);
                setDrawerOpen(false);
              }}
            >
              ← Back to menu
            </button>
          ) : (
            cart.length > 0 && (
              <form onSubmit={handlePlaceOrder}>
                <div className="cart-form-grid">
                  <div className="cart-field">
                    <label htmlFor="orderName">Your Name *</label>
                    <input
                      id="orderName"
                      type="text"
                      maxLength="40"
                      placeholder="e.g. Rahul Sharma"
                      value={customer.name}
                      onChange={(e) =>
                        setCustomer({ ...customer, name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="cart-field">
                    <label htmlFor="orderPhone">WhatsApp Phone Number *</label>
                    <input
                      id="orderPhone"
                      type="tel"
                      inputMode="numeric"
                      maxLength="15"
                      placeholder="10-digit WhatsApp number"
                      value={customer.phone}
                      onChange={(e) =>
                        setCustomer({ ...customer, phone: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="cart-field">
                  <label htmlFor="orderAddress">
                    Hostel / Block / Room / Drop Gate *
                  </label>
                  <input
                    id="orderAddress"
                    type="text"
                    maxLength="100"
                    placeholder="e.g. Boys Hostel B, Room 204 (Drop at Gate 2)"
                    value={customer.address}
                    onChange={(e) =>
                      setCustomer({ ...customer, address: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="cart-field">
                  <label htmlFor="orderNote">
                    Instructions for Chef / Rider (optional)
                  </label>
                  <textarea
                    id="orderNote"
                    maxLength="120"
                    placeholder="Call when outside gate, don't ring bell, extra peri-peri…"
                    value={customer.note}
                    onChange={(e) =>
                      setCustomer({ ...customer, note: e.target.value })
                    }
                  />
                </div>

                {!db && (
                  <p className="cart-warn">
                    Demo mode: Add your Firebase keys in{" "}
                    <code>src/firebase-config.js</code> for live kitchen sync.
                  </p>
                )}

                <div className="cart-sum">
                  <span>Total Payable</span>
                  <strong>{money(cartStats.total)}</strong>
                </div>

                <button className="place-btn" type="submit" disabled={placing}>
                  {placing
                    ? "Confirming your order…"
                    : "Place Order & Get Live ID →"}
                </button>
              </form>
            )
          )}
        </div>
      </aside>

      {/* Track Order Modal */}
      {trackModalOpen && (
        <div className="modal-overlay" onClick={() => setTrackModalOpen(false)}>
          <div className="qr-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="qr-dialog__content">
              <button
                className="qr-close"
                type="button"
                onClick={() => setTrackModalOpen(false)}
              >
                ×
              </button>
              <p className="eyebrow">Live Order Tracker</p>
              <h2>Track your NightBite</h2>
              <p className="qr-description">
                Enter the Order ID from your screen or WhatsApp bill (e.g.{" "}
                <code>NB-0001</code>).
              </p>

              <form
                className="track-lookup-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setTrackError(false);
                  const ok = await lookupAndOpenOrder(trackInputId);
                  if (!ok) setTrackError(true);
                }}
              >
                <input
                  type="text"
                  placeholder="e.g. NB-0001"
                  maxLength="16"
                  value={trackInputId}
                  onChange={(e) => setTrackInputId(e.target.value)}
                  required
                />
                {trackError && (
                  <p className="track-err">
                    Order not found. Check your Order ID and try again.
                  </p>
                )}
                <button className="place-btn" type="submit">
                  Track live status →
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* QR Generator Modal */}
      {qrModalOpen && (
        <div className="modal-overlay" onClick={() => setQrModalOpen(false)}>
          <div className="qr-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="qr-dialog__content">
              <button
                className="qr-close"
                type="button"
                onClick={() => setQrModalOpen(false)}
              >
                ×
              </button>
              <p className="eyebrow">NightBite QR codes</p>
              <h2>Print &amp; share.</h2>
              <p className="qr-description">
                Hostel QR for notice boards &amp; WhatsApp groups. Kitchen QR for the
                chef &amp; rider phone.
              </p>

              <div className="qr-tabs" role="tablist">
                <button
                  type="button"
                  className={qrMode === "hostel" ? "is-active" : ""}
                  onClick={() => setQrMode("hostel")}
                >
                  Hostel Menu QR
                </button>
                <button
                  type="button"
                  className={qrMode === "kitchen" ? "is-active" : ""}
                  onClick={() => setQrMode("kitchen")}
                >
                  Kitchen / Dispatch QR
                </button>
              </div>

              {qrMode === "hostel" && (
                <div className="qr-table-field">
                  <label htmlFor="qrHostelInput">
                    Default hostel / block name (optional)
                  </label>
                  <input
                    id="qrHostelInput"
                    type="text"
                    maxLength="40"
                    placeholder="e.g. Boys Hostel B"
                    value={qrHostelName}
                    onChange={(e) => setQrHostelName(e.target.value)}
                  />
                </div>
              )}

              <div className="qr-frame">
                <img src={qrImageUrl} alt="NightBite QR code" />
              </div>

              <code className="qr-target">{qrTargetUrl}</code>

              <a
                className="qr-image-link"
                href={qrImageUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open QR image to save or print ↗
              </a>
            </div>
          </div>
        </div>
      )}

      <div className={`toast${toastMsg ? " show" : ""}`} role="status">
        {toastMsg}
      </div>
    </>
  );
}

/* ==========================================================
   4-STEP LIVE ORDER TRACKER + WHATSAPP BILL COMPONENT
   ========================================================== */

function OrderTrackerView({ order, money, cafePhone, onCopyLink }) {
  const normalized = normalizeStatus(order.status);
  const activeIndex = Math.max(
    0,
    STATUS_STEPS.findIndex((s) => s.key === normalized)
  );

  const billText = buildWhatsAppBill(order);
  const encodedBill = encodeURIComponent(billText);
  const confirmWaHref = cafePhone
    ? `https://wa.me/${cafePhone}?text=${encodedBill}`
    : `https://wa.me/?text=${encodedBill}`;
  const shareWaHref = `https://wa.me/?text=${encodedBill}`;

  return (
    <div className="confirm">
      <div className="order-id-box">
        <span>NightBite Order ID</span>
        <strong>{order.orderId}</strong>
      </div>

      <div style={{ marginTop: "16px" }}>
        {normalized === "cancelled" ? (
          <div className="tracker-cancelled">
            <strong>Order Cancelled</strong>
            <span>
              Please contact NightBite on WhatsApp if you need help with this order.
            </span>
          </div>
        ) : (
          <ol className="order-stepper">
            {STATUS_STEPS.map((step, index) => {
              const stateClass =
                index < activeIndex
                  ? "is-done"
                  : index === activeIndex
                  ? "is-current"
                  : "";
              return (
                <li key={step.key} className={`order-step ${stateClass}`}>
                  <span className="order-step__dot" aria-hidden="true">
                    {index <= activeIndex ? "✓" : index + 1}
                  </span>
                  <div className="order-step__text">
                    <strong>{step.label}</strong>
                    <span>{step.sub}</span>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <div className="wa-actions">
        <a
          className="wa-btn wa-btn--primary"
          href={confirmWaHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>💬</span> Confirm &amp; Track on WhatsApp
        </a>
        <a
          className="wa-btn"
          href={shareWaHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>🧾</span> Send Online Bill to WhatsApp
        </a>
        <button className="wa-btn" type="button" onClick={onCopyLink}>
          <span>🔗</span> Copy Live Tracking Link
        </button>
      </div>

      <div className="delivery-card">
        <div>
          <span>Student:</span>{" "}
          <strong>
            {order.customerName || "—"} ({order.phone || "—"})
          </strong>
        </div>
        <div>
          <span>Deliver to:</span>{" "}
          <strong>{order.address || order.table || "—"}</strong>
        </div>
        {order.note && (
          <div>
            <span>Note:</span> <strong>{order.note}</strong>
          </div>
        )}
      </div>

      <div className="receipt">
        <ul>
          {(order.items || []).map((item, idx) => (
            <li key={idx}>
              <span>
                {item.qty}× {item.name}
              </span>
              <b>{money(item.price * item.qty)}</b>
            </li>
          ))}
          <li className="receipt-total">
            <span>Total Bill</span>
            <b>{money(order.total)}</b>
          </li>
        </ul>
      </div>
    </div>
  );
}

/* ==========================================================
   KITCHEN & DISPATCH BOARD COMPONENT (?view=kitchen)
   ========================================================== */

function KitchenDispatchView({ db, currency, onBackToMenu }) {
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem(KITCHEN_AUTH_KEY) === "1"
  );
  const [passInput, setPassInput] = useState("");
  const [passError, setPassError] = useState(false);

  const [orders, setOrders] = useState({});
  const [activeTab, setActiveTab] = useState("confirmed");
  const [soundOn, setSoundOn] = useState(false);

  const audioCtxRef = useRef(null);
  const prevIdsRef = useRef(null);

  function playBeep() {
    if (!soundOn || !audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const now = ctx.currentTime;
      [0, 0.2].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = idx === 0 ? 880 : 1180;
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.25, now + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.2);
      });
    } catch {
      /* ignore */
    }
  }

  function enableSoundAlerts() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = audioCtxRef.current || new Ctx();
      if (audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume();
      }
      setSoundOn(true);
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    if (!unlocked || !db) return;
    const ordersRef = ref(db, `orders/${CAFE_ID}`);
    const unsub = onValue(ordersRef, (snap) => {
      const next = snap.val() || {};
      const confirmedIds = Object.values(next)
        .filter((o) => normalizeStatus(o.status) === "confirmed")
        .map((o) => o.orderId);

      if (prevIdsRef.current !== null) {
        const hasNew = confirmedIds.some((id) => !prevIdsRef.current.includes(id));
        if (hasNew) playBeep();
      }
      prevIdsRef.current = confirmedIds;
      setOrders(next);
    });
    return () => unsub();
  }, [unlocked, db, soundOn]);

  async function updateStatus(orderId, nextStatus) {
    if (!db) return;
    try {
      await update(ref(db, `orders/${CAFE_ID}/${orderId}`), { status: nextStatus });
    } catch (err) {
      console.warn("Status update failed:", err);
    }
  }

  if (!unlocked) {
    return (
      <div className="k-gate">
        <form
          className="k-gate-card"
          onSubmit={(e) => {
            e.preventDefault();
            if (passInput === KITCHEN_PASSCODE) {
              sessionStorage.setItem(KITCHEN_AUTH_KEY, "1");
              setUnlocked(true);
              setPassError(false);
            } else {
              setPassError(true);
              setPassInput("");
            }
          }}
        >
          <span className="brand-mark" style={{ margin: "0 auto 16px" }}>
            N
          </span>
          <h2>NightBite Kitchen &amp; Dispatch</h2>
          <p>Enter the kitchen passcode to manage live hostel orders.</p>
          <input
            type="password"
            placeholder="Passcode (chef2024)"
            value={passInput}
            onChange={(e) => setPassInput(e.target.value)}
            required
          />
          {passError && <p className="track-err">Wrong passcode. Try again.</p>}
          <button className="place-btn" type="submit" style={{ marginTop: "10px" }}>
            Open dispatch board
          </button>
          <button
            className="link-btn"
            type="button"
            style={{ marginTop: "10px", width: "100%" }}
            onClick={onBackToMenu}
          >
            ← Back to Student Menu
          </button>
        </form>
      </div>
    );
  }

  const allOrders = Object.values(orders);
  const countBy = (key) =>
    allOrders.filter((o) => normalizeStatus(o.status) === key).length;

  const shownOrders = allOrders
    .filter((o) => normalizeStatus(o.status) === activeTab)
    .sort((a, b) =>
      activeTab === "delivered" ? b.createdAt - a.createdAt : a.createdAt - b.createdAt
    );

  return (
    <div className="shell" style={{ paddingBottom: "60px" }}>
      <header className="k-topbar">
        <div className="brand">
          <span className="brand-mark">N</span>
          <span className="brand-text">
            <strong>
              NIGHTBITE <span>DISPATCH</span>
            </strong>
            <small>{db ? "LIVE FIREBASE SYNC" : "DEMO / OFFLINE"}</small>
          </span>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button className="qr-button" type="button" onClick={enableSoundAlerts}>
            {soundOn ? "🔔 Alerts ON" : "🔔 Enable Sound Alerts"}
          </button>
          <button className="qr-button" type="button" onClick={onBackToMenu}>
            Student Menu ↗
          </button>
          <button
            className="qr-button"
            type="button"
            onClick={() => {
              sessionStorage.removeItem(KITCHEN_AUTH_KEY);
              setUnlocked(false);
            }}
          >
            Lock
          </button>
        </div>
      </header>

      <div className="filter-list" style={{ margin: "20px 0" }}>
        {[
          { key: "confirmed", label: "Confirmed", count: countBy("confirmed") },
          { key: "preparing", label: "Preparing", count: countBy("preparing") },
          {
            key: "out_for_delivery",
            label: "Out for Delivery",
            count: countBy("out_for_delivery")
          },
          { key: "delivered", label: "Delivered", count: countBy("delivered") }
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`filter-btn${activeTab === tab.key ? " is-active" : ""}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      <div className="k-board">
        {shownOrders.length === 0 ? (
          <div className="empty-state" style={{ gridColumn: "1 / -1" }}>
            No orders in <strong>{activeTab.replaceAll("_", " ")}</strong> right now.
          </div>
        ) : (
          shownOrders.map((order) => {
            const norm = normalizeStatus(order.status);
            const waPhone = cleanPhone(order.phone || "");
            const waText = encodeURIComponent(buildWhatsAppBill(order, currency));
            const waHref = waPhone
              ? `https://wa.me/${waPhone}?text=${waText}`
              : `https://wa.me/?text=${waText}`;

            return (
              <article key={order.orderId} className="k-order-card">
                <div className="k-order-top">
                  <strong className="k-order-id">{order.orderId}</strong>
                  <span className="k-status-tag">{statusTitle(norm)}</span>
                </div>

                <div className="delivery-card" style={{ marginTop: "10px" }}>
                  <div>
                    <span>Student:</span>{" "}
                    <strong>{order.customerName || "Hostel Student"}</strong>
                  </div>
                  <div>
                    <span>Phone:</span> <strong>{order.phone || "—"}</strong>
                  </div>
                  <div>
                    <span>Drop Point:</span>{" "}
                    <strong>{order.address || order.table || "—"}</strong>
                  </div>
                  <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
                    {order.phone && (
                      <a className="wa-btn" style={{ flex: 1 }} href={`tel:${order.phone}`}>
                        📞 Call
                      </a>
                    )}
                    <a
                      className="wa-btn wa-btn--primary"
                      style={{ flex: 2 }}
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      💬 WhatsApp Bill &amp; Track
                    </a>
                  </div>
                </div>

                <ul className="k-items">
                  {(order.items || []).map((item, idx) => (
                    <li key={idx}>
                      <span>
                        <b>{item.qty}×</b> {item.name}
                      </span>
                      <span>
                        {order.currency || currency}
                        {item.price * item.qty}
                      </span>
                    </li>
                  ))}
                </ul>

                {order.note && <p className="k-note">📝 {order.note}</p>}

                <div className="k-total">
                  <span>Total Bill</span>
                  <strong>
                    {order.currency || currency}
                    {order.total}
                  </strong>
                </div>

                <div className="k-actions">
                  {norm === "confirmed" && (
                    <>
                      <button
                        className="place-btn"
                        type="button"
                        onClick={() => updateStatus(order.orderId, "preparing")}
                      >
                        🍳 Start Preparing
                      </button>
                      <button
                        className="link-btn"
                        type="button"
                        onClick={() => updateStatus(order.orderId, "cancelled")}
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  {norm === "preparing" && (
                    <button
                      className="place-btn"
                      type="button"
                      onClick={() => updateStatus(order.orderId, "out_for_delivery")}
                    >
                      🛵 Out for Delivery
                    </button>
                  )}
                  {norm === "out_for_delivery" && (
                    <button
                      className="place-btn"
                      type="button"
                      onClick={() => updateStatus(order.orderId, "delivered")}
                    >
                      ✅ Complete Delivery
                    </button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}