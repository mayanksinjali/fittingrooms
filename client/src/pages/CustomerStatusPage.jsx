import { useEffect, useState } from 'react';
import { ArrowLeft, Package } from 'lucide-react';
import Header from '../components/Header';
import Loading from '../components/Loading';
import QueueStatus from '../components/QueueStatus';
import { api } from '../api';

export default function CustomerStatusPage({ customerId }) {
  const [data, setData] = useState(null); const [error, setError] = useState('');
  useEffect(() => { let active = true; const load = async () => { try { const result = await api.getCustomer(customerId); if (active) { setData(result); setError(''); } } catch (requestError) { if (active) setError(requestError.message); } }; load(); const timer = setInterval(() => { if (active && data?.customer.status !== 'completed') load(); }, 3000); return () => { active = false; clearInterval(timer); }; }, [customerId, data?.customer.status]);
  if (!data && !error) return <div className="app-shell"><Header /><Loading label="Finding your place in line..." /></div>;
  return <div className="app-shell"><Header /><main className="status-main"><a className="back-link" href="/"><ArrowLeft size={16} /> Back</a>{error && <div className="alert error" role="alert">{error}</div>}{data && <><div className="status-layout"><QueueStatus data={data} /><aside className="visit-details"><p className="eyebrow">Your items</p><ul>{data.customer.items.map((item, index) => <li key={index}><Package size={15} /><span>{item.name}<small>{item.description || 'No description'}</small></span></li>)}</ul><div className="visit-code"><span>Queue number</span><strong>{data.customer.queueNumber}</strong></div></aside></div><p className="polling-note" aria-live="polite">Updates automatically</p></>}</main></div>;
}
