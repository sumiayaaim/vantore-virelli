import { Link } from 'react-router-dom';
import { PackageIcon } from './Icons';

export function PageHero({ eyebrow, title, text }) {
  return <section className="page-hero"><div className="container-fluid vv-container"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{text && <p>{text}</p>}</div></section>;
}

export function EmptyState({ title, text, action = 'Explore the collection', to = '/shop' }) {
  return <div className="empty-state"><PackageIcon size={34} /><h2>{title}</h2><p>{text}</p><Link className="vv-button vv-button-dark" to={to}>{action}</Link></div>;
}

export function ProductGridSkeleton({ count = 8 }) {
  return <div className="product-grid">{Array.from({ length: count }, (_, index) => <div className="product-skeleton" key={index}><div /><span /><span /></div>)}</div>;
}

export function FieldError({ errors, name }) {
  const message = errors?.[name];
  if (!message) return null;
  return <small className="field-error">{Array.isArray(message) ? message[0] : message}</small>;
}

export function StatusBadge({ status }) {
  return <span className={`status-badge status-${status}`}>{String(status).replaceAll('_', ' ')}</span>;
}
