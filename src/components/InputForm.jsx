import { useState } from 'react';

const DEMO_DEFAULTS = {
  company_name: '',
  company_website: '',
  icp_hint: 'Founder-led business, 10–50 staff',
  pain_focus: 'auto',
  tone: 'auto',
};

const PAIN_OPTIONS = [
  { value: 'auto', label: 'Auto-detect (recommended)' },
  { value: 'no_sales_process', label: 'No dedicated sales process' },
  { value: 'manual_ops', label: 'Manual, time-consuming operations' },
  { value: 'losing_customers', label: 'Losing customers to faster competitors' },
  { value: 'no_visibility', label: 'No visibility into business data' },
];

export default function InputForm({ onSubmit, isRunning }) {
  const [form, setForm] = useState(DEMO_DEFAULTS);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.company_name.trim() || !form.company_website.trim()) return;
    onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} className="input-form">
      <div className="form-group">
        <label htmlFor="company_name">Company name *</label>
        <input
          id="company_name"
          name="company_name"
          type="text"
          value={form.company_name}
          onChange={handleChange}
          placeholder="e.g. Bright Dental Group"
          required
          disabled={isRunning}
        />
      </div>

      <div className="form-group">
        <label htmlFor="company_website">Company website *</label>
        <input
          id="company_website"
          name="company_website"
          type="url"
          value={form.company_website}
          onChange={handleChange}
          placeholder="https://example.com"
          required
          disabled={isRunning}
        />
      </div>

      <div className="form-group">
        <label htmlFor="icp_hint">Decision-maker <span className="optional">(optional)</span></label>
        <input
          id="icp_hint"
          name="icp_hint"
          type="text"
          value={form.icp_hint}
          onChange={handleChange}
          placeholder="e.g. Founder-led business, 10–50 staff"
          disabled={isRunning}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="pain_focus">Pain focus</label>
          <select
            id="pain_focus"
            name="pain_focus"
            value={form.pain_focus}
            onChange={handleChange}
            disabled={isRunning}
          >
            {PAIN_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="tone">Tone</label>
          <select
            id="tone"
            name="tone"
            value={form.tone}
            onChange={handleChange}
            disabled={isRunning}
          >
            <option value="auto">Auto-detect</option>
            <option value="FOMO">FOMO</option>
            <option value="Risk Aversion">Risk Aversion</option>
          </select>
        </div>
      </div>

      <button type="submit" className="btn-primary" disabled={isRunning}>
        {isRunning ? (
          <span className="btn-running">
            <span className="spinner" /> Running agent…
          </span>
        ) : (
          'Run agent →'
        )}
      </button>
    </form>
  );
}
