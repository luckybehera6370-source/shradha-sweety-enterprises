import { useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Phone } from "lucide-react";
import { useForm } from "react-hook-form";
import { api, errorMessage } from "../api";
import { phone, whatsapp } from "../components/Layout";

export default function Contact() {
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();
  const submit = async values => {
    try { const { data } = await api.post("/enquiries", values); setMessage(data.message); setFailed(false); reset(); }
    catch (error) { setMessage(errorMessage(error)); setFailed(true); }
  };
  return <div className="page-shell"><section className="page-hero"><div className="container"><span className="eyebrow">We’d be glad to hear from you</span><h1>Let’s talk about<br /><span>what you need.</span></h1><p>Call, WhatsApp or leave a message for our team in Rairakhol.</p></div></section>
    <section className="container section contact-layout"><div className="contact-cards">
      <article className="contact-card"><span><Phone /></span><h3>Call us</h3><p>Speak with the business directly.</p><a className="text-link" href={`tel:${phone}`}>{phone}</a></article>
      <article className="contact-card"><span><MapPin /></span><h3>Our location</h3><p>Rairakhol, Sambalpur,<br />Odisha, India</p><small>Exact street address and map location can be added when verified.</small></article>
      <article className="contact-card"><span>WA</span><h3>WhatsApp</h3><p>Send us a product or service enquiry.</p><a className="text-link" href={whatsapp} target="_blank" rel="noreferrer">Start a conversation</a></article>
    </div><form className="form-card" onSubmit={handleSubmit(submit)}><h2>Send an enquiry</h2><p>We’ll use the contact details you provide to respond to this enquiry.</p>
      <label>Your name *<input {...register("name", { required: true })} /></label>
      <label>Mobile number *<input type="tel" {...register("mobile", { required: true, pattern: /^[0-9+()\s-]{8,20}$/ })} /></label>
      <label>Subject<select {...register("subject")}><option>General enquiry</option><option>Water purifier products</option><option>Water purifier service</option><option>AC service</option><option>Order question</option></select></label>
      <label>Message *<textarea rows="5" {...register("message", { required: true, minLength: 5 })} /></label>
      {message && <div className={failed ? "alert error" : "alert success"} role="status">{message}</div>}
      <button className="button" disabled={isSubmitting}>{isSubmitting ? "Sending..." : "Send enquiry"}</button>
      <small>Business hours and service-area details will be added once confirmed.</small>
    </form></section>
    <div className="container section contact-footnote"><p>Need to book a visit instead? <Link to="/book">Make a service request</Link>.</p><p>Location information is shown at area level only; no unverified address or map pin is displayed.</p></div></div>;
}

