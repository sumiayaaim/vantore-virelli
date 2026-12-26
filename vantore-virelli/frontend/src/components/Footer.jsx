import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowIcon } from './Icons';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);
  const subscribe = (event) => {
    event.preventDefault();
    if (!email) return;
    setJoined(true);
    setEmail('');
  };

  return (
    <footer className="site-footer">
      <div className="container-fluid vv-container footer-newsletter">
        <div><span className="eyebrow eyebrow-light">Private notes</span><h2>Enter the world of Vantore Virelli.</h2></div>
        <form onSubmit={subscribe}>
          <label htmlFor="newsletter">Product stories, private previews and atelier notes.</label>
          <div><input id="newsletter" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" /><button aria-label="Subscribe"><ArrowIcon /></button></div>
          {joined && <small>Thank you. Your invitation is confirmed.</small>}
        </form>
      </div>
      <div className="container-fluid vv-container footer-links">
        <Link className="footer-logo" to="/"><img src="/brand/vantore-virelli-logo-light.png" alt="Vantore Virelli" /></Link>
        <div><h3>Explore</h3><Link to="/shop?type=perfume">Perfumes</Link><Link to="/shop?gender=men">Men</Link><Link to="/shop?gender=women">Women</Link><Link to="/shop">New arrivals</Link></div>
        <div><h3>Client care</h3><Link to="/account">My account</Link><Link to="/cart">Delivery & returns</Link><a href="mailto:care@vantorevirelli.test">Contact us</a><Link to="/shop">Size guide</Link></div>
        <div><h3>House</h3><a href="#craft">Our story</a><a href="#craft">Craftsmanship</a><a href="#journal">Journal</a><a href="#stores">Stockists</a></div>
      </div>
      <div className="container-fluid vv-container footer-bottom"><span>© 2026 Vantore Virelli</span><span>Pakistan · USD</span><span>Privacy · Terms</span></div>
    </footer>
  );
}
