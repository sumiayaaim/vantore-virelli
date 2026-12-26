import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return <section className="not-found"><span>404</span><h1>This page has left the atelier.</h1><p>The address may have changed, but the collection is close by.</p><Link className="vv-button vv-button-dark" to="/">Return home</Link></section>;
}
