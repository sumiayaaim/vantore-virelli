import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { EmptyState, PageHero, StatusBadge } from '../components/Ui';
import { LogoutIcon, PackageIcon, UserIcon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { formatDate, money } from '../utils';

export default function AccountPage() {
  const { user, token, logout } = useAuth();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [expanded, setExpanded] = useState(null);
  useEffect(() => {
    apiRequest('/orders', { token }).then((response) => setOrders(response.data)).catch(() => setOrders([]));
  }, [token]);

  return <><PageHero eyebrow={`Welcome, ${user.name.split(' ')[0]}`} title="Your Vantore account" /><section className="account-section section-space-sm"><div className="container-fluid vv-container account-layout"><aside className="account-nav"><button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}><PackageIcon /> Orders</button><button className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}><UserIcon /> Profile</button><button onClick={logout}><LogoutIcon /> Sign out</button></aside><div className="account-content">
    {tab === 'orders' && <div><div className="account-heading"><span className="eyebrow">Order history</span><h2>Your orders</h2></div>{orders.length ? <div className="order-list">{orders.map((order) => <article key={order.id} className="order-card"><button className="order-card-head" onClick={() => setExpanded(expanded === order.id ? null : order.id)}><span><small>Order</small><b>{order.order_number}</b></span><span><small>Placed</small><b>{formatDate(order.created_at)}</b></span><span><small>Total</small><b>{money(order.total_amount)}</b></span><StatusBadge status={order.status} /><em>{expanded === order.id ? '−' : '+'}</em></button>{expanded === order.id && <div className="order-card-body">{order.items?.map((item) => <div key={item.id}><span><b>{item.product_name}</b><small>{item.product_sku} · Qty. {item.quantity}</small></span><strong>{money(item.line_total)}</strong></div>)}<p>Delivering to {order.shipping_address.address_line_1}, {order.shipping_address.city}, {order.shipping_address.country}</p></div>}</article>)}</div> : <EmptyState title="No orders yet" text="Your considered selections will appear here after checkout." />}</div>}
    {tab === 'profile' && <div className="profile-panel"><div className="account-heading"><span className="eyebrow">Personal details</span><h2>Your profile</h2></div><dl><div><dt>Name</dt><dd>{user.name}</dd></div><div><dt>Email</dt><dd>{user.email}</dd></div><div><dt>Phone</dt><dd>{user.customer?.phone || 'Not provided'}</dd></div><div><dt>Preferred address</dt><dd>{[user.customer?.address_line_1, user.customer?.city, user.customer?.country].filter(Boolean).join(', ') || 'Not provided'}</dd></div></dl><p>Your latest checkout details automatically become your preferred delivery information.</p></div>}
  </div></div></section></>;
}
