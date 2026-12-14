import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Droplets } from "lucide-react";
import { api, errorMessage } from "../api";
import { whatsapp } from "../components/Layout";
import { useCart } from "../context/CartContext";
import ProductVisual from "../components/ProductVisual";

export default function ProductDetail() {
  const { id } = useParams();
  const cart = useCart();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api.get(`/products/${id}`).then(({ data }) => setProduct(data)).catch(error => setError(errorMessage(error))); }, [id]);
  if (error) return <section className="container section empty-state"><h1>Product not found</h1><p>{error}</p><Link className="button" to="/products">Back to products</Link></section>;
  if (!product) return <div className="loading-screen">Loading product...</div>;
  return <section className="container section detail-page"><Link className="text-link" to="/products"><ArrowLeft size={16} /> All products</Link><div className="detail-grid"><ProductVisual product={product} detail /><div><span className="eyebrow">{product.category}</span><h1>{product.name}</h1>{product.demonstration && <span className="demo-tag">Demonstration listing</span>}<p>{product.description || "Contact us to confirm specifications and availability."}</p><h3>Product information</h3>{product.specifications?.length ? <ul>{product.specifications.map((item, i) => <li key={i}>{item}</li>)}</ul> : <p>Verified specifications have not been added yet.</p>}<div className="detail-price">{!product.enquiryOnly && product.price != null ? `₹${Number(product.offerPrice ?? product.price).toLocaleString("en-IN")}` : "Price on enquiry"}</div><p className="muted-copy">Product pricing, specifications, stock and terms are confirmed by our team before any order is accepted.</p>{!product.enquiryOnly && product.price != null ? <button className="button" disabled={!product.stock} onClick={() => cart.add(product)}>{product.stock ? "Add to cart" : "Out of stock"}</button> : <a className="button" href={`${whatsapp.split("?")[0]}?text=${encodeURIComponent(`Hello, I would like to enquire about ${product.name}.`)}`} target="_blank" rel="noreferrer">Ask about this product</a>}</div></div></section>;
}
