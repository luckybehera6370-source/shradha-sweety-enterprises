import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownWideNarrow, ArrowRight, Droplets, Search } from "lucide-react";
import { api, errorMessage } from "../api";
import { whatsapp } from "../components/Layout";
import { useCart } from "../context/CartContext";
import ProductVisual from "../components/ProductVisual";

export default function Products() {
  const cart = useCart();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("All");
  const [availability, setAvailability] = useState("all");
  const [search, setSearch] = useState("");
  const [minimumPrice, setMinimumPrice] = useState("");
  const [maximumPrice, setMaximumPrice] = useState("");
  const [sort, setSort] = useState("recent");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/products").then(({ data }) => setProducts(data)).catch(error => setError(errorMessage(error))).finally(() => setLoading(false));
  }, []);

  const visible = useMemo(() => products.filter(product => {
    const matchesCategory = category === "All" || product.category === category;
    const matchesAvailability = availability === "all" || (availability === "in-stock" ? product.stock > 0 : product.enquiryOnly);
    const matchesSearch = `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(search.toLowerCase());
    const price = product.offerPrice ?? product.price;
    const matchesPrice = price != null && (minimumPrice === "" || price >= Number(minimumPrice)) && (maximumPrice === "" || price <= Number(maximumPrice));
    return matchesCategory && matchesAvailability && matchesSearch && (minimumPrice === "" && maximumPrice === "" || matchesPrice);
  }).sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : sort === "price-low" ? (a.offerPrice ?? a.price ?? Infinity) - (b.offerPrice ?? b.price ?? Infinity) : new Date(b.createdAt) - new Date(a.createdAt)), [products, category, availability, search, minimumPrice, maximumPrice, sort]);

  return <div className="page-shell">
    <section className="page-hero"><div className="container"><span className="eyebrow">Aqua care for your home</span><h1>Water purifiers &<br /><span>care essentials.</span></h1><p>Browse our current listings. For verified specifications, pricing and availability, enquire with our team.</p></div></section>
    <section className="container section catalog">
      <div className="catalog-toolbar">
        <label className="search-box"><Search size={18} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search products" aria-label="Search products" /></label>
        <label className="filter-select">Category<select value={category} onChange={event => setCategory(event.target.value)}><option>All</option>{["Water purifier", "Filter", "Accessory", "Other"].map(item => <option key={item}>{item}</option>)}</select></label>
        <label className="filter-select">Availability<select value={availability} onChange={event => setAvailability(event.target.value)}><option value="all">All listings</option><option value="in-stock">In stock</option><option value="enquiry">Enquiry only</option></select></label>
        <label className="filter-select">₹ min<input aria-label="Minimum price" type="number" min="0" value={minimumPrice} onChange={event => setMinimumPrice(event.target.value)} placeholder="Any" /></label>
        <label className="filter-select">₹ max<input aria-label="Maximum price" type="number" min="0" value={maximumPrice} onChange={event => setMaximumPrice(event.target.value)} placeholder="Any" /></label>
        <label className="filter-select"><ArrowDownWideNarrow size={15} /> Sort<select value={sort} onChange={event => setSort(event.target.value)}><option value="recent">Recently added</option><option value="name">Name A–Z</option><option value="price-low">Price low–high</option></select></label>
      </div>
      {error && <div className="alert error">{error}</div>}
      {loading ? <div className="catalog-loading" role="status">Loading products…</div> : visible.length ? <div className="product-grid catalog-grid">{visible.map(product => <article className="product-card" key={product._id}>
        <ProductVisual product={product} />
        <div className="product-info"><small>{product.category}</small><h3>{product.name}</h3>{product.demonstration && <span className="demo-tag">Demonstration listing</span>}<p>{product.description || "Specifications and product details available on enquiry."}</p>
          {product.stock > 0 && <span className="stock-label">In stock (availability to be confirmed)</span>}
          <div className="product-bottom">{!product.enquiryOnly && product.price != null ? <b>₹{Number(product.offerPrice ?? product.price).toLocaleString("en-IN")}</b> : <b className="price-enquiry">Price on enquiry</b>}<Link to={`/products/${product._id}`} className="text-link">Details <ArrowRight size={15} /></Link></div>
          {product.enquiryOnly || product.price == null
            ? <a className="button button-small button-full" href={`${whatsapp.split("?")[0]}?text=${encodeURIComponent(`Hello, I would like to enquire about ${product.name}.`)}`} target="_blank" rel="noreferrer">Contact for details</a>
            : <button className="button button-small button-full" disabled={!product.stock} onClick={() => cart.add(product)}>{product.stock ? "Add to cart" : "Out of stock"}</button>}
        </div>
      </article>)}</div> : <div className="empty-state"><Droplets size={28} /><h2>{products.length ? "No matching products" : "Product catalogue is being updated"}</h2><p>{products.length ? "Try changing your search or filters." : "No products have been published yet. Message us for current options and availability."}</p><a className="button" href={whatsapp} target="_blank" rel="noreferrer">Enquire on WhatsApp</a></div>}
    </section>
  </div>;
}
