import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Menu, X, ShoppingBag, Phone, Droplets } from "lucide-react";
import { useCart } from "../context/CartContext";

const phone = "8249893007";
const whatsapp = `https://wa.me/91${phone}?text=${encodeURIComponent("Hello, I would like to enquire about Aquaguard water purifier sales and service at Rairakhol.")}`;

export function Layout() {
  const [open, setOpen] = useState(false);
  const { items } = useCart();
  const links = [
    ["Home", "/"], ["Water Purifiers", "/products"], ["Water Purifier Services", "/book?appliance=water"],
    ["AC Services", "/book?appliance=ac"], ["About Us", "/about"], ["Contact", "/contact"]
  ];

  return <>
    <div className="topbar"><div className="container topbar-inner"><span>Serving Rairakhol, Sambalpur, Odisha</span><a href={`tel:${phone}`}><Phone size={14} /> Call us: {phone}</a></div></div>
    <header className="site-header">
      <div className="container nav-wrap">
        <Link className="brand" to="/" onClick={() => setOpen(false)} aria-label="M/S Shradha and Sweety Enterprises home">
          <span className="brand-mark"><Droplets size={24} /></span>
          <span><b>M/S Shradha and<br />Sweety Enterprises</b><small>PURE WATER · LOCAL CARE</small></span>
        </Link>
        <button className="icon-button menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>{open ? <X /> : <Menu />}</button>
        <nav className={open ? "main-nav open" : "main-nav"} aria-label="Main navigation">
          {links.map(([label, href]) => <NavLink key={href} to={href} onClick={() => setOpen(false)}>{label}</NavLink>)}
          <Link className="cart-link" to="/cart" onClick={() => setOpen(false)}><ShoppingBag size={18} /> Cart <span className="cart-count">{items.reduce((sum, item) => sum + item.quantity, 0)}</span></Link>
          <Link className="button button-small" to="/book" onClick={() => setOpen(false)}>Book a service</Link>
        </nav>
      </div>
    </header>
    <main><Outlet /></main>
    <footer className="footer">
      <div className="container footer-grid">
        <div><Link to="/" className="footer-brand">M/S Shradha and Sweety Enterprises</Link><p>Water purifier sales and service, with AC service enquiries in Rairakhol.</p></div>
        <div><h4>Explore</h4><Link to="/products">Water purifiers</Link><Link to="/book">Book service</Link><Link to="/about">About us</Link></div>
        <div><h4>Get in touch</h4><span>Rairakhol, Sambalpur, Odisha, India</span><a href={`tel:${phone}`}>{phone}</a><a href={whatsapp} target="_blank" rel="noreferrer">Chat on WhatsApp</a></div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} M/S Shradha and Sweety Enterprises</span><Link to="/admin">Administrator</Link></div>
    </footer>
  </>;
}

export { phone, whatsapp };

