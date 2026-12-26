import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { ArrowIcon, RefreshIcon, ShieldIcon, TruckIcon } from '../components/Icons';
import { EmptyState, ProductGridSkeleton } from '../components/Ui';
import { useStore } from '../context/StoreContext';

export default function HomePage() {
  const { products, loading } = useStore();
  const activeProducts = products.filter((product) => product.status === 'active');
  const featuredPerfumes = activeProducts
    .filter((product) => product.product_type === 'perfume' && product.is_featured)
    .slice(0, 4);
  const featuredClothing = activeProducts
    .filter((product) => product.product_type === 'clothing' && product.is_featured)
    .slice(0, 4);

  const productSection = (items, emptyText) => {
    if (loading) return <ProductGridSkeleton />;
    if (!items.length) return <EmptyState title="Catalogue unavailable" text={emptyText} />;
    return <div className="product-grid">{items.map((product) => <ProductCard key={product.id} product={product} />)}</div>;
  };

  return (
    <>
      <section className="home-hero">
        <div className="hero-copy">
          <span className="eyebrow eyebrow-light">The first chapter · 2026</span>
          <h1>Dress the moment.<br />Leave a trace.</h1>
          <p>Modern perfumery and considered fashion, composed for a quietly unforgettable presence.</p>
          <div className="hero-actions"><Link className="vv-button vv-button-light" to="/shop">Discover the collection</Link><Link className="text-link text-link-light" to="/shop?type=perfume">Explore fragrance <ArrowIcon /></Link></div>
        </div>
        <div className="hero-visual" aria-label="Vantore Virelli perfume editorial">
          <img src="/images/vantore-virelli-hero.png" alt="Vantore Virelli midnight perfume bottle in a blue editorial scene" />
          <div className="hero-monogram">VV</div>
          <div className="hero-caption"><span>01 / 03</span><p>Obsidian Oud<br />Extrait de parfum</p></div>
        </div>
      </section>

      <section className="collection-intro section-space">
        <div className="container-fluid vv-container">
          <div className="section-heading split-heading"><div><span className="eyebrow">Curated worlds</span><h2>One house. Three signatures.</h2></div><p>Each collection is designed as part of the same wardrobe: tactile, precise and built to remain relevant beyond a season.</p></div>
          <div className="collection-cards">
            <Link to="/shop?gender=women&type=clothing" className="collection-card collection-women"><img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=85" alt="Women's fashion collection" /><div><span>Atelier 01</span><h3>For her</h3><p>Fluid silhouettes, sculpted lines.</p><b>Shop women <ArrowIcon /></b></div></Link>
            <Link to="/shop?type=perfume" className="collection-card collection-perfume"><img src="https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?auto=format&fit=crop&w=1200&q=85" alt="Vantore Virelli perfume collection" /><div><span>Olfactory 02</span><h3>Parfums</h3><p>Distinct compositions, intimate trails.</p><b>Shop perfume <ArrowIcon /></b></div></Link>
            <Link to="/shop?gender=men&type=clothing" className="collection-card collection-men"><img src="https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=1200&q=85" alt="Men's fashion collection" /><div><span>Atelier 03</span><h3>For him</h3><p>Restrained tailoring, modern ease.</p><b>Shop men <ArrowIcon /></b></div></Link>
          </div>
        </div>
      </section>

      <section className="featured-section perfume-featured-section section-space">
        <div className="container-fluid vv-container">
          <div className="section-heading centered-heading"><span className="eyebrow">The fragrance wardrobe</span><h2>Signature perfumes</h2><p>Featured compositions retrieved from the live product catalogue.</p></div>
          {productSection(featuredPerfumes, 'Start the Laravel API to retrieve perfume products from the database.')}
          <div className="center-action"><Link className="vv-button vv-button-outline" to="/shop?type=perfume">View all perfumes</Link></div>
        </div>
      </section>

      <section className="featured-section clothing-featured-section section-space">
        <div className="container-fluid vv-container">
          <div className="section-heading centered-heading"><span className="eyebrow">The modern wardrobe</span><h2>Selected clothing</h2><p>Considered pieces for women and men, loaded dynamically from the catalogue.</p></div>
          {productSection(featuredClothing, 'Start the Laravel API to retrieve clothing products from the database.')}
          <div className="center-action"><Link className="vv-button vv-button-outline" to="/shop?type=clothing">View all clothing</Link></div>
        </div>
      </section>

      <section className="editorial-section" id="craft">
        <div className="editorial-image"><img src="https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=1400&q=90" alt="Fashion atelier craftsmanship" /></div>
        <div className="editorial-copy"><span className="eyebrow eyebrow-light">The Virelli standard</span><h2>Made with intention,<br />worn with ease.</h2><p>We begin with material and proportion. Every fragrance is balanced note by note; every garment is refined until nothing feels excessive. The result is quiet luxury with a point of view.</p><Link className="text-link text-link-light" to="/shop">Read our story <ArrowIcon /></Link><span className="editorial-number">EST. 2026</span></div>
      </section>

      <section className="service-strip"><div className="container-fluid vv-container">
        <div><TruckIcon /><span><b>Complimentary delivery</b><small>On every order</small></span></div>
        <div><RefreshIcon /><span><b>Considered returns</b><small>Within 14 days</small></span></div>
        <div><ShieldIcon /><span><b>Secure checkout</b><small>Protected at every step</small></span></div>
      </div></section>
    </>
  );
}
