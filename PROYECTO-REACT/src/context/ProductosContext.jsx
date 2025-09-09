import { createContext, useContext, useEffect, useState } from "react";

const ProductosContext = createContext();

export const ProductosProvider = ({ children }) => {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [carrito, setCarrito] = useState([]);

  const obtenerProductos = async () => {
    try {
      const res = await fetch("https://proyecto-back-end-la88.onrender.com/api/products");
      const data = await res.json();
      setProductos(data);
    } catch (error) {
      console.error("❌ Error al obtener productos", error);
    } finally {
      setLoading(false);
    }
  };

  const agregarProducto = async (nuevoProducto) => {
    try {
      const res = await fetch("https://proyecto-back-end-la88.onrender.com/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoProducto),
      });
      const data = await res.json();
      setProductos((prev) => [...prev, data]);
      return { exito: true, data };
    } catch (error) {
      console.error("❌ Error al agregar producto", error);
      return { exito: false };
    }
  };

  const agregarAlCarrito = (producto) => {
    setCarrito((prev) => {
      const existe = prev.find((item) => item.id === producto.id);
      if (existe) {
        return prev.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [...prev, { ...producto, cantidad: 1 }];
    });
  };

  
  const vaciarCarrito = () => setCarrito([]);

  
  const guardarCarrito = async () => {
    try {
      const res = await fetch("https://proyecto-back-end-la88.onrender.com/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productos: carrito.map((item) => ({
            productId: item.id,     // 
            cantidad: item.cantidad,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error al guardar carrito");

      console.log("✅ Carrito guardado:", data);
      return { exito: true, data };
    } catch (error) {
      console.error("❌ Error al guardar carrito:", error);
      return { exito: false, error };
    }
  };

  useEffect(() => {
    obtenerProductos();
  }, []);

  return (
    <ProductosContext.Provider
      value={{
        productos,
        loading,
        agregarProducto,
        carrito,
        agregarAlCarrito,
        vaciarCarrito,
        guardarCarrito,
      }}
    >
      {children}
    </ProductosContext.Provider>
  );
};

export const useProductos = () => useContext(ProductosContext);

