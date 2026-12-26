import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { CloseIcon } from '../components/Icons';
import { PageHero, ProductGridSkeleton } from '../components/Ui';
import { flattenCategories, useStore } from '../context/StoreContext';

export default function ShopPage() {
  const { products, categories, loading } = useStore();
  const [params, setParams] = useSearchParams();
  const [mobileFilters, setMobileFilters] = useState(false);
  const type = params.get('type') || '';
  const gender = params.get('gender') || '';
  const category = params.get('category') || '';
  const search = params.get('search') || '';
  const sort = params.get('sort') || 'newest';
  const sale = params.get('sale') === '1';
  const flatCategories = useMemo(() => flattenCategories(categories), [categories]);

  useEffect(() => { setMobileFilters(false); }, [params]);

  const filtered = useMemo(() => {
    const selectedCategory = flatCategories.find((item) => item.slug === category);
    const selectedIds = selectedCategory ? [selectedCategory.id, ...flatCategories.filter((item) => {
      let current = item;
      while (current?.parent_id) {
        if (current.parent_id === selectedCategory.id) return true;
        current = flatCategories.find((candidate) => candidate.id === current.parent_id);
      }
      return false;
    }).map((item) => item.id)] : [];
    const list = products.filter((product) => {
      if (product.status !== 'active' || product.deleted_at) return false;
      if (type && product.product_type !== type) return false;
      if (gender && product.gender !== gender && product.gender !== 'unisex') return false;
      if (selectedIds.length && !selectedIds.includes(product.category?.id)) return false;
      if (sale && !product.is_on_sale) return false;
      if (search && !`${product.name} ${product.description} ${product.sku}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (sort === 'price_asc') return Number(a.effective_price) - Number(b.effective_price);
      if (sort === 'price_desc') return Number(b.effective_price) - Number(a.effective_price);
      if (sort === 'name_asc') return a.name.localeCompare(b.name);
      return new Date(b.created_at) - new Date(a.created_at);
    });
  }, [products, type, gender, category, search, sort, sale, flatCategories]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  };
  const clear = () => setParams({});
  const hasFilters = type || gender || category || search || sale;

  const filterPanel = (
    <div className="filter-panel">
      <div className="mobile-filter-head"><h2>Filter collection</h2><button className="icon-button" onClick={() => setMobileFilters(false)}><CloseIcon /></button></div>
      <div className="filter-group"><h3>Collection</h3><label><input type="radio" name="type" checked={!type} onChange={() => update('type', '')} /> All pieces</label><label><input type="radio" name="type" checked={type === 'perfume'} onChange={() => update('type', 'perfume')} /> Perfume</label><label><input type="radio" name="type" checked={type === 'clothing'} onChange={() => update('type', 'clothing')} /> Clothing</label></div>
      <div className="filter-group"><h3>For</h3><label><input type="radio" name="gender" checked={!gender} onChange={() => update('gender', '')} /> All</label><label><input type="radio" name="gender" checked={gender === 'women'} onChange={() => update('gender', 'women')} /> Women</label><label><input type="radio" name="gender" checked={gender === 'men'} onChange={() => update('gender', 'men')} /> Men</label></div>
      <div className="filter-group"><h3>Category</h3><select value={category} onChange={(event) => update('category', event.target.value)}><option value="">All categories</option>{flatCategories.map((item) => <option key={item.id} value={item.slug}>{'— '.repeat(item.depth)}{item.name}</option>)}</select></div>
      <div className="filter-group"><label className="switch-label"><input type="checkbox" checked={sale} onChange={(event) => update('sale', event.target.checked ? '1' : '')} /><span /> Sale edit only</label></div>
      {hasFilters && <button className="clear-filter" onClick={clear}>Clear all filters</button>}
    </div>
  );

  const title = search ? `Results for “${search}”` : type === 'perfume' ? 'The perfume collection' : gender === 'men' ? 'The men’s collection' : gender === 'women' ? 'The women’s collection' : sale ? 'The private edit' : 'The collection';

  return (
    <>
      <PageHero eyebrow="Vantore Virelli" title={title} text="Discover distinct fragrance compositions and refined wardrobe foundations." />
      <section className="shop-section section-space-sm"><div className="container-fluid vv-container">
        <div className="shop-toolbar"><span>{filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'}</span><div><button className="filter-toggle" onClick={() => setMobileFilters(true)}>Filters</button><select aria-label="Sort products" value={sort} onChange={(event) => update('sort', event.target.value)}><option value="newest">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="name_asc">Name: A–Z</option></select></div></div>
        <div className="shop-layout"><aside className="desktop-filters">{filterPanel}</aside><div className="shop-products">{loading ? <ProductGridSkeleton count={6} /> : filtered.length ? <div className="product-grid product-grid-shop">{filtered.map((product) => <ProductCard product={product} key={product.id} />)}</div> : <div className="no-results"><h2>No pieces found</h2><p>Try removing a filter or using a broader search.</p><button className="vv-button vv-button-dark" onClick={clear}>View all pieces</button></div>}</div></div>
      </div></section>
      <div className={`mobile-filter-drawer ${mobileFilters ? 'open' : ''}`}>{filterPanel}</div><div className={`mobile-drawer-backdrop ${mobileFilters ? 'open' : ''}`} onClick={() => setMobileFilters(false)} />
    </>
  );
}
