import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Droplets, Fan, MapPin, Phone, ShieldCheck, Sparkles, Star, Wrench, Zap } from "lucide-react";
import { useForm } from "react-hook-form";
import { api, errorMessage } from "../api";
import { phone, whatsapp } from "../components/Layout";

const services = [
  { icon: Droplets, title: "Purifier sales", text: "Explore water purifiers and ask us about suitable options.", link: "/products" },
  { icon: Wrench, title: "Repair & servicing", text: "Tell us what your purifier needs and request a service visit.", link: "/book?appliance=water" },
  { icon: Zap, title: "Installation", text: "Request a new water purifier installation.", link: "/book?appliance=water" },
  { icon: ShieldCheck, title: "AMC enquiry", text: "Ask our team about maintenance plan options.", link: "/book?appliance=water" },
  { icon: Fan, title: "AC installation", text: "Send an enquiry for AC installation or uninstallation.", link: "/book?appliance=ac" },
  { icon: Sparkles, title: "AC service & repair", text: "Request help with AC maintenance or a cooling issue.", link: "/book?appliance=ac" }
];

function ReviewForm() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const submit = async values => {
    try {
      const result = await api.post("/reviews", values);
      setMessage(result.data.message); setFailed(false); reset();
    } catch (error) { setMessage(errorMessage(error)); setFailed(true); }
  };
  return <form className="review-form" onSubmit={handleSubmit(submit)}>
    <h3>Share genuine feedback</h3>
    <div className="form-row">
      <label>Your name<input {...register("customerName", { required: "Please enter your name." })} />{errors.customerName && <small className="field-error">{errors.customerName.message}</small>}</label>
      <label>Service or product<select {...register("category", { required: true })}><option value="">Select a category</option><option>Water purifier service</option><option>Water purifier product</option><option>AC service</option></select></label>
    </div>
    <div className="form-row">
      <label>Rating<select {...register("rating", { required: true })}><option value="">Choose a rating</option>{[5, 4, 3, 2, 1].map(value => <option key={value} value={value}>{value} stars</option>)}</select></label>
      <label>Your review<textarea rows="2" {...register("text", { required: true, minLength: 10, maxLength: 1500 })} /></label>
    </div>
    <button className="button" disabled={isSubmitting}>{isSubmitting ? "Sending..." : "Submit feedback"}</button>
    {message && <p className={failed ? "form-message error" : "form-message"} role="status">{message}</p>}
    <small>Reviews are checked by our team before appearing publicly.</small>
  </form>;
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [reviewsLoaded, setReviewsLoaded] = useState(false);
  useEffect(() => {
    api.get("/products").then(({ data }) => setProducts(data.slice(0, 3))).catch(() => setProducts([])).finally(() => setProductsLoading(false));
    api.get("/reviews").then(({ data }) => setReviews(data)).catch(() => setReviews([])).finally(() => setReviewsLoaded(true));
  }, []);

  return <>
    <section className="hero">
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> Your local water care partner</span>
          <h1>Pure water.<br /><span>Reliable service.</span><br />Peace of mind.</h1>
          <p>Explore water purifiers, request expert service, and keep your family’s drinking water system running smoothly with M/S Shradha and Sweety Enterprises, Rairakhol.</p>
          <div className="hero-actions"><Link className="button" to="/products">Explore water purifiers <ArrowRight size={18} /></Link><Link className="button button-outline" to="/book">Book a service</Link></div>
          <a className="hero-whatsapp" href={whatsapp} target="_blank" rel="noreferrer">Have a question? Chat on WhatsApp <ArrowRight size={15} /></a>
          <div className="hero-note"><Check size={16} /> Booking requests are confirmed directly by our team.</div>
        </div>
        <div className="hero-art" aria-label="Illustration of a home water purifier">
          <div className="hero-glow" /><div className="water-drop water-drop-one" /><div className="water-drop water-drop-two" />
          <div className="purifier-illustration"><div className="purifier-top"><span /><span /></div><div className="purifier-label"><Droplets size={28} /><b>PURE<br />WATER</b></div><div className="purifier-screen" /><div className="purifier-tap" /><div className="purifier-base" /></div>
          <div className="floating-card"><span className="floating-icon"><MapPin size={18} /></span><span><b>Local service</b><small>Rairakhol & nearby</small></span></div>
          <div className="hero-caption"><b>Water purifier sales & service</b><span>Ask us about products and support</span></div>
        </div>
      </div>
      <div className="container hero-bottom"><span><ShieldCheck size={18} /> Local customer support</span><span><Droplets size={18} /> Purifier-first expertise</span><span><Phone size={18} /> <a href={`tel:${phone}`}>{phone}</a></span></div>
    </section>

    <section className="section container">
      <div className="section-heading"><div><span className="eyebrow">How can we help?</span><h2>Service for the things<br className="desktop-break" /> that keep home running.</h2></div><Link className="text-link" to="/book">View all services <ArrowRight size={16} /></Link></div>
      <div className="service-grid">{services.map(({ icon: Icon, title, text, link }, index) => <Link className={`service-card service-card-${index + 1}`} to={link} key={title}><span className="service-icon"><Icon size={22} /></span><h3>{title}</h3><p>{text}</p><span className="service-link">Request service <ArrowRight size={15} /></span></Link>)}</div>
    </section>

    <section className="product-band">
      <div className="container">
        <div className="section-heading"><div><span className="eyebrow">Aqua care for your home</span><h2>Explore water purifiers</h2><p>Product details and availability are confirmed by our team.</p></div><Link className="button button-outline" to="/products">Browse products <ArrowRight size={17} /></Link></div>
        {productsLoading ? <div className="empty-product" role="status"><div><b>Loading product listings…</b></div></div> : products.length ? <div className="product-grid">{products.map(product => <ProductPreview key={product._id} product={product} />)}</div> : <div className="empty-product"><div className="empty-product-icon"><Droplets /></div><div><b>Products are being updated</b><p>Contact us for product options and current availability.</p></div><a className="button button-small" href={whatsapp} target="_blank" rel="noreferrer">Ask on WhatsApp</a></div>}
      </div>
    </section>

    <section className="section container">
      <div className="why-layout"><div><span className="eyebrow">A nearby team, a personal approach</span><h2>Here to help keep<br />home in good shape.</h2><p className="muted-copy">We focus on clear conversations and straightforward service requests. Our team will confirm details like appointment availability, pricing and product options directly with you.</p><Link className="button" to="/about">Get to know us <ArrowRight size={17} /></Link></div>
        <div className="commitments"><div><span><MapPin /></span><b>Local support</b><p>Based in Rairakhol, Sambalpur, Odisha.</p></div><div><span><Wrench /></span><b>Purifier service requests</b><p>Request installation, repair, servicing or an AMC enquiry.</p></div><div><span><Check /></span><b>Clear next steps</b><p>A request is not confirmed until we contact you.</p></div><div><span><Fan /></span><b>AC service enquiries</b><p>Get in touch for AC installation and maintenance requests.</p></div></div>
      </div>
    </section>

    <section className="steps-section"><div className="container"><span className="eyebrow">Simple from the start</span><h2>How a service request works</h2><div className="steps">{["Choose the service you need", "Send us your request", "Our team contacts you to confirm", "Get the service completed"].map((label, index) => <div className="step" key={label}><span>0{index + 1}</span><b>{label}</b></div>)}</div></div></section>

    <section className="section container reviews-section"><div className="section-heading"><div><span className="eyebrow">Your experience matters</span><h2>Customer feedback</h2><p>Only customer submissions approved by our team appear here.</p></div></div>
      {reviews.length ? <div className="review-grid">{reviews.map(review => <article className="review-card" key={review._id}><div className="stars" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: review.rating }, (_, i) => <Star key={i} size={15} fill="currentColor" />)}</div><p>“{review.text}”</p><b>{review.customerName}</b><small>{review.category} · {new Date(review.createdAt).toLocaleDateString("en-IN")}</small></article>)}</div> : <div className="no-reviews"><Star size={19} /><p>{reviewsLoaded ? "No published feedback yet. We welcome genuine feedback from our customers." : "Loading approved feedback…"}</p></div>}
      <ReviewForm />
    </section>

    <section className="cta-strip"><div className="container cta-inner"><div><span className="eyebrow">Need a hand?</span><h2>Let’s find the right next step.</h2><p>Call or send us a service request. We’ll confirm availability with you.</p></div><div className="cta-actions"><a className="button button-white" href={`tel:${phone}`}><Phone size={17} /> Call now</a><Link className="button button-outline-light" to="/book">Book a service</Link></div></div></section>
  </>;
}

function ProductPreview({ product }) {
  return <article className="product-card"><div className="product-image product-placeholder"><Droplets size={42} /><span>Product image can be added by admin</span></div><div className="product-info"><small>{product.category}</small><h3>{product.name}</h3>{product.demonstration && <span className="demo-tag">Demonstration listing</span>}<p>{product.description || "Ask our team for product specifications and availability."}</p><Link to={`/products/${product._id}`} className="text-link">View details <ArrowRight size={15} /></Link></div></article>;
}
