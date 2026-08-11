import { useState } from 'react';
import Header from '../components/Header';
import CustomerForm from '../components/CustomerForm';
import { api } from '../api';

export default function CustomerPage() {
  const [name, setName] = useState('');
  const [items, setItems] = useState([{ name: '', description: '' }]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault(); setError('');
    if (!name.trim()) return setError('Please enter your name.');
    if (!items.some(item => item.name.trim())) return setError('Add at least one clothing item.');
    setLoading(true);
    try { const result = await api.joinQueue({ name, items }); window.location.href = `/status/${result.customer._id}`; }
    catch (requestError) { setError(requestError.message); setLoading(false); }
  }

  return <div className="app-shell customer-shell"><Header /><main className="customer-main"><section className="customer-form-view"><div className="page-heading"><p className="eyebrow">Customer</p><h1>Tell us what you're trying on.</h1><p>Join the fitting room queue without creating an account.</p></div>{error && <div className="alert error" role="alert">{error}</div>}<CustomerForm {...{ name, setName, items, setItems, onSubmit: handleSubmit, loading }} /><p className="privacy-note">No account needed. Your details are only used for this visit.</p></section></main></div>;
}
