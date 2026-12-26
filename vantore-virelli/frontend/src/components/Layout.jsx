import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { useStore } from '../context/StoreContext';

export default function Layout() {
  const { catalogError, loading } = useStore();
  return (
    <div className="site-shell">
      <Header />
      {!loading && catalogError && <div className="demo-strip"><strong>API unavailable</strong> — start the Laravel API on port 8000 to load products from the database.</div>}
      <main><Outlet /></main>
      <Footer />
    </div>
  );
}
