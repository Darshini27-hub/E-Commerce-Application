import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { getCart, addToCart, updateCartItem, removeCartItem } from "../services/cartService";

const CartContext = createContext();

const emptyCart = { items: [], subtotal: 0, itemCount: 0, hasProblems: false, totals: null };

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState(emptyCart);

  const loadCart = async () => {
    try {
      const data = await getCart();
      setCart(data.cart);
    } catch (error) {
      setCart(emptyCart);
    }
  };

  useEffect(() => {
    if (user && user.role === "customer") {
      loadCart();
    } else {
      setCart(emptyCart);
    }
  }, [user]);

  const addItem = async (productId, quantity) => {
    const response = await addToCart(productId, quantity);
    setCart(response.data.cart);
    return response.message;
  };

  const updateItem = async (productId, quantity) => {
    const data = await updateCartItem(productId, quantity);
    setCart(data.cart);
  };

  const removeItem = async (productId) => {
    const data = await removeCartItem(productId);
    setCart(data.cart);
  };

  return (
    <CartContext.Provider value={{ cart, loadCart, addItem, updateItem, removeItem }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
