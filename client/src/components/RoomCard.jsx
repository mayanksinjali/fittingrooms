import { Circle } from 'lucide-react';

export default function RoomCard({ room, onFinish, onFree, loading }) {
  const statusLabel = room.status === 'free' ? 'Available' : room.status === 'occupied' ? 'Occupied' : 'Cleaning';
  const detail = room.status === 'free' ? 'Ready for next customer' : room.status === 'occupied' ? `${room.currentCustomer?.name || 'Guest'} · ${room.currentCustomer?.queueNumber || ''}` : 'Needs attention';
  return <article className={`room-card ${room.status}`}><div className="room-card-head"><span className="room-name">{room.name}</span><span className={`room-status ${room.status}`}><Circle size={8} fill="currentColor" /> {statusLabel}</span></div><div className="room-card-foot"><strong>{statusLabel}</strong><span className="room-customer">{detail}</span>{room.status === 'occupied' && <button className="secondary-button" onClick={() => onFinish(room._id)} disabled={loading}>Finish session</button>}{room.status === 'cleaning' && <button className="secondary-button" onClick={() => onFree(room._id)} disabled={loading}>Mark free</button>}</div></article>;
}
