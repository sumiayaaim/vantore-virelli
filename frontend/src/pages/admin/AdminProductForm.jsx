import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FieldError } from '../../components/Ui';
import { flattenCategories, useStore } from '../../context/StoreContext';
import { firstError } from '../../utils';

const initial = { category_id: '', name: '', slug: '', sku: '', description: '', product_type: 'perfume', price: '', sale_price: '', image: null, image_alt: '', gender: 'unisex', status: 'active', stock_quantity: 0, is_featured: false };

export default function AdminProductForm() {
  const { id } = useParams();
  const { categories, getProduct, saveProduct } = useStore();
  const existing = id ? getProduct(id) : null;
  const [form, setForm] = useState(initial);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const flatCategories = useMemo(() => flattenCategories(categories), [categories]);

  useEffect(() => {
    if (!existing) return;
    setForm({ category_id: existing.category?.id || '', name: existing.name, slug: existing.slug, sku: existing.sku, description: existing.description, product_type: existing.product_type, price: existing.price, sale_price: existing.sale_price || '', image: null, image_alt: existing.image_alt || '', gender: existing.gender, status: existing.status, stock_quantity: existing.stock_quantity, is_featured: existing.is_featured });
    setPreview(existing.image);
  }, [existing]);
  const change = (event) => {
    const { name, value, type, checked, files } = event.target;
    const nextValue = type === 'checkbox' ? checked : type === 'file' ? files[0] : value;
    setForm((current) => ({ ...current, [name]: nextValue }));
    if (type === 'file' && files[0]) setPreview(URL.createObjectURL(files[0]));
  };
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setErrors({}); setMessage('');
    try { await saveProduct(form, existing); navigate('/admin/products', { state: { saved: true } }); }
    catch (error) { setErrors(error.errors || {}); setMessage(firstError(error)); }
    finally { setBusy(false); }
  };
  if (id && !existing) return <div className="admin-empty">Product not found. <Link to="/admin/products">Return to products</Link></div>;
  const field = (name, label, type = 'text', required = true) => <div className="form-field"><label htmlFor={name}>{label}{!required && <span> optional</span>}</label><input id={name} name={name} type={type} value={form[name]} onChange={change} required={required} step={type === 'number' ? '0.01' : undefined} /><FieldError errors={errors} name={name} /></div>;

  return <><div className="admin-page-head"><div><span>Catalogue</span><h1>{existing ? 'Edit product' : 'Add product'}</h1><p>{existing ? `Update ${existing.name}.` : 'Create a new perfume or fashion piece.'}</p></div><Link className="admin-secondary-button" to="/admin/products">← Back to products</Link></div>{message && <div className="admin-alert error">{message}</div>}<form className="admin-form-layout vv-form" onSubmit={submit}><div className="admin-form-main"><section className="admin-panel form-section"><h2>Product information</h2><div className="form-grid">{field('name', 'Product name')}{field('sku', 'SKU')}<div className="form-field full"><label htmlFor="slug">URL slug <span>optional; generated automatically</span></label><input id="slug" name="slug" value={form.slug} onChange={change} /><FieldError errors={errors} name="slug" /></div><div className="form-field full"><label htmlFor="description">Description</label><textarea id="description" name="description" rows="6" value={form.description} onChange={change} required /><FieldError errors={errors} name="description" /></div></div></section><section className="admin-panel form-section"><h2>Classification</h2><div className="form-grid"><div className="form-field"><label htmlFor="category_id">Category</label><select id="category_id" name="category_id" value={form.category_id} onChange={change} required><option value="">Select category</option>{flatCategories.map((item) => <option key={item.id} value={item.id}>{'— '.repeat(item.depth)}{item.name}</option>)}</select><FieldError errors={errors} name="category_id" /></div><div className="form-field"><label htmlFor="product_type">Product type</label><select id="product_type" name="product_type" value={form.product_type} onChange={change}><option value="perfume">Perfume</option><option value="clothing">Clothing</option></select></div><div className="form-field"><label htmlFor="gender">Audience</label><select id="gender" name="gender" value={form.gender} onChange={change}><option value="women">Women</option><option value="men">Men</option><option value="unisex">Unisex</option></select></div><div className="form-field"><label htmlFor="status">Status</label><select id="status" name="status" value={form.status} onChange={change}><option value="active">Active</option><option value="inactive">Inactive</option></select></div></div></section><section className="admin-panel form-section"><h2>Pricing & inventory</h2><div className="form-grid">{field('price', 'Regular price (USD)', 'number')}{field('sale_price', 'Sale price (USD)', 'number', false)}{field('stock_quantity', 'Stock quantity', 'number')}<label className="admin-check"><input type="checkbox" name="is_featured" checked={form.is_featured} onChange={change} /><span>Feature on storefront</span></label></div></section></div>
    <aside className="admin-form-aside"><section className="admin-panel form-section"><h2>Product image</h2><label className={`image-upload ${preview ? 'has-image' : ''}`}><input name="image" type="file" accept="image/jpeg,image/png,image/webp" required={!existing} onChange={change} />{preview ? <img src={preview} alt="Preview" /> : <span><b>Choose image</b><small>JPG, PNG or WebP · max 5 MB</small></span>}</label><FieldError errors={errors} name="image" />{field('image_alt', 'Alternative text', 'text', false)}</section><div className="admin-form-actions"><button className="admin-primary-button" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button><Link className="admin-secondary-button" to="/admin/products">Cancel</Link></div></aside></form></>;
}
