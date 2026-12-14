import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SearchCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { api, errorMessage } from "../api";

export default function Track() {
  const [params] = useSearchParams();
  const [record, setRecord] = useState(null);
  const [error, setError] = useState("");
  const [kind, setKind] = useState(params.get("type") === "order" ? "order" : "booking");
  const { register, handleSubmit, setValue, formState: { isSubmitting } } = useForm({ defaultValues: { reference: params.get("ref") || "" } });
  const submit = async ({ reference }) => {
    setError(""); setRecord(null);
    try { const { data } = await api.get(`/${kind === "booking" ? "bookings" : "orders"}/track/${encodeURIComponent(reference.trim())}`); setRecord(data); }
    catch (requestError) { setError(errorMessage(requestError)); }
  };
  return <section className="container section track-page"><span className="eyebrow">Stay up to date</span><h1>Check a request status</h1><p>Enter the booking or order reference shared after you submitted the request.</p>
    <form className="track-form" onSubmit={handleSubmit(submit)}><label>Request type<select value={kind} onChange={event => { setKind(event.target.value); setRecord(null); setValue("reference", ""); }}><option value="booking">Service booking</option><option value="order">Product order</option></select></label><label>Reference number<input {...register("reference", { required: true })} placeholder="e.g. SRV-1234ABCD" /></label><button className="button" disabled={isSubmitting}><SearchCheck size={17} /> {isSubmitting ? "Checking..." : "Check status"}</button></form>
    {error && <div className="alert error">{error}</div>}
    {record && <article className="tracking-card"><small>{kind === "booking" ? record.appliance : "Product order"}</small><h2>{record.reference}</h2><span className="status-pill">{record.status}</span><p>Received {new Date(record.createdAt).toLocaleDateString("en-IN")}</p>{kind === "booking" && <p>{record.serviceType}</p>}</article>}
  </section>;
}
