import { useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useCart } from "../context/CartContext";
import { api, errorMessage } from "../api";

export default function Cart() {
  const { items, setQuantity, remove, clear } = useCart();
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const total = items.reduce((sum, item) => sum + Number(item.offerPrice ?? item.price ?? 0) * item.quantity, 0);

  const checkout = async values => {
    setFailure("");
    try {
      const { data } = await api.post("/orders", {
        ...values,
        items: items.map(item => ({ productId: item._id, quantity: item.quantity }))
      });
      setResult(data); clear();
    } catch (error) { setFailure(errorMessage(error)); }
  };

  if (result) return <section className="container section confirmation"><ShoppingBag size={48} /><span className="eyebrow">Order request received</span><h1>Thank you for your enquiry.</h1><p>Reference: <b>{result.reference}</b></p><p>Our team will contact you to confirm availability, delivery and payment details. Your request is not a confirmed order yet.</p><Link className="button" to={`/track?ref=${result.reference}&type=order`}>Track order request</Link></section>;

  return <section className="container section cart-page"><span className="eyebrow">Your selections</span><h1>Shopping cart</h1>
    {!items.length ? <div className="empty-state"><ShoppingBag size={30} /><h2>Your cart is empty</h2><p>Browse our water purifier listings or contact us to ask about product availability.</p><Link className="button" to="/products">Explore products</Link></div> :
    <div className="cart-layout"><div className="cart-items">{items.map(item => <article className="cart-item" key={item._id}><div className="product-thumb"><ShoppingBag /></div><div className="cart-item-main"><Link to={`/products/${item._id}`}><b>{item.name}</b></Link><small>{item.category}</small><b>₹{Number(item.offerPrice ?? item.price ?? 0).toLocaleString("en-IN")} each</b></div><div className="quantity-control"><button aria-label={`Decrease ${item.name} quantity`} onClick={() => setQuantity(item._id, item.quantity - 1)}><Minus size={15} /></button><span>{item.quantity}</span><button aria-label={`Increase ${item.name} quantity`} onClick={() => setQuantity(item._id, item.quantity + 1)}><Plus size={15} /></button></div><button className="icon-button remove-item" onClick={() => remove(item._id)} aria-label={`Remove ${item.name}`}><Trash2 size={17} /></button></article>)}</div>
    <form className="form-card checkout-card" onSubmit={handleSubmit(checkout)}><h2>Request checkout</h2><p>We will confirm stock and payment options before accepting your order.</p><label>Full name *<input autoComplete="name" {...register("customerName", { required: true })} />{errors.customerName && <small className="field-error">Enter your name.</small>}</label><label>Mobile number *<input type="tel" autoComplete="tel" {...register("mobile", { required: true, pattern: /^[0-9+()\s-]{8,20}$/ })} />{errors.mobile && <small className="field-error">Enter a valid phone number.</small>}</label><label>Delivery address *<textarea rows="3" autoComplete="street-address" {...register("address", { required: true })} />{errors.address && <small className="field-error">Enter your address.</small>}</label><div className="cart-total"><span>Estimated total</span><b>₹{total.toLocaleString("en-IN")}</b></div><small>Taxes, delivery, and payment terms are confirmed directly by our team.</small>{failure && <div className="alert error">{failure}</div>}<button className="button button-full" disabled={isSubmitting}>{isSubmitting ? "Submitting..." : "Send order request"}</button></form></div>}
  </section>;
}

