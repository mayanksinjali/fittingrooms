import { ArrowRight } from 'lucide-react';
import Header from '../components/Header';

export default function HomePage() {
  return <div className="app-shell home-shell"><Header home /><main className="home-main"><section className="home-heading"><p className="eyebrow">Entry</p><h1>Choose how you'd like to continue.</h1></section><section className="role-grid" aria-label="Choose an experience"><a className="role-option" href="/customer"><div><span className="role-label">Customer</span><h2>Join the queue.</h2><p>Tell us what you are trying on and get your fitting room when it is ready.</p></div><span className="role-action">Join queue <ArrowRight size={17} /></span></a><a className="role-option" href="/staff"><div><span className="role-label">Staff</span><h2>Manage the floor.</h2><p>Manage fitting rooms and the live customer queue.</p></div><span className="role-action">Open dashboard <ArrowRight size={17} /></span></a></section></main></div>;
}
