
import { useState } from 'react';
import {
  Database, Save, X, CheckCircle,
  AlertCircle, Calculator
} from 'lucide-react';

import api from './api';
import './DataEntry.css';

const initialForm = {
  vessel: '',
  region: '',
  date: '',
  market_rate: '',
  hire_rate: ''
};

export default function DataEntry({
  vessels,
  regions,
  accessToken,
  onClose,
  onSaved
}) {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setError('');
    setSuccess('');
  };

  const market = Number(form.market_rate);
  const hire = Number(form.hire_rate);
  const difference = hire - market;

  const percentage = market > 0
    ? (difference / market) * 100
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await api.post('performance/', {
        ...form,
        vessel: Number(form.vessel),
        region: Number(form.region)
      }, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      setSuccess('Performance record saved successfully!');
      setForm(initialForm);
      onSaved();

    } catch (err) {
      const data = err.response?.data;

      if (err.response?.status === 401) {
        setError('Session expired. Please sign in again.');
      } else if (err.response?.status === 403) {
        setError('You do not have permission to add records.');
      } else if (data && typeof data === 'object') {
        setError(
          Object.entries(data)
            .map(([field, messages]) =>
              `${field.replaceAll('_', ' ')}: ${
                Array.isArray(messages)
                  ? messages.join(', ')
                  : String(messages)
              }`
            )
            .join(' | ')
        );
      } else {
        setError('Unable to save record. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="entry-overlay">
      <section
        className="entry-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="entry-title"
      >

        <header className="entry-header">
          <div className="entry-heading">
            <div className="entry-icon">
              <Database size={26} />
            </div>

            <div>
              <h2 id="entry-title">Daily Market Data Entry</h2>
              <p>Add a new vessel performance record</p>
            </div>
          </div>

          <button
            type="button"
            className="entry-close"
            onClick={onClose}
            disabled={loading}
            aria-label="Close data entry"
          >
            <X size={24} />
          </button>
        </header>

        <form onSubmit={handleSubmit}>

          {success && (
            <div className="entry-success" role="status">
              <CheckCircle size={20} />
              {success}
            </div>
          )}

          {error && (
            <div className="entry-error" role="alert">
              <AlertCircle size={20} />
              {error}
            </div>
          )}

          <div className="entry-grid">

            <div className="entry-field">
              <label htmlFor="entry-vessel">Vessel *</label>
              <select
                id="entry-vessel"
                name="vessel"
                value={form.vessel}
                onChange={handleChange}
                required
              >
                <option value="">Select vessel</option>

                {vessels.map((vessel) => (
                  <option key={vessel.id} value={vessel.id}>
                    {vessel.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="entry-field">
              <label htmlFor="entry-region">Region *</label>
              <select
                id="entry-region"
                name="region"
                value={form.region}
                onChange={handleChange}
                required
              >
                <option value="">Select region</option>

                {regions.map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="entry-field full-width">
              <label htmlFor="entry-date">Performance Date *</label>
              <input
                id="entry-date"
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="entry-field">
              <label htmlFor="entry-market">Market Rate *</label>
              <input
                id="entry-market"
                type="number"
                name="market_rate"
                placeholder="15000.00"
                min="0"
                max="9999999999.99"
                step="0.01"
                value={form.market_rate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="entry-field">
              <label htmlFor="entry-hire">Hire Rate *</label>
              <input
                id="entry-hire"
                type="number"
                name="hire_rate"
                placeholder="16500.00"
                min="0"
                max="9999999999.99"
                step="0.01"
                value={form.hire_rate}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          {form.market_rate !== '' && form.hire_rate !== '' && (
            <div className="entry-calculation">
              <div className="calculation-heading">
                <Calculator size={20} />
                <strong>Live Performance Preview</strong>
              </div>

              <div className="entry-grid">
                <div>
                  <p>Rate Difference</p>
                  <h2 className={
                    difference >= 0 ? 'positive' : 'negative'
                  }>
                    {difference.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </h2>
                </div>

                <div>
                  <p>Market Performance</p>
                  <h2 className={
                    difference >= 0 ? 'positive' : 'negative'
                  }>
                    {percentage === null
                      ? 'N/A'
                      : `${percentage > 0 ? '+' : ''}${percentage.toFixed(2)}%`}
                  </h2>
                </div>
              </div>
            </div>
          )}

          <div className="entry-actions">
            <button
              type="button"
              className="entry-cancel"
              onClick={onClose}
              disabled={loading}
            >
              Close
            </button>

            <button
              type="submit"
              className="entry-save"
              disabled={loading}
            >
              <Save size={18} />
              {loading ? 'Saving...' : 'Save Record'}
            </button>
          </div>

        </form>
      </section>
    </div>
  );
}
