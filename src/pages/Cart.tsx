import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { useEffect } from "react";
import {
  getDocs,
  collection,
  deleteDoc,
  doc,
  updateDoc,
  increment,
  getDoc,
} from "firebase/firestore";
import { db } from "../services/firebaseConfig";
import type { Product } from "../types/productsType";
import {
  clearCart,
  setCart,
  removeFromCart,
} from "../redux/slices/productsSlice";

export const Cart = () => {
  const cartSlice = useSelector((state: RootState) => state.productsSlice.cart);
  const userID = useSelector((state: RootState) => state.auth.userID);
  const dispatch = useDispatch();

  // Cargar/recargar carrito desde Firestore
  const refreshCart = async () => {
    if (!userID) return;
    dispatch(clearCart());

    const snap = await getDocs(collection(db, "users", userID, "cart"));
    snap.forEach((d) => {
      const data = d.data() as Product;
      const item: Product = {
        id: data.id,
        name: data.name,
        price: data.price,
        quantity: data.quantity ?? 1,
        cartDocId: d.id, // = product.id (clave del doc en el carrito)
      };
      dispatch(setCart(item));
    });
  };

  useEffect(() => {
    refreshCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userID]);

  // Disminuir en 1; si llega a 0, eliminar doc
  const handleDecrease = async (product: Product) => {
    if (!userID || !product.cartDocId) return;
    const ref = doc(db, "users", userID, "cart", product.cartDocId);

    await updateDoc(ref, { quantity: increment(-1) });

    const after = await getDoc(ref);
    const q = (after.data()?.quantity as number) ?? 0;

    if (q <= 0) {
      await deleteDoc(ref);
      dispatch(removeFromCart(product.cartDocId));
    } else {
      await refreshCart();
    }
  };

  // Eliminar completamente el ítem (sin importar la cantidad)
  const handleRemoveAll = async (product: Product) => {
    if (!userID || !product.cartDocId) return;
    await deleteDoc(doc(db, "users", userID, "cart", product.cartDocId));
    dispatch(removeFromCart(product.cartDocId));
  };

  // (Opcional) Total del carrito
  const cartTotal = cartSlice.reduce(
    (acc, p) => acc + (p.price || 0) * (p.quantity ?? 1),
    0
  );

  return (
    <>
      <h1>Tu carrito de compras</h1>

      {cartSlice.length === 0 && <p>Tu carrito está vacío.</p>}

      {cartSlice.map((product) => (
        <div key={product.cartDocId ?? product.id} style={{ marginBottom: 12 }}>
          <h3>{product.name}</h3>
          <p>Precio: ${product.price}</p>
          <p>Cantidad: x{product.quantity ?? 1}</p>
          <p>
            Subtotal: ${((product.quantity ?? 1) * (product.price || 0)).toFixed(0)}
          </p>

          <button onClick={() => handleDecrease(product)}>−1</button>
          <button onClick={() => handleRemoveAll(product)} style={{ marginLeft: 8 }}>
            Eliminar todo
          </button>
        </div>
      ))}

      {cartSlice.length > 0 && (
        <h2>Total: ${cartTotal.toFixed(0)}</h2>
      )}
    </>
  );
};
