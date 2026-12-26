import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { BagIcon, CloseIcon, MenuIcon, SearchIcon, UserIcon } from './Icons';

const navItems = [
  ['Perfumes', '/shop?type=perfume'],
  ['Men', '/shop?type=clothing&gender=men'],
  ['Women', '/shop?type=clothing&gender=women'],
  ['New Arrivals', '/shop?sort=newest'],
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { itemCount } = useCart();

  const submitSearch = (event) => {
    event.preventDefault();
    if (search.trim()) navigate(`/shop?search=${encodeURIComponent(search.trim())}`);
    else navigate('/shop');
    setSearchOpen(false);
    setMobileOpen(false);
  };

  return (
    <>
      <div className="announcement-bar">Complimentary delivery on every order <span>•</span> Karachi dispatch in 1–2 working days</div>
      <header className="site-header">
        <div className="container-fluid vv-container header-grid">
          <button className="icon-button mobile-menu-button" onClick={() => setMobileOpen(true)} aria-label="Open menu"><MenuIcon /></button>
          <nav className="desktop-nav" aria-label="Primary navigation">
            {navItems.slice(0, 3).map(([label, to]) => <NavLink key={label} to={to}>{label}</NavLink>)}
          </nav>
          <Link to="/" className="brand-link" aria-label="Vantore Virelli home">
            <img src="/brand/vantore-virelli-logo-dark.png" alt="Vantore Virelli" />
          </Link>
          <div className="header-actions">
            <NavLink to={navItems[3][1]} className="desktop-new">New Arrivals</NavLink>
            <button className="icon-button" onClick={() => setSearchOpen((open) => !open)} aria-label="Search"><SearchIcon /></button>
            <Link className="icon-button" to={user?.role === 'admin' ? '/admin' : user ? '/account' : '/login'} aria-label="Account"><UserIcon /></Link>
            <Link className="icon-button cart-button" to="/cart" aria-label={`Cart with ${itemCount} items`}><BagIcon />{itemCount > 0 && <span>{itemCount}</span>}</Link>
          </div>
        </div>
        {searchOpen && (
          <form className="header-search" onSubmit={submitSearch}>
            <SearchIcon />
            <input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search perfume, tailoring, collections…" aria-label="Search products" />
            <button type="button" className="icon-button" onClick={() => setSearchOpen(false)} aria-label="Close search"><CloseIcon /></button>
          </form>
        )}
      </header>
      <div className={`mobile-drawer-backdrop ${mobileOpen ? 'open' : ''}`} onClick={() => setMobileOpen(false)} />
      <aside className={`mobile-drawer ${mobileOpen ? 'open' : ''}`} aria-hidden={!mobileOpen}>
        <div className="mobile-drawer-head">
          <img src="/brand/vantore-virelli-logo-dark.png" alt="Vantore Virelli" />
          <button className="icon-button" onClick={() => setMobileOpen(false)} aria-label="Close menu"><CloseIcon /></button>
        </div>
        <form className="mobile-search" onSubmit={submitSearch}><SearchIcon /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search" /></form>
        <nav>
          <Link to="/" onClick={() => setMobileOpen(false)}>Home</Link>
          {navItems.map(([label, to]) => <Link key={label} to={to} onClick={() => setMobileOpen(false)}>{label}</Link>)}
          <Link to="/shop?sale=1" onClick={() => setMobileOpen(false)}>The Edit — Sale</Link>
        </nav>
        <Link className="mobile-account-link" to={user ? '/account' : '/login'} onClick={() => setMobileOpen(false)}><UserIcon /> {user ? `Hello, ${user.name.split(' ')[0]}` : 'Sign in / Register'}</Link>
      </aside>
    </>
  );
}
