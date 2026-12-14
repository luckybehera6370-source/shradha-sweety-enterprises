import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { CheckCircle2, Phone } from "lucide-react";
import { useForm } from "react-hook-form";
import { api, errorMessage } from "../api";
import { phone, whatsapp } from "../components/Layout";

const waterServices = ["New installation", "Repair", "Routine servicing", "Filter replacement", "Water purifier maintenance", "AMC enquiry", "Product demonstration", "General enquiry"];
const acServices = ["Installation", "Uninstallation", "Repair", "General servicing", "Filter cleaning", "Cooling problem diagnosis", "Preventive maintenance", "General enquiry"];

export default function Booking() {
  const [params] = useSearchParams();
  const [appliance, setAppliance] = useState(params.get("appliance") === "ac" ? "Air conditioner" : "Water purifier");
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { appliance } });
  const submit = async values => {
    try {
      const { data } = await api.post("/bookings", { ...values, appliance, consent: values.consent === true });
      setResult(data); setFailure("");
    } catch (error) { setFailure(errorMessage(error)); }
  };
  if (result) return <section className="container section confirmation"><CheckCircle2 size={52} /><span className="eyebrow">Request received</span><h1>Thank you, {result.customerName}.</h1><p>Your booking request reference is <b>{result.reference}</b>.</p><p>This is a request only. Your appointment is <b>not confirmed</b> until our team contacts you.</p><div className="confirmation-actions"><Link className="button" to={`/track?ref=${result.reference}`}>Check request status</Link><a className="button button-outline" href={whatsapp} target="_blank" rel="noreferrer">Continue on WhatsApp</a></div></section>;
  return <div className="page-shell"><section className="page-hero"><div className="container"><span className="eyebrow">We’re here to help</span><h1>Request a <span>service visit.</span></h1><p>Share a few details and our team will contact you to discuss availability and next steps.</p></div></section>
    <section className="container booking-layout section"><form className="form-card booking-form" onSubmit={handleSubmit(submit)} noValidate>
      <h2>Service request details</h2><p className="muted-copy">Fields marked with * are required. Please do not include sensitive information.</p>
      <div className="form-row"><label>Appliance *<select value={appliance} onChange={event => setAppliance(event.target.value)}><option>Water purifier</option><option>Air conditioner</option></select></label><label>Service type *<select {...register("serviceType", { required: true })}><option value="">Choose a service</option>{(appliance === "Water purifier" ? waterServices : acServices).map(service => <option key={service}>{service}</option>)}</select>{errors.serviceType && <small className="field-error">Choose a service type.</small>}</label></div>
      <div className="form-row"><label>Your name *<input autoComplete="name" {...register("customerName", { required: "Please enter your name." })} />{errors.customerName && <small className="field-error">{errors.customerName.message}</small>}</label><label>Mobile number *<input type="tel" autoComplete="tel" {...register("mobile", { required: true, pattern: /^[0-9+()\s-]{8,20}$/ })} />{errors.mobile && <small className="field-error">Enter a valid phone number.</small>}</label></div>
      <div className="form-row"><label>WhatsApp number (if different)<input type="tel" {...register("whatsapp")} /></label><label>Locality / service area *<input {...register("locality", { required: true })} placeholder="e.g. Rairakhol" />{errors.locality && <small className="field-error">Please enter your locality.</small>}</label></div>
      <label>Full address *<textarea rows="3" autoComplete="street-address" {...register("address", { required: true })} />{errors.address && <small className="field-error">Please enter your address.</small>}</label>
      <div className="form-row"><label>Brand<input {...register("brand")} placeholder="If known" /></label><label>Model<input {...register("model")} placeholder="If known" /></label></div>
      <label>What can we help with?<textarea rows="3" {...register("problem", { maxLength: 2000 })} placeholder="Describe the issue or service you need (optional)" /></label>
      <div className="form-row"><label>Preferred date<input type="date" min={new Date().toISOString().slice(0, 10)} {...register("preferredDate")} /></label><label>Preferred time<select {...register("preferredTime")}><option value="">No preference</option><option>Morning</option><option>Afternoon</option><option>Evening</option></select></label></div>
      <label className="checkbox-label"><input type="checkbox" {...register("consent", { required: true })} /><span>I agree to be contacted about this service request. *</span></label>{errors.consent && <small className="field-error">Consent is required to submit your request.</small>}
      {failure && <div className="alert error" role="alert">{failure}</div>}
      <button className="button button-full" disabled={isSubmitting}>{isSubmitting ? "Sending request..." : "Send service request"}</button>
    </form><aside className="booking-aside"><div className="aside-card"><span className="service-icon"><Phone /></span><h3>Prefer to speak with us?</h3><p>Call M/S Shradha and Sweety Enterprises directly.</p><a className="button button-full" href={`tel:${phone}`}>Call {phone}</a></div><div className="aside-note"><b>What happens next?</b><p>We’ll contact you to confirm service availability and any applicable charges. Submitting this form does not confirm an appointment.</p><a href={whatsapp} target="_blank" rel="noreferrer">WhatsApp us for help</a></div></aside></section>
  </div>;
}
