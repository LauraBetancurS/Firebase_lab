export interface Product {
  id: string;         // id del producto (colección products)
  name: string;
  price: number;
  quantity?: number;  // <-- NUEVO: cantidad en el carrito
  cartDocId?: string; // id del doc en users/{uid}/cart (igual a product.id)
}

export interface InitialState {
  products: Product[];
  cart: Product[];
}
