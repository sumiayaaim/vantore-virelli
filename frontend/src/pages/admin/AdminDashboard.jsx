import { Link } from 'react-router-dom';
import { BagIcon, PackageIcon, TagIcon } from '../../components/Icons';
import { StatusBadge } from '../../components/Ui';
import { useStore, flattenCategories } from '../../context/StoreContext';
import { formatDate, money } from '../../utils';

export default function AdminDashboard() {
  const { products, categories, orders } = useStore();
  const revenue = orders.filter((order) => order.status !== 'cancelled').reduce((sum, order) => sum + Number(order.total_amount), 0);
  const lowStock = products.filter((product) => product.stock_quantity <= 20).sort((a, b) => a.stock_quantity - b.stock_quantity).slice(0, 5);
  return <><div className="admin-page-head"><div><span>Commerce overview</span><h1>Good evening.</h1><p>Here is what is happening across the house today.</p></div><Link className="admin-primary-button" to="/admin/products/new">+ Add product</Link></div>
    <div className="admin-stats"><article><span><BagIcon /></span><div><small>Products</small><strong>{products.length}</strong><p>{products.filter((item) => item.status === 'active').length} active</p></div></article><article><span><TagIcon /></span><div><small>Categories</small><strong>{flattenCategories(categories).length}</strong><p>Nested catalogue</p></div></article><article><span><PackageIcon /></span><div><small>Orders</small><strong>{orders.length}</strong><p>{orders.filter((item) => ['pending', 'confirmed', 'processing'].includes(item.status)).length} require attention</p></div></article><article><span className="currency-symbol">$</span><div><small>Order value</small><strong>{money(revenue)}</strong><p>Non-cancelled orders</p></div></article></div>
    <div className="admin-dashboard-grid"><section className="admin-panel"><div className="admin-panel-head"><div><h2>Recent orders</h2><p>Latest customer activity</p></div><Link to="/admin/orders">View all</Link></div>{orders.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Status</th><th>Total</th></tr></thead><tbody>{orders.slice(0, 5).map((order) => <tr key={order.id}><td><b>{order.order_number}</b></td><td>{order.customer.name}<small>{order.customer.email}</small></td><td>{formatDate(order.created_at)}</td><td><StatusBadge status={order.status} /></td><td><b>{money(order.total_amount)}</b></td></tr>)}</tbody></table></div> : <p className="admin-empty">No orders yet.</p>}</section>
      <section className="admin-panel"><div className="admin-panel-head"><div><h2>Inventory watch</h2><p>Low-stock pieces</p></div><Link to="/admin/products">Manage</Link></div><div className="stock-list">{lowStock.map((product) => <div key={product.id}><img src={product.image} alt="" /><span><b>{product.name}</b><small>{product.sku}</small></span><strong className={product.stock_quantity < 10 ? 'critical' : ''}>{product.stock_quantity} left</strong></div>)}</div></section>
    </div></>;
}
