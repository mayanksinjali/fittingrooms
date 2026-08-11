import { ArrowUpRight, Shirt } from 'lucide-react';

export default function Header({ staff = false, home = false }) {
  return (
    <header className="site-header">
      <a className="brand" href="/">
        <span className="brand-mark"><Shirt size={19} strokeWidth={2.5} /></span>
        <span>Fitting Room <strong>Queue</strong></span>
      </a>
      {!home && <nav className="header-nav" aria-label="View navigation"><a className="header-link" href="/">Home <ArrowUpRight size={15} /></a></nav>}
    </header>
  );
}
