import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EditIcon, SearchIcon, TrashIcon } from '../../components/Icons';
import { StatusBadge } from '../../components/Ui';
import { useStore } from '../../context/StoreContext';
import { money } from '../../utils';

export default function AdminProducts() {
  const { products, deleteProduct } = useStore();
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [message, setMessage] = useState('');
  const visible = useMemo(() => products.filter((item) => (!search || `${item.name} ${item.sku}`.toLowerCase().includes(search.toLowerCase())) && (!type || item.product_type === type)), [products, search, type]);
  const remove = async (item) => {
    if (!window.confirm(`Remove “${item.name}” from the catalogue?`)) return;
    try { await deleteProduct(item); setMessage('Product removed.'); } catch (error) { setMessage(error.message); }
  };
  return <><div className="admin-page-head"><div><span>Catalogue</span><h1>Products</h1><p>Manage product content, pricing and inventory.</p></div><Link className="admin-primary-button" to="/admin/products/new">+ Add product</Link></div>{message && <div className="admin-alert">{message}<button onClick={() => setMessage('')}>×</button></div>}<section className="admin-panel admin-list-panel"><div className="admin-filters"><label><SearchIcon /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or SKU" /></label><select value={type} onChange={(event) => setType(event.target.value)}><option value="">All product types</option><option value="perfume">Perfume</option><option value="clothing">Clothing</option></select><span>{visible.length} products</span></div><div className="admin-table-wrap"><table className="admin-table product-admin-table"><thead><tr><th>Product</th><th>Category</th><th>Type</th><th>Price</th><th>Stock</th><th>Status</th><th /></tr></thead><tbody>{visible.map((product) => <tr key={product.id}><td><div className="admin-product-cell"><img src={product.image} alt="" /><span><b>{product.name}</b><small>{product.sku}</small></span></div></td><td>{product.category?.name || '—'}</td><td className="capitalize">{product.product_type}</td><td>{product.is_on_sale && <del>{money(product.price)}</del>}<b>{money(product.effective_price)}</b></td><td><span className={product.stock_quantity < 10 ? 'stock-critical' : ''}>{product.stock_quantity}</span></td><td><StatusBadge status={product.deleted_at ? 'archived' : product.status} /></td><td><div className="table-actions"><Link to={`/admin/products/${product.id}/edit`} title="Edit"><EditIcon /></Link><button onClick={() => remove(product)} title="Delete"><TrashIcon /></button></div></td></tr>)}</tbody></table></div>{!visible.length && <div className="admin-empty">No products match these filters.</div>}</section></>;
}
