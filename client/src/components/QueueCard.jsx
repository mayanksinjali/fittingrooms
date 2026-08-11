import { Clock3, Package } from 'lucide-react';

export default function QueueCard({ customer, index }) {
  return <article className="queue-card"><div className="queue-index">{String(index + 1).padStart(2, '0')}</div><div className="queue-person"><div className="queue-person-top"><strong>{customer.queueNumber}</strong><span className="queue-state">Waiting</span></div><div className="queue-meta"><span className="queue-customer-name">{customer.name}</span><span><Package size={14} /> {customer.items.length} {customer.items.length === 1 ? 'item' : 'items'}</span><span><Clock3 size={14} /> {new Date(customer.joinedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span></div><p>{customer.items.map(item => item.name).join(', ')}</p></div></article>;
}
