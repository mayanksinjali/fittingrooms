import { Check, DoorOpen } from 'lucide-react';

export default function QueueStatus({ data }) {
  const { customer, position, estimatedWaitMinutes, room } = data;
  if (customer.status === 'called') return <div className="ready-panel" aria-live="polite"><p className="eyebrow">Your room is ready</p><div className="ready-room-number">{room?.name || 'Assigned room'}</div><h1>{customer.name}, you're up.</h1><p className="ready-copy">Please head to {room?.name || 'your fitting room'}.</p><div className="room-callout"><DoorOpen size={19} /><strong>Ready now</strong></div></div>;
  if (customer.status === 'completed') return <div className="completed-panel" aria-live="polite"><div className="ready-icon"><Check size={23} /></div><p className="eyebrow">Visit complete</p><h1>Thank you.</h1><a className="primary-button compact" href="/">Join another queue <span>→</span></a></div>;
  return <div className="status-panel" aria-live="polite"><div className="status-topline"><span className="live-pill"><span className="status-dot" /> Waiting</span><span className="queue-code">{customer.queueNumber}</span></div><h1>You're in line.</h1><div className="metrics"><div><span>Your position</span><strong>{String(position).padStart(2, '0')}</strong></div><div><span>Estimated wait</span><strong>{estimatedWaitMinutes} min</strong></div></div><div className="status-note"><span>Waiting for a fitting room.</span></div></div>;
}
