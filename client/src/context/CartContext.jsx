import { createContext, useContext, useReducer, useEffect } from "react";
const Ctx = createContext(null);

function reducer(state, { type, item, id, delta, qty, payload }) {
  switch(type) {
    case "ADD": {
      const ex = state.find(i => i.id === item.id);
      if (ex) return state.map(i => i.id === item.id ? {...i, qty: i.qty+1} : i);
      return [...state, {...item, qty: 1}];
    }
    case "REMOVE":   return state.filter(i => i.id !== id);
    case "DELTA": {
      const upd = state.map(i => i.id === id ? {...i, qty: Math.max(0, i.qty+delta)} : i);
      return upd.filter(i => i.qty > 0);
    }
    case "SET":    return state.map(i => i.id === id ? {...i, qty: Math.max(1, qty)} : i);
    case "CLEAR":  return [];
    case "INIT":   return payload;
    default: return state;
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(reducer, []);

  useEffect(() => {
    try { const s = localStorage.getItem("bwl_cart"); if (s) dispatch({ type:"INIT", payload: JSON.parse(s) }); } catch {}
  }, []);

  useEffect(() => { localStorage.setItem("bwl_cart", JSON.stringify(cart)); }, [cart]);

  const totalItems = cart.reduce((s,i) => s+i.qty, 0);
  const subtotal   = cart.reduce((s,i) => s+i.price*i.qty, 0);
  const tax        = Math.round(subtotal*0.05);
  const delivery   = subtotal > 0 ? 49 : 0;
  const total      = subtotal + tax + delivery;

  return (
    <Ctx.Provider value={{
      cart,
      addToCart:    item  => dispatch({ type:"ADD", item }),
      removeFromCart: id  => dispatch({ type:"REMOVE", id }),
      updateQty:  (id,d)  => dispatch({ type:"DELTA", id, delta:d }),
      setQty:    (id,qty) => dispatch({ type:"SET", id, qty }),
      clearCart:      ()  => dispatch({ type:"CLEAR" }),
      totalItems, subtotal, tax, delivery, total
    }}>
      {children}
    </Ctx.Provider>
  );
}

export const useCart = () => useContext(Ctx);
