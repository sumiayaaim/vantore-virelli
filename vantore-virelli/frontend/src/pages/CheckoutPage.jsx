import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { FieldError, PageHero } from '../components/Ui';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { firstError, money } from '../utils';

export default function CheckoutPage() {
  const { user, token } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const profile = user?.customer || {};
  const [form, setForm] = useState({
    customer_name: user?.name || '', customer_email: user?.email || '', customer_phone: profile.phone || '',
    shipping_address_line_1: profile.address_line_1 || '', shipping_address_line_2: profile.address_line_2 || '',
    shipping_city: profile.city || 'Karachi', shipping_state: profile.state || 'Sindh', shipping_postal_code: profile.postal_code || '',
    shipping_country: profile.country || 'Pakistan', payment_method: 'cash_on_delivery', notes: '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  if (!items.length) return <Navigate to="/cart" replace />;
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setErrors({}); setMessage('');
    try {
      const response = await apiRequest('/orders', { method: 'POST', body: JSON.stringify(form), token });
      const order = response.data;
      clearCart();
      navigate('/order-confirmed', { state: { order }, replace: true });
    } catch (error) { setErrors(error.errors || {}); setMessage(firstError(error)); }
    finally { setBusy(false); }
  };

  const field = (name, label, type = 'text', required = true) => <div className="form-field"><label htmlFor={name}>{label}{!required && <span> optional</span>}</label><input id={name} name={name} type={type} value={form[name]} onChange={change} required={required} /><FieldError errors={errors} name={name} /></div>;
  return (
    <><PageHero eyebrow="Secure checkout" title="Delivery & payment" /><section className="checkout-section section-space-sm"><div className="container-fluid vv-container checkout-layout">
      <form className="checkout-form vv-form" onSubmit={submit}><h2>Contact details</h2><div className="form-grid">{field('customer_name', 'Full name')}{field('customer_email', 'Email address', 'email')}{field('customer_phone', 'Phone number')}</div><h2>Delivery address</h2><div className="form-grid">{field('shipping_address_line_1', 'Address line 1')}{field('shipping_address_line_2', 'Address line 2', 'text', false)}{field('shipping_city', 'City')}{field('shipping_state', 'Province / state', 'text', false)}{field('shipping_postal_code', 'Postal code', 'text', false)}{field('shipping_country', 'Country')}</div><h2>Payment</h2><label className="payment-option"><input type="radio" checked readOnly /><span><b>Cash on delivery</b><small>Pay when your Vantore Virelli order arrives.</small></span></label><div className="form-field"><label htmlFor="notes">Order notes <span>optional</span></label><textarea id="notes" name="notes" rows="3" value={form.notes} onChange={change} /></div>{message && <div className="form-alert">{message}</div>}<button className="vv-button vv-button-dark form-submit mobile-place-order" disabled={busy}>{busy ? 'Placing order…' : `Place order · ${money(subtotal)}`}</button></form>
      <aside className="order-summary checkout-summary"><span className="eyebrow">Your order</span><h2>{items.length} {items.length === 1 ? 'piece' : 'pieces'}</h2><div className="checkout-items">{items.map((item) => <div key={item.id}><img src={item.product.image} alt={item.product.name} /><span><b>{item.product.name}</b><small>Qty. {item.quantity}</small></span><strong>{money(item.line_total)}</strong></div>)}</div><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>Delivery</span><b>Complimentary</b></div><div className="summary-total"><span>Total</span><b>{money(subtotal)}</b></div><button className="vv-button vv-button-dark desktop-place-order" onClick={submit} disabled={busy}>{busy ? 'Placing order…' : 'Place order'}</button><small className="secure-note">By placing your order, you agree to our terms and returns policy.</small></aside>
    </div></section></>
  );
}
