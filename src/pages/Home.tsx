import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../services/firebaseConfig";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setProducts } from "../redux/slices/productsSlice";
import type { Product } from "../types/productsType";
import type { RootState } from "../redux/store";
import {
  getDocs,
  collection,
  setDoc,
  doc,
  increment,
} from "firebase/firestore";

export const Home = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const productsSlice = useSelector(
    (state: RootState) => state.productsSlice.products
  );
  const userID = useSelector((state: RootState) => state.auth.userID);

  const handleCloseSession = () => {
    signOut(auth)
      .then(() => {
        console.log("User signed out successfully.");
        navigate("/");
      })
      .catch((error) => {
        console.error("Error signing out:", error);
      });
  };

  useEffect(() => {
    const getProducts = async () => {
      // Obtener de la base de datos los productos
      const querySnapshot = await getDocs(collection(db, "products"));

      // Un arreglo inicial para los productos
      const products: Product[] = [];

      // Mapear lo de la base de datos para transformarlo a un objeto conocido
      querySnapshot.forEach((docSnap) => {
        const product: Product = {
          id: docSnap.id,
          name: docSnap.data().name,
          price: docSnap.data().price,
        };
        // Guardamos en el arreglo inicial los productos mapeados
        products.push(product);
      });

      // Guardamos el arreglo inicial en el redux
      dispatch(setProducts(products));
    };

    getProducts();
  }, [dispatch]);

  // Agregar al carrito: un solo documento por producto (quantity se incrementa)
  const handleAddProduct = async (product: Product) => {
    if (!userID) return;

    // users/{userID}/cart/{product.id}
    const cartRef = doc(db, "users", userID, "cart", product.id);

    await setDoc(
      cartRef,
      {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: increment(1), // suma 1 cada vez que se agrega
      },
      { merge: true }
    );

    // Nota: no actualizamos Redux aquí para evitar duplicados visuales;
    // el Cart.tsx refresca desde Firestore y muestra quantity.
  };

  return (
    <>
      <button onClick={handleCloseSession}>Cerrar sesión</button>
      <button onClick={() => navigate("/cart")}>Ir al carrito</button>

      <h1>Bienvenido</h1>

      {productsSlice.map((product) => (
        <div key={product.id}>
          <h3>{product.name}</h3>
          <h3>{product.price}</h3>
          <button onClick={() => handleAddProduct(product)}>
            Agregar al carrito
          </button>
        </div>
      ))}
    </>
  );
};
