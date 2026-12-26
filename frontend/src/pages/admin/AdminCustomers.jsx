import { useMemo, useState } from 'react';
import { SearchIcon } from '../../components/Icons';
import { StatusBadge } from '../../components/Ui';
import { useStore } from '../../context/StoreContext';
import { formatDate, money } from '../../utils';

export default function AdminCustomers() {
  const { customers, adminLoading } = useStore();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const visible = useMemo(() => customers.filter((customer) => {
    const matchesSearch = !search || `${customer.name} ${customer.email} ${customer.phone || ''} ${customer.address?.city || ''}`
      .toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (!status || customer.status === status);
  }), [customers, search, status]);

  return <>
    <div className="admin-page-head"><div><span>Customer directory</span><h1>Customers</h1><p>View registered customers and their order activity.</p></div></div>
    <section className="admin-panel admin-list-panel">
      <div className="admin-filters"><label><SearchIcon /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email or city" /></label><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="suspended">Suspended</option></select><span>{visible.length} customers</span></div>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Contact</th><th>Location</th><th>Orders</th><th>Total spent</th><th>Status</th><th>Joined</th></tr></thead><tbody>{visible.map((customer) => <tr key={customer.id}><td><b>{customer.name}</b><small>{customer.email}</small></td><td>{customer.phone || '—'}</td><td>{[customer.address?.city, customer.address?.country].filter(Boolean).join(', ') || '—'}</td><td><b>{customer.orders_count}</b>{customer.last_order_at && <small>Last: {formatDate(customer.last_order_at)}</small>}</td><td><b>{money(customer.total_spent)}</b></td><td><StatusBadge status={customer.status} /></td><td>{formatDate(customer.created_at)}</td></tr>)}</tbody></table></div>
      {!adminLoading && !visible.length && <div className="admin-empty">No customers match these filters.</div>}
    </section>
  </>;
}
