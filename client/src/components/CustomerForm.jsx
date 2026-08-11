import { Plus, Trash2 } from 'lucide-react';

export default function CustomerForm({ name, setName, items, setItems, onSubmit, loading }) {
  const updateItem = (index, field, value) => setItems(current => current.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item));
  const addItem = () => setItems(current => [...current, { name: '', description: '' }]);
  const removeItem = index => setItems(current => current.length === 1 ? current : current.filter((_, itemIndex) => itemIndex !== index));

  return <form className="queue-form" onSubmit={onSubmit}>
    <div className="field-group">
      <label htmlFor="customer-name">Your name</label>
      <input id="customer-name" value={name} onChange={event => setName(event.target.value)} placeholder="e.g. Mayank" maxLength="80" autoComplete="name" />
    </div>
    <fieldset className="items-fieldset" aria-label="Clothing items">
      <div className="field-heading"><span className="field-label">Items</span><span className="item-count">{items.length} {items.length === 1 ? 'item' : 'items'}</span></div>
      <div className="item-list">
      {items.map((item, index) => <div className="item-row" key={index}>
        <div className="item-number">{String(index + 1).padStart(2, '0')}</div>
        <div className="item-fields">
          <input aria-label={`Item ${index + 1} name`} value={item.name} onChange={event => updateItem(index, 'name', event.target.value)} placeholder="Item name" maxLength="120" />
          <input aria-label={`Item ${index + 1} description`} value={item.description} onChange={event => updateItem(index, 'description', event.target.value)} placeholder="Size, color, fit (optional)" maxLength="240" />
        </div>
        <button className="icon-button" type="button" onClick={() => removeItem(index)} disabled={items.length === 1} aria-label={`Remove item ${index + 1}`}><Trash2 size={17} /></button>
      </div>)}
      </div>
      <button className="add-item" type="button" onClick={addItem}><Plus size={17} /> Add item</button>
    </fieldset>
    <button className="primary-button" disabled={loading} type="submit">{loading ? 'Joining queue...' : 'Join queue'} <span>→</span></button>
  </form>;
}
