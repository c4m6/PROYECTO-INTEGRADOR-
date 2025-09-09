import { useEffect } from "react";
import { useCarrito } from "../context/CarritoContext";

const ModalCarrito = ({ mostrarModal, toggleModal }) => {
  const {
    carrito,
    incrementarCantidad,
    decrementarCantidad,
    eliminarProducto,
    vaciarCarrito,
  } = useCarrito();

  const handleOverlayClick = (e) => {
    if (e.target.classList.contains("modal-overlay")) toggleModal();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        toggleModal();
      }
    };

    if (mostrarModal) {
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mostrarModal, toggleModal]);

  const handleVaciarCarrito = () => {
    const confirmar = window.confirm("¿Estás seguro de que querés vaciar el carrito?");
    if (confirmar) {
      vaciarCarrito();
    }
  };

  const handleFinalizarCompra = async () => {
  try {
    const payload = {
      productos: carrito.map(item => ({
        productId: item._id || item.id,  
        cantidad: item.cantidad
      }))
    };

    const res = await fetch("https://proyecto-back-end-la88.onrender.com/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error("Error al enviar el carrito");

    const data = await res.json();
    console.log("✅ Respuesta del backend:", data);

    alert("Compra realizada con éxito ✅");
    vaciarCarrito();
    toggleModal();
  } catch (error) {
    console.error("❌ Error al finalizar compra:", error);
    alert("Hubo un problema al procesar la compra ❌");
  }
};


  return mostrarModal ? (
    <div
      className="modal-overlay"
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal__cerrar" onClick={toggleModal}>
          X
        </button>

        {carrito.length > 0 ? (
          <>
            <ul className="modal__lista">
              {carrito.map((producto) => (
                <li key={producto.id} className="modal__item">
                  <img src={producto.foto} alt={producto.nombre} />
                  <div>
                    <p><strong>{producto.nombre}</strong></p>
                    <p>Precio: ${producto.precio}</p>
                    <p>
                      Cantidad:{" "}
                      <button onClick={() => decrementarCantidad(producto.id)}>-</button>
                      <input type="number" value={producto.cantidad} readOnly />
                      <button onClick={() => incrementarCantidad(producto.id)}>+</button>
                    </p>
                    <p>Subtotal: ${producto.precio * producto.cantidad}</p>
                    <button onClick={() => eliminarProducto(producto.id)}>Eliminar</button>
                  </div>
                </li>
              ))}
            </ul>

            <p className="modal__total">
              <strong>Total:</strong> $
              {carrito.reduce(
                (total, producto) => total + producto.precio * producto.cantidad,
                0
              )}
            </p>

            <div className="modal__acciones">
              <button className="modal__vaciar" onClick={handleVaciarCarrito}>
                Vaciar carrito
              </button>
              <button className="modal__finalizar" onClick={handleFinalizarCompra}>
                Finalizar compra
              </button>
            </div>
          </>
        ) : (
          <p className="modal__vacio">El carrito está vacío.</p>
        )}
      </div>
    </div>
  ) : null;
};

export default ModalCarrito;






