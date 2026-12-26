import { Link, Navigate, useLocation } from 'react-router-dom';
import { CheckIcon } from '../components/Icons';
import { money } from '../utils';

export default function OrderConfirmedPage() {
  const { state } = useLocation();
  const order = state?.order;
  if (!order) return <Navigate to="/account" replace />;
  return <section className="confirmation-page"><div className="confirmation-icon"><CheckIcon size={42} /></div><span className="eyebrow">Order confirmed</span><h1>Thank you, {order.customer.name.split(' ')[0]}.</h1><p>Your order <b>{order.order_number}</b> has been received. We will prepare it with care and share an update by email.</p><div className="confirmation-card"><div><span>Total</span><b>{money(order.total_amount)}</b></div><div><span>Payment</span><b>Cash on delivery</b></div><div><span>Delivery to</span><b>{order.shipping_address.city}, {order.shipping_address.country}</b></div></div><div><Link className="vv-button vv-button-dark" to="/account">View my orders</Link><Link className="vv-button vv-button-outline" to="/shop">Continue shopping</Link></div></section>;
}
