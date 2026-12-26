import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { BagIcon, CheckIcon } from './Icons';
import { money } from '../utils';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const quickAdd = async () => {
    await addItem(product, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  };

  return (
    <article className="product-card">
      <Link to={`/product/${product.slug}`} className="product-image-wrap">
        <img src={product.image} alt={product.image_alt || product.name} loading="lazy" />
        <div className="product-badges">
          {product.is_on_sale && <span>Sale</span>}
          {!product.in_stock && <span>Sold out</span>}
        </div>
      </Link>
      <div className="product-card-info">
        <div>
          <small>{product.category?.name || product.product_type}</small>
          <h3><Link to={`/product/${product.slug}`}>{product.name}</Link></h3>
          <p className="product-price">{product.is_on_sale && <del>{money(product.price)}</del>}<span>{money(product.effective_price)}</span></p>
        </div>
        <button className={`quick-add ${added ? 'added' : ''}`} disabled={!product.in_stock} onClick={quickAdd} aria-label={`Add ${product.name} to cart`}>
          {added ? <CheckIcon /> : <BagIcon />}
        </button>
      </div>
    </article>
  );
}
