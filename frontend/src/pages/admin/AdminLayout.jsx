import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { BagIcon, CloseIcon, GridIcon, LogoutIcon, MenuIcon, PackageIcon, TagIcon, UserIcon } from '../../components/Icons';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

const links = [
  ['/admin', 'Overview', <GridIcon key="overview" />, true],
  ['/admin/products', 'Products', <BagIcon key="products" />],
  ['/admin/categories', 'Categories', <TagIcon key="categories" />],
  ['/admin/orders', 'Orders', <PackageIcon key="orders" />],
  ['/admin/customers', 'Customers', <UserIcon key="customers" />],
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { adminError, loadAdminData } = useStore();
  const navigate = useNavigate();
  useEffect(() => { loadAdminData(); }, [loadAdminData]);
  const signOut = async () => { await logout(); navigate('/'); };

  return <div className="admin-shell">
    <aside className={`admin-sidebar ${open ? 'open' : ''}`}><div className="admin-brand"><img src="/brand/vantore-virelli-logo-light.png" alt="Vantore Virelli" /><span>Commerce Console</span><button className="icon-button admin-close" onClick={() => setOpen(false)}><CloseIcon /></button></div><nav>{links.map(([to, label, icon, end]) => <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}>{icon}{label}</NavLink>)}</nav><div className="admin-user"><span>{user.name.slice(0, 1)}</span><div><b>{user.name}</b><small>Administrator</small></div></div><button className="admin-logout" onClick={signOut}><LogoutIcon /> Sign out</button></aside>
    <div className="admin-main"><header className="admin-topbar"><button className="icon-button admin-menu" onClick={() => setOpen(true)}><MenuIcon /></button><div><b>Vantore Virelli</b><span>Store administration</span></div><a href="/" target="_blank" rel="noreferrer">View storefront ↗</a></header>{adminError && <div className="admin-demo-note"><b>API error:</b> {adminError}</div>}<main className="admin-content"><Outlet /></main></div><div className={`admin-backdrop ${open ? 'open' : ''}`} onClick={() => setOpen(false)} />
  </div>;
}
