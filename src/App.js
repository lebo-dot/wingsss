import React, { useState, useEffect } from "react";
import './App.css';


export default function WingsCafeInventory() {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem("products");
    return saved ? JSON.parse(saved) : [];
  });

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [qty, setQty] = useState("");
  const [image, setImage] = useState("");

  const [activePage, setActivePage] = useState("dashboard");
  const [cart, setCart] = useState([]);
  const [restockQty, setRestockQty] = useState({}); // store restock input per product

  useEffect(() => {
    localStorage.setItem("products", JSON.stringify(products));
  }, [products]);

  function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result);
    reader.readAsDataURL(file);
  }

  function addProduct() {
    if (!name || !category || !price || !qty) return alert("Fill all fields");
    setProducts([
      ...products,
      {
        id: Date.now(),
        name,
        category,
        price: parseFloat(price),
        qty: parseInt(qty),
        initialQty: parseInt(qty),
        image: image || "https://via.placeholder.com/150"
      }
    ]);
    setName(""); setCategory(""); setPrice(""); setQty(""); setImage("");
  }

  function deleteProduct(id) {
    setProducts(products.filter(p => p.id !== id));
  }

  // Cart functions
  function addToCart(product) {
    if (product.qty <= 0) return; // prevent adding if no stock
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      if (existing.qty < product.qty) {
        setCart(cart.map(item =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        ));
      } else {
        alert("Not enough stock available");
      }
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  }

  function removeFromCart(id) {
    setCart(cart.filter(item => item.id !== id));
  }

  function finalizeSale() {
    const updatedProducts = products.map(p => {
      const cartItem = cart.find(c => c.id === p.id);
      if (cartItem) {
        return { ...p, qty: p.qty - cartItem.qty };
      }
      return p;
    });
    setProducts(updatedProducts);
    setCart([]);
    alert("Sale completed!");
  }

  function restockProduct(id) {
    const amount = parseInt(restockQty[id]) || 0;
    if (amount <= 0) return alert("Enter a valid restock amount");
    setProducts(products.map(p =>
      p.id === id ? { ...p, qty: p.qty + amount, initialQty: p.initialQty + amount } : p
    ));
    setRestockQty({ ...restockQty, [id]: "" }); // reset input
  }

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  return (
    <div style={{ fontFamily: "Arial" }}>
      {/* Navigation */}
      <nav>
        <button onClick={() => setActivePage("dashboard")}>Dashboard</button>
        <button onClick={() => setActivePage("stock")}>Products</button>
        <button onClick={() => setActivePage("sales")}>Sales</button>
        <button onClick={() => setActivePage("reports")}>Reports</button>
      </nav>

      <div className="container">
        {/* Dashboard */}
        {activePage === "dashboard" && (
          <div>
            <h1 className="header">Dashboard</h1>
            <div className="kpi-container">
              <div className="kpi-card">
                <h2>{products.length}</h2>
                <p>Total Products</p>
              </div>
              <div className="kpi-card">
                <h2>{products.reduce((sum, p) => sum + p.qty, 0)}</h2>
                <p>Total Stock</p>
              </div>
              <div className="kpi-card">
                <h2>M{products.reduce((sum, p) => sum + ((p.initialQty - p.qty) * p.price), 0)}</h2>
                <p>Total Revenue</p>
              </div>
            </div>

            <div className="dashboard-grid">
              {products.map(p => (
                <div key={p.id} className="card" style={{ border: p.qty <= 5 ? "2px solid #f59e0b" : "" }}>
                  <img src={p.image} alt={p.name} />
                  <div className="card-body">
                    <h3>{p.name}</h3>
                    <p>{p.category}</p>
                    <p className="price">M{p.price}</p>
                    <p>Stock: {p.qty}</p>
                    {p.qty < 5 && <p style={{ color: "red", fontWeight: "bold" }}>⚠ Stock is Low</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Products */}
        {activePage === "stock" && (
          <div>
            <h1 className="header">Products</h1>
            <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
            <input placeholder="Category" value={category} onChange={e => setCategory(e.target.value)} />
            <input placeholder="Price" value={price} onChange={e => setPrice(e.target.value)} />
            <input placeholder="Quantity" value={qty} onChange={e => setQty(e.target.value)} />
            <input type="file" accept="image/*" onChange={handleImageUpload} />
            <button onClick={addProduct}>Add Product</button>

            <h2 className="header">Available Products</h2>
            <ul>
              {products.map(p => (
                <li key={p.id}>
                  {p.name} ({p.category}) - M{p.price} | Qty: {p.qty}
                  {p.qty < 5 && <span style={{ color: "red", marginLeft: "10px" }}>⚠ Low Stock</span>}
                  <br />
                  <input
                    type="number"
                    placeholder="Restock amount"
                    value={restockQty[p.id] || ""}
                    onChange={e => setRestockQty({ ...restockQty, [p.id]: e.target.value })}
                    style={{ width: "120px", marginTop: "5px" }}
                  />
                  <button onClick={() => restockProduct(p.id)}>Restock</button>
                  <button onClick={() => deleteProduct(p.id)}>Delete</button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Sales Page */}
        {activePage === "sales" && (
          <div>
            <h1 className="header">Sales</h1>
            <div className="kpi-container">
              <div className="kpi-card">
                <h2>{products.length}</h2>
                <p>Total Products</p>
              </div>
              <div className="kpi-card">
                <h2>{products.reduce((sum, p) => sum + p.qty, 0)}</h2>
                <p>Total Stock</p>
              </div>
              <div className="kpi-card">
                <h2>M{products.reduce((sum, p) => sum + ((p.initialQty - p.qty) * p.price), 0)}</h2>
                <p>Total Revenue</p>
              </div>
            </div>
            <div className="dashboard-grid">
              {products.map(p => (
                <div key={p.id} className="card">
                  <img src={p.image} alt={p.name} />
                  <div className="card-body">
                    <h3>{p.name}</h3>
                    <p>M{p.price}</p>
                    <p>Stock: {p.qty}</p>
                    {p.qty < 5 && <p style={{ color: "red", fontWeight: "bold" }}>⚠ Stock is Low</p>}
                    <button disabled={p.qty <= 0} onClick={() => addToCart(p)}>
                      {p.qty > 0 ? "Add to Cart" : "Out of Stock"}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Shopping Cart */}
            <div className="cart">
              <h2 className="header">Item Selection</h2>
              {cart.length === 0 ? <p>No items in cart.</p> :
                <ul>
                  {cart.map(item => (
                    <li key={item.id}>
                      {item.name} x {item.qty} = M{item.price * item.qty}
                      <button onClick={() => removeFromCart(item.id)}>Remove</button>
                    </li>
                  ))}
                </ul>
              }
              <h3>Total goods selected: M{cartTotal}</h3>
              {cart.length > 0 && <button onClick={finalizeSale}>Complete Sale</button>}
            </div>
            <h1 className="performance">Business Performance</h1>
            <p>The most bought item: Muffins</p>
            <p>The least bought item: Fanta</p>
          </div>
        )}

        {/* Reports */}
        {activePage === "reports" && (
          <div>
            <h1 className="header">Reports</h1>
            {products.length === 0 ? <p>No products to report yet.</p> :
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Available</th>
                    <th>Quantity Sold</th>
                    <th>Revenue (M)</th>
                    
                    
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => {
                    const soldQty = p.initialQty - p.qty;
                    const revenue = soldQty * p.price;
                    const available = p.qty;

                    return (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td>{p.category}</td>
                        <td>{available}</td>
                        <td>{soldQty}</td>
                        <td>M{revenue}</td>
                        
                        
                      </tr>
                    )
                    
                  })}
                </tbody>
              </table>
            }
          </div>
        )}
        <h>Total revenue = (M) 6,028</h>
        <div className="kpi-card">
        <h1>Total Stock</h1>
                <h2>{products.reduce((sum, p) => sum + p.qty, 0)}</h2>
                
              </div>
        <div className="footer">
          <p>2025. All rights reserved</p>
        </div>
      </div>
    </div>
  );
}