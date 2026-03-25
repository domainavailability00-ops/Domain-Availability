// src/Context/ShopContext.jsx
import { createContext, useEffect, useState, useRef } from "react";
import { db, auth } from "../firebase";
import {
  collection, doc, setDoc, deleteDoc,
  onSnapshot, query, orderBy,
} from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";
import notify from "../Components/Notify";
import { useNavigate } from "react-router-dom";

export const ShopContext = createContext();

const ShopContextProvider = ({ children }) => {
  const currency     = "৳";
  const delivery_fee = 80;
  const navigate     = useNavigate();

  const [products,  setProducts]  = useState([]);
  const [cartItems, setCartItems] = useState({});
  const [user,      setUser]      = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const cartUnsubRef   = useRef(null);
  const userUnsubRef   = useRef(null); // ✅ watches user doc for ban
  const wipeCheckedRef = useRef(new Set());

  // ── Products ─────────────────────────────────────────────────────────
  useEffect(() => {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  // ── Auth ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      // Clean up previous listeners
      if (cartUnsubRef.current) { cartUnsubRef.current(); cartUnsubRef.current = null; }
      if (userUnsubRef.current) { userUnsubRef.current(); userUnsubRef.current = null; }

      setUser(firebaseUser ?? null);

      if (firebaseUser) {
        subscribeUserDoc(firebaseUser.uid); // ✅ watch for ban
        subscribeCart(firebaseUser.uid);    // authReady set inside
      } else {
        setCartItems({});
        setAuthReady(true);
      }
    });

    return () => {
      unsub();
      if (cartUnsubRef.current) cartUnsubRef.current();
      if (userUnsubRef.current) userUnsubRef.current();
    };
  }, []);

  // ── Watch user Firestore doc — auto logout if banned ─────────────────
  const subscribeUserDoc = (uid) => {
    const unsub = onSnapshot(
      doc(db, "users", uid),
      async (snap) => {
        if (!snap.exists()) return;
        if (snap.data().banned === true) {
          // Stop all listeners first
          if (cartUnsubRef.current) { cartUnsubRef.current(); cartUnsubRef.current = null; }
          if (userUnsubRef.current) { userUnsubRef.current(); userUnsubRef.current = null; }
          // Force logout
          await signOut(auth);
          setUser(null);
          setCartItems({});
          setAuthReady(true);
          // Redirect to login with ban flag
          navigate("/login", { state: { banned: true } });
        }
      },
      (err) => console.error("User doc listener error:", err)
    );
    userUnsubRef.current = unsub;
  };

  // ── Cart ──────────────────────────────────────────────────────────────
  const subscribeCart = (uid) => {
    const unsub = onSnapshot(
      doc(db, "carts", uid),
      async (snap) => {
        if (!snap.exists()) {
          setCartItems({});
          setAuthReady(true);
          return;
        }

        const raw = snap.data().items || {};

        if (!wipeCheckedRef.current.has(uid)) {
          wipeCheckedRef.current.add(uid);
          const isCorrupt = Object.values(raw).some((sizes) =>
            typeof sizes === "object" && sizes !== null &&
            Object.keys(sizes).some((k) => !isNaN(k) && k !== "default")
          );
          if (isCorrupt) {
            await deleteDoc(doc(db, "carts", uid));
            setCartItems({});
            setAuthReady(true);
            notify.info("Your cart was reset. Please add items again.");
            return;
          }
        }

        setCartItems(raw);
        setAuthReady(true);
      },
      (err) => { console.error("Cart listener error:", err); setAuthReady(true); }
    );
    cartUnsubRef.current = unsub;
  };

  const saveCart = async (uid, items) => {
    try { await setDoc(doc(db, "carts", uid), { items }, { merge: true }); }
    catch (e) { console.error("Cart save error:", e); }
  };

  const clearCart = async () => {
    setCartItems({});
    if (user) {
      try { await deleteDoc(doc(db, "carts", user.uid)); }
      catch (e) { console.error("Cart clear error:", e); }
    }
  };

  // ── addToCart ─────────────────────────────────────────────────────────
  // colorOrSize: selected color name (e.g. "Black") or "default" if no colors
  const addToCart = async (itemId, quantity = 1, colorOrSize = "default") => {
    if (!user) { notify.error("Please login first"); navigate("/login"); return; }
    const qty = Number.isInteger(quantity) && quantity > 0 ? quantity : 1;
    const slot = colorOrSize || "default";

    const updated = structuredClone(cartItems);
    if (!updated[itemId]) updated[itemId] = {};
    updated[itemId][slot] = (updated[itemId][slot] || 0) + qty;

    setCartItems(updated);
    await saveCart(user.uid, updated);

    const product = products.find((p) => p.id === itemId);
    notify.cart({ name: product?.name || "Item", image: product?.image?.[0], qty });
  };

  const updateQuantity = async (itemId, size, quantity) => {
    const updated = structuredClone(cartItems);
    if (quantity <= 0) {
      delete updated[itemId]?.[size];
      if (updated[itemId] && Object.keys(updated[itemId]).length === 0)
        delete updated[itemId];
    } else {
      if (!updated[itemId]) updated[itemId] = {};
      updated[itemId][size] = quantity;
    }
    setCartItems(updated);
    if (user) await saveCart(user.uid, updated);
  };

  const getCartCount = () => {
    let count = 0;
    for (const id in cartItems)
      for (const s in cartItems[id])
        count += cartItems[id][s];
    return count;
  };

  const getCartAmount = () => {
    let total = 0;
    for (const id in cartItems) {
      const product = products.find((p) => p.id === id);
      if (product)
        for (const s in cartItems[id])
          total += product.price * cartItems[id][s];
    }
    return total;
  };

  const value = {
    products, currency, delivery_fee,
    cartItems, setCartItems,
    addToCart, updateQuantity, clearCart,
    getCartCount, getCartAmount,
    user, authReady, loading: !authReady, navigate,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
};

export default ShopContextProvider;