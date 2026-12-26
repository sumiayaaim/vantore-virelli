import { Link } from 'react-router-dom';
import { EmptyState, PageHero } from '../components/Ui';
import { MinusIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { useCart } from '../context/CartContext';
import { money } from '../utils';

export default function CartPage() {
  const { items, subtotal, updateItem, removeItem, loading } = useCart();
  if (loading) return <div className="page-loader"><span /></div>;
  return (
    <>
      <PageHero eyebrow="Your selection" title="Shopping bag" />
      <section className="cart-section section-space-sm"><div className="container-fluid vv-container">
        {!items.length ? <EmptyState title="Your bag is waiting" text="Explore the collection and select the pieces that speak to you." /> : <div className="cart-layout">
          <div className="cart-lines">{items.map((item) => <article className="cart-line" key={item.id}><Link to={`/product/${item.product.slug}`}><img src={item.product.image} alt={item.product.name} /></Link><div className="cart-line-copy"><small>{item.product.category?.name}</small><h2><Link to={`/product/${item.product.slug}`}>{item.product.name}</Link></h2><p>{item.product.sku}</p>{!item.available && <span className="unavailable">Availability changed — update this item</span>}<div className="cart-line-actions"><div className="quantity-picker"><button onClick={() => updateItem(item, item.quantity - 1)} disabled={item.quantity <= 1}><MinusIcon /></button><span>{item.quantity}</span><button onClick={() => updateItem(item, item.quantity + 1)} disabled={item.quantity >= item.product.stock_quantity}><PlusIcon /></button></div><button className="remove-line" onClick={() => removeItem(item)}><TrashIcon /> Remove</button></div></div><strong>{money(item.line_total)}</strong></article>)}</div>
          <aside className="order-summary"><span className="eyebrow">Order summary</span><h2>Your selection</h2><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>Delivery</span><b>Complimentary</b></div><p>Taxes, where applicable, are confirmed before placing your order.</p><Link className="vv-button vv-button-dark" to="/checkout">Continue to checkout</Link><Link className="text-link" to="/shop">Continue shopping</Link></aside>
        </div>}
      </div></section>
    </>
  );
}
