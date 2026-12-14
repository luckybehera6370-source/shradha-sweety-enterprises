import { Link } from "react-router-dom";
import { ArrowRight, Droplets, Fan, MapPin, ShieldCheck } from "lucide-react";

export default function About() {
  return <div className="page-shell"><section className="page-hero"><div className="container"><span className="eyebrow">A local business in Rairakhol</span><h1>Care for your home,<br /><span>close to home.</span></h1><p>Meet M/S Shradha and Sweety Enterprises, focused on water purifier sales and service.</p></div></section>
    <section className="container section about-layout"><div><span className="eyebrow">Who we are</span><h2>Local service, with a focus on water care.</h2><p>M/S Shradha and Sweety Enterprises is based in Rairakhol, Sambalpur, Odisha. Our primary business is Aquaguard water purifier sales and service. We also receive enquiries for air conditioner sales and service.</p><p>We aim to make it straightforward to ask a question, request a service visit, and understand what happens next. A submitted request is reviewed by our team and is not an appointment confirmation.</p><div className="commitment-list"><span><MapPin /> Rairakhol, Sambalpur, Odisha</span><span><Droplets /> Water purifier sales and service</span><span><Fan /> AC installation and service enquiries</span><span><ShieldCheck /> Clear, direct customer support</span></div></div>
      <aside className="founder-card"><div className="founder-avatar">SB</div><span className="eyebrow">Founder & CEO</span><h2>Mr. Suraj Kumar Behera</h2><b>M/S Shradha and Sweety Enterprises</b><p>Connect with our founder and team about products or service requests.</p><Link className="button" to="/contact">Contact our team <ArrowRight size={16} /></Link></aside></section>
    <section className="container gallery-placeholder"><span className="eyebrow">Our business</span><h2>Local business photographs</h2><p>Company signboard and Aquaguard Sales & Service banner photographs will be placed here once the original image files are supplied. We have not substituted unrelated stock imagery.</p></section>
    <section className="container section"><div className="cta-strip cta-inline"><div><h2>How can we help?</h2><p>Tell us what you need and we’ll contact you about next steps.</p></div><Link className="button button-white" to="/book">Request a service</Link></div></section>
  </div>;
}

