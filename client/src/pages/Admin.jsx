import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3, Box, ClipboardList, LogOut, MessageSquare, Package, Plus, ShieldCheck, Star, X } from "lucide-react";
import { api, errorMessage } from "../api";

const sections = [
  ["Overview", "overview", BarChart3], ["Products", "products", Package],
  ["Bookings", "bookings", ClipboardList], ["Orders", "orders", Box],
  ["Reviews", "reviews", Star], ["Enquiries", "enquiries", MessageSquare]
];
const emptyProduct = { name: "", category: "Water purifier", description: "", imageUrl: "", specifications: "", price: "", offerPrice: "", stock: 0, enquiryOnly: true, demonstration: true };

export default function Admin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [section, setSection] = useState("overview");
  const [data, setData] = useState([]);
  const [stats, setStats] = useState({});
  const [product, setProduct] = useState(emptyProduct);
  const [editingId, setEditingId] = useState("");
  const [showProductForm, setShowProductForm] = useState(false);
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);

  const announceError = error => { setFailure(errorMessage(error)); setMessage(""); };
  const load = async current => {
    try {
      if (current === "overview") { const { data: result } = await api.get("/admin/dashboard"); setStats(result); return; }
      const { data: result } = await api.get(`/admin/${current}`);
      setData(result);
    } catch (error) { announceError(error); }
  };

  useEffect(() => {
    api.get("/auth/me").then(({ data: admin }) => { setAuthenticated(true); setEmail(admin.email); }).catch(() => {});
  }, []);
  useEffect(() => { if (authenticated) load(section); }, [authenticated, section]);

  const login = async event => {
    event.preventDefault(); setBusy(true); setFailure("");
    try { const { data: admin } = await api.post("/auth/login", { email, password }); setEmail(admin.email); setAuthenticated(true); setPassword(""); }
    catch (error) { announceError(error); }
    finally { setBusy(false); }
  };

  const logout = async () => {
    try { await api.post("/auth/logout"); setAuthenticated(false); setData([]); }
    catch (error) { announceError(error); }
  };

  const saveProduct = async event => {
    event.preventDefault(); setBusy(true); setFailure(""); setMessage("");
    const payload = { ...product, specifications: product.specifications.split("\n").map(value => value.trim()).filter(Boolean), price: product.price || null, offerPrice: product.offerPrice || null };
    try {
      if (editingId) await api.put(`/admin/products/${editingId}`, payload);
      else await api.post("/admin/products", payload);
      setMessage(editingId ? "Product updated." : "Product added.");
      setProduct(emptyProduct); setEditingId(""); setShowProductForm(false); await load("products");
    } catch (error) { announceError(error); }
    finally { setBusy(false); }
  };

  const editProduct = item => {
    setProduct({ ...item, specifications: (item.specifications || []).join("\n"), price: item.price ?? "", offerPrice: item.offerPrice ?? "" });
    setEditingId(item._id); setShowProductForm(true);
  };

  const archiveProduct = async id => {
    if (!window.confirm("Archive this product? It will no longer appear in the public catalogue.")) return;
    try { await api.delete(`/admin/products/${id}`); setMessage("Product archived."); await load("products"); }
    catch (error) { announceError(error); }
  };

  const updateStatus = async (path, id, status) => {
    const endpoint = path === "reviews" ? "moderate" : "status";
    try { await api.patch(`/admin/${path}/${id}/${endpoint}`, { status }); setMessage("Status updated."); await load(section); }
    catch (error) { announceError(error); }
  };

  if (!authenticated) return <main className="admin-login-page"><Link className="admin-back" to="/">← Back to website</Link><form className="form-card admin-login" onSubmit={login}><div className="admin-lock"><ShieldCheck /></div><span className="eyebrow">Private administrator access</span><h1>Welcome back.</h1><p>Sign in with the administrator account configured by your site operator.</p><label>Email<input type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="username" /></label><label>Password<input type="password" value={password} onChange={event => setPassword(event.target.value)} required autoComplete="current-password" /></label>{failure && <div className="alert error">{failure}</div>}<button className="button button-full" disabled={busy}>{busy ? "Signing in..." : "Sign in securely"}</button><small>There is no default password or public administrator registration.</small></form></main>;

  return <div className="admin-shell"><aside className="admin-sidebar"><Link className="admin-brand" to="/">M/S Shradha and<br />Sweety Enterprises<small>ADMINISTRATION</small></Link><nav>{sections.map(([label, id, Icon]) => <button key={id} className={section === id ? "active" : ""} onClick={() => { setSection(id); setFailure(""); setMessage(""); }}><Icon size={18} />{label}</button>)}</nav><button className="admin-logout" onClick={logout}><LogOut size={17} /> Sign out</button></aside>
    <main className="admin-main"><header className="admin-topbar"><div><span className="eyebrow">Business management</span><h1>{section[0].toUpperCase() + section.slice(1)}</h1></div><span className="admin-user">{email}</span></header>
      {failure && <div className="alert error" role="alert">{failure}</div>}{message && <div className="alert success" role="status">{message}</div>}
      {section === "overview" && <div className="admin-content"><div className="stats-grid">{[["All orders", stats.orders], ["Pending bookings", stats.pendingBookings], ["Products in stock", stats.productsInStock], ["Reviews to check", stats.pendingReviews], ["New enquiries", stats.newEnquiries]].map(([label, value]) => <article className="stat-card" key={label}><span>{label}</span><b>{value ?? "—"}</b></article>)}</div><div className="admin-info"><h2>Administrator workspace</h2><p>Use the sections to manage catalogue listings, service requests, order enquiries and feedback moderation. Public booking requests remain unconfirmed until your team contacts the customer.</p><button className="button" onClick={() => setSection("bookings")}>Review bookings</button></div></div>}
      {section === "products" && <div className="admin-content"><div className="admin-section-head"><p>Manage public catalogue entries. Add only verified product details and approved prices.</p><button className="button" onClick={() => { setProduct(emptyProduct); setEditingId(""); setShowProductForm(!showProductForm); }}><Plus size={16} /> Add product</button></div>
        {showProductForm && <form className="admin-product-form" onSubmit={saveProduct}><div className="admin-form-title"><h2>{editingId ? "Edit product" : "New product"}</h2><button type="button" className="icon-button" onClick={() => setShowProductForm(false)} aria-label="Close product editor"><X /></button></div>
          <label>Name *<input required maxLength="120" value={product.name} onChange={event => setProduct({ ...product, name: event.target.value })} /></label>
          <div className="form-row"><label>Category<select value={product.category} onChange={event => setProduct({ ...product, category: event.target.value })}>{["Water purifier", "Filter", "Accessory", "Other"].map(value => <option key={value}>{value}</option>)}</select></label><label>Stock<input type="number" min="0" value={product.stock} onChange={event => setProduct({ ...product, stock: event.target.value })} /></label></div>
          <label>Description<textarea rows="3" value={product.description} onChange={event => setProduct({ ...product, description: event.target.value })} /></label>
          <label>Image URL (optional)<input type="url" value={product.imageUrl} onChange={event => setProduct({ ...product, imageUrl: event.target.value })} /></label>
          <label>Verified specifications (one per line)<textarea rows="3" value={product.specifications} onChange={event => setProduct({ ...product, specifications: event.target.value })} /></label>
          <div className="form-row"><label>Price (INR)<input type="number" min="0" value={product.price} onChange={event => setProduct({ ...product, price: event.target.value })} /></label><label>Offer price (INR)<input type="number" min="0" value={product.offerPrice} onChange={event => setProduct({ ...product, offerPrice: event.target.value })} /></label></div>
          <label className="checkbox-label"><input type="checkbox" checked={product.enquiryOnly} onChange={event => setProduct({ ...product, enquiryOnly: event.target.checked })} /><span>Enquiry only (do not accept cart orders)</span></label>
          <label className="checkbox-label"><input type="checkbox" checked={product.demonstration} onChange={event => setProduct({ ...product, demonstration: event.target.checked })} /><span>Mark as demonstration data</span></label>
          <button className="button" disabled={busy}>{busy ? "Saving..." : editingId ? "Save changes" : "Add product"}</button></form>}
        {data.length ? <div className="admin-table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Listing</th><th>Actions</th></tr></thead><tbody>{data.map(item => <tr key={item._id}><td><b>{item.name}</b>{item.demonstration && <small>Demonstration</small>}</td><td>{item.category}</td><td>{item.enquiryOnly || item.price == null ? "On enquiry" : `₹${item.offerPrice ?? item.price}`}</td><td>{item.stock}</td><td>{item.active ? "Published" : "Archived"}</td><td><button className="table-action" onClick={() => editProduct(item)}>Edit</button><button className="table-action danger-text" onClick={() => archiveProduct(item._id)}>Archive</button></td></tr>)}</tbody></table></div> : !showProductForm && <div className="admin-empty">No products have been added.</div>}</div>}
      {["bookings", "orders", "reviews", "enquiries"].includes(section) && <DataSection section={section} data={data} updateStatus={updateStatus} />}
    </main></div>;
}

function DataSection({ section, data, updateStatus }) {
  if (!data.length) return <div className="admin-content"><div className="admin-empty">No {section} have been submitted.</div></div>;
  if (section === "bookings") return <div className="admin-content admin-table-wrap"><table><thead><tr><th>Customer / ref</th><th>Service</th><th>Contact</th><th>Location / requested date</th><th>Status</th></tr></thead><tbody>{data.map(item => <tr key={item._id}><td><b>{item.customerName}</b><small>{item.reference}</small></td><td>{item.appliance}<small>{item.serviceType}</small><small>{item.problem}</small></td><td><a href={`tel:${item.mobile}`}>{item.mobile}</a></td><td>{item.locality}<small>{item.preferredDate ? new Date(item.preferredDate).toLocaleDateString("en-IN") : "No date selected"}</small></td><td><select value={item.status} onChange={event => updateStatus("bookings", item._id, event.target.value)}>{["Pending", "Confirmed", "Assigned", "In Progress", "Completed", "Cancelled"].map(status => <option key={status}>{status}</option>)}</select></td></tr>)}</tbody></table></div>;
  if (section === "orders") return <div className="admin-content admin-table-wrap"><table><thead><tr><th>Customer / ref</th><th>Items</th><th>Total</th><th>Contact / address</th><th>Status</th></tr></thead><tbody>{data.map(item => <tr key={item._id}><td><b>{item.customerName}</b><small>{item.reference}</small></td><td>{item.items.map(line => `${line.name} × ${line.quantity}`).join(", ")}</td><td>₹{item.total.toLocaleString("en-IN")}</td><td><a href={`tel:${item.mobile}`}>{item.mobile}</a><small>{item.address}</small></td><td><select value={item.status} onChange={event => updateStatus("orders", item._id, event.target.value)}>{["Request received", "Confirmed", "Completed", "Cancelled"].map(status => <option key={status}>{status}</option>)}</select></td></tr>)}</tbody></table></div>;
  if (section === "reviews") return <div className="admin-content admin-cards">{data.map(item => <article className="admin-record" key={item._id}><div className="admin-record-head"><b>{item.customerName}</b><span className={`status-pill status-${item.status.toLowerCase()}`}>{item.status}</span></div><small>{item.category} · {item.rating}/5 stars · {new Date(item.createdAt).toLocaleDateString("en-IN")}</small><p>{item.text}</p>{item.status === "Pending" && <div className="record-actions"><button className="button button-small" onClick={() => updateStatus("reviews", item._id, "Approved")}>Approve</button><button className="button button-small button-muted" onClick={() => updateStatus("reviews", item._id, "Rejected")}>Reject</button></div>}</article>)}</div>;
  return <div className="admin-content admin-cards">{data.map(item => <article className="admin-record" key={item._id}><div className="admin-record-head"><b>{item.name}</b><span>{new Date(item.createdAt).toLocaleDateString("en-IN")}</span></div><small><a href={`tel:${item.mobile}`}>{item.mobile}</a> · {item.subject}</small><p>{item.message}</p></article>)}</div>;
}
