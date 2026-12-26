import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { BagIcon, CheckIcon, MinusIcon, PlusIcon, RefreshIcon, ShieldIcon, TruckIcon } from '../components/Icons';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { money } from '../utils';

export default function ProductPage() {
  const { slug } = useParams();
  const { getProduct, products, loading } = useStore();
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [openNote, setOpenNote] = useState('details');
  const product = getProduct(slug);
  const related = useMemo(() => product ? products.filter((item) => item.id !== product.id && (item.category?.id === product.category?.id || item.product_type === product.product_type)).slice(0, 4) : [], [product, products]);

  if (loading) return <div className="page-loader"><span /></div>;
  if (!product) return <section className="not-found"><span>404</span><h1>Piece not found</h1><p>This item may have moved or is no longer in the collection.</p><Link className="vv-button vv-button-dark" to="/shop">Return to collection</Link></section>;

  const add = async () => {
    await addItem(product, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  const notes = product.product_type === 'perfume'
    ? { details: 'An extrait-level composition with lasting projection. Presented in a weighted glass flacon and signature plum case.', care: 'Apply to pulse points. Keep away from direct sunlight and temperature extremes.', delivery: 'Complimentary delivery on every order. Unopened fragrance may be returned within 14 days.' }
    : { details: 'Cut for a refined, contemporary silhouette and finished with considered internal construction. Fits true to size.', care: 'Professional dry clean recommended. Store on a shaped hanger away from direct sunlight.', delivery: 'Complimentary delivery on every order. Returns accepted within 14 days with original tags attached.' };

  return (
    <>
      <section className="product-detail"><div className="container-fluid vv-container">
        <div className="product-detail-image"><img src={product.image} alt={product.image_alt || product.name} />{product.is_on_sale && <span className="detail-sale">Private edit</span>}</div>
        <div className="product-detail-copy">
          <nav className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/shop">Collection</Link><span>/</span><span>{product.name}</span></nav>
          <span className="eyebrow">{product.category?.name}</span><h1>{product.name}</h1><p className="detail-sku">{product.sku} · {product.gender}</p>
          <p className="detail-price">{product.is_on_sale && <del>{money(product.price)}</del>}<span>{money(product.effective_price)}</span></p>
          <p className="detail-description">{product.description}</p>
          <div className="stock-line"><span className={product.in_stock ? 'in-stock' : 'out-stock'} />{product.in_stock ? `In stock · ${product.stock_quantity} available` : 'Currently unavailable'}</div>
          <div className="add-row"><div className="quantity-picker"><button onClick={() => setQuantity(Math.max(1, quantity - 1))}><MinusIcon /></button><span>{quantity}</span><button onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}><PlusIcon /></button></div><button className={`vv-button vv-button-dark add-cart-button ${added ? 'added' : ''}`} disabled={!product.in_stock} onClick={add}>{added ? <><CheckIcon /> Added to bag</> : <><BagIcon /> Add to bag</>}</button></div>
          <div className="product-promises"><div><TruckIcon /><span><b>Complimentary delivery</b><small>On every order</small></span></div><div><ShieldIcon /><span><b>Authenticity guaranteed</b><small>Direct from the house</small></span></div><div><RefreshIcon /><span><b>14-day returns</b><small>Simple and considered</small></span></div></div>
          <div className="product-accordions">{Object.entries({ details: 'Composition & details', care: 'Care guide', delivery: 'Delivery & returns' }).map(([key, label]) => <div key={key}><button onClick={() => setOpenNote(openNote === key ? '' : key)}><span>{label}</span><span>{openNote === key ? '−' : '+'}</span></button>{openNote === key && <p>{notes[key]}</p>}</div>)}</div>
        </div>
      </div></section>
      {related.length > 0 && <section className="related-section section-space"><div className="container-fluid vv-container"><div className="section-heading centered-heading"><span className="eyebrow">Continue the story</span><h2>You may also consider</h2></div><div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div></div></section>}
    </>
  );
}
