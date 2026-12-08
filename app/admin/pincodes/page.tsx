'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Plus,
  Upload,
  Download,
  Search,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  MapPin,
  Map,
  RefreshCw,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { INDIAN_STATES_AND_UTS } from '@/lib/pincode';

interface PincodeRule {
  id: string;
  pincode: string;
  city?: string | null;
  state?: string | null;
  type: string;
  reason?: string | null;
  isActive: boolean;
  createdAt: string;
}

interface StateRule {
  id: string;
  state: string;
  type: string;
  reason?: string | null;
  isActive: boolean;
  createdAt: string;
}

export default function AdminPincodesPage() {
  const [rules, setRules] = useState<PincodeRule[]>([]);
  const [stateRules, setStateRules] = useState<StateRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'BLACKLIST' | 'WHITELIST'>('BLACKLIST');
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('ALL');

  // Rule Target Scope Toggle: Single PIN vs Entire State
  const [ruleScope, setRuleScope] = useState<'PINCODE' | 'STATE'>('PINCODE');

  // Single PIN Add Form
  const [newPin, setNewPin] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newType, setNewType] = useState('BLACKLIST');
  const [newReason, setNewReason] = useState('High return risk / courier non-serviceable');
  const [adding, setAdding] = useState(false);

  // State Exclusion Add Form
  const [selectedState, setSelectedState] = useState('');
  const [multiStates, setMultiStates] = useState<string[]>([]);
  const [showMultiStatePicker, setShowMultiStatePicker] = useState(false);
  const [stateRuleType, setStateRuleType] = useState('BLACKLIST');
  const [stateReason, setStateReason] = useState('Restricted courier coverage / state-wide shipping exclusion');
  const [addingState, setAddingState] = useState(false);

  // Bulk Import Modal / State
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkType, setBulkType] = useState('BLACKLIST');
  const [bulkReason, setBulkReason] = useState('Bulk unserviceable zone import');
  const [importing, setImporting] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchRules = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (filterType !== 'ALL') params.append('type', filterType);

      const res = await fetch(`/api/admin/pincodes?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setRules(data.rules || []);
        setStateRules(data.stateRules || []);
        if (data.mode) setMode(data.mode);
      }
    } catch {
      setError('Failed to fetch pincode rules from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, [filterType]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRules();
  };

  const handleModeChange = async (newMode: 'BLACKLIST' | 'WHITELIST') => {
    try {
      const res = await fetch('/api/admin/pincodes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pincodeMode: newMode }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMode(newMode);
        setMessage(`Delivery validation switched to ${newMode} mode.`);
        setTimeout(() => setMessage(''), 4000);
      } else {
        setError(data.error || 'Failed to update delivery mode');
      }
    } catch {
      setError('Network error updating delivery mode');
    }
  };

  const handleAddSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newPin.trim().replace(/\D/g, '');
    if (clean.length !== 6) {
      setError('Please provide a valid 6-digit Indian PIN code.');
      return;
    }

    setAdding(true);
    setMessage('');
    setError('');

    try {
      const res = await fetch('/api/admin/pincodes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pincode: clean,
          city: newCity.trim(),
          state: newState.trim(),
          type: newType,
          reason: newReason.trim(),
          isActive: true,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMessage(`PIN code ${clean} added to ${newType}.`);
        setNewPin('');
        setNewCity('');
        setNewState('');
        fetchRules();
        setTimeout(() => setMessage(''), 4000);
      } else {
        setError(data.error || 'Failed to add pincode rule');
      }
    } catch {
      setError('Network error adding pincode rule');
    } finally {
      setAdding(false);
    }
  };

  const toggleMultiState = (stateName: string) => {
    setMultiStates((prev) =>
      prev.includes(stateName) ? prev.filter((s) => s !== stateName) : [...prev, stateName]
    );
  };

  const handleAddStateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetStates = showMultiStatePicker
      ? multiStates
      : selectedState
        ? [selectedState]
        : [];

    if (targetStates.length === 0) {
      setError('Please select at least one Indian State or Union Territory.');
      return;
    }

    setAddingState(true);
    setMessage('');
    setError('');

    try {
      const res = await fetch('/api/admin/pincodes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope: 'STATE',
          states: targetStates,
          type: stateRuleType,
          reason: stateReason.trim(),
          isActive: true,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMessage(data.message || 'State exclusion rule saved.');
        setSelectedState('');
        setMultiStates([]);
        setShowMultiStatePicker(false);
        fetchRules();
        setTimeout(() => setMessage(''), 4000);
      } else {
        setError(data.error || 'Failed to save state rule');
      }
    } catch {
      setError('Network error saving state rule');
    } finally {
      setAddingState(false);
    }
  };

  const handleToggleStateStatus = async (rule: StateRule) => {
    try {
      const res = await fetch('/api/admin/pincodes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope: 'STATE', id: rule.id, isActive: !rule.isActive }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStateRules((prev) =>
          prev.map((r) => (r.id === rule.id ? { ...r, isActive: !r.isActive } : r))
        );
      }
    } catch {
      setError('Failed to toggle state rule status');
    }
  };

  const handleDeleteStateRule = async (id: string, stateName: string) => {
    if (!confirm(`Are you sure you want to remove state rule for "${stateName}"?`)) return;

    try {
      const res = await fetch(`/api/admin/pincodes?scope=STATE&id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStateRules((prev) => prev.filter((r) => r.id !== id));
        setMessage(`State rule for ${stateName} deleted.`);
        setTimeout(() => setMessage(''), 3000);
      } else {
        setError(data.error || 'Failed to delete state rule');
      }
    } catch {
      setError('Network error deleting state rule');
    }
  };

  const handleToggleStatus = async (rule: PincodeRule) => {
    try {
      const res = await fetch('/api/admin/pincodes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: rule.id, isActive: !rule.isActive }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRules((prev) =>
          prev.map((r) => (r.id === rule.id ? { ...r, isActive: !r.isActive } : r))
        );
      }
    } catch {
      setError('Failed to toggle rule status');
    }
  };

  const handleDelete = async (id: string, pin: string) => {
    if (!confirm(`Are you sure you want to remove PIN code ${pin} from rules?`)) return;

    try {
      const res = await fetch(`/api/admin/pincodes?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRules((prev) => prev.filter((r) => r.id !== id));
        setMessage(`PIN code ${pin} deleted.`);
        setTimeout(() => setMessage(''), 3000);
      } else {
        setError(data.error || 'Failed to delete pincode');
      }
    } catch {
      setError('Network error deleting pincode');
    }
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkText.trim()) {
      setError('Please paste PIN codes or upload a list.');
      return;
    }

    setImporting(true);
    setMessage('');
    setError('');

    try {
      const res = await fetch('/api/admin/pincodes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pincodes: bulkText.split(/[\r\n,]+/).map((p) => p.trim()),
          type: bulkType,
          reason: bulkReason,
          isActive: true,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMessage(data.message || 'Bulk PIN codes imported successfully.');
        setBulkText('');
        setBulkModalOpen(false);
        fetchRules();
        setTimeout(() => setMessage(''), 5000);
      } else {
        setError(data.error || 'Failed to import bulk pincodes');
      }
    } catch {
      setError('Network error during bulk import');
    } finally {
      setImporting(false);
    }
  };

  const handleExportCSV = () => {
    if (rules.length === 0 && stateRules.length === 0) {
      alert('No pincode or state rules to export.');
      return;
    }

    const headers = 'Scope,PIN Code,City,State,Type,Reason,Is Active,Created At\n';
    const stateRows = stateRules.map(
      (r) =>
        `"STATE","","","${r.state}","${r.type}","${(r.reason || '').replace(/"/g, '""')}",${r.isActive},"${r.createdAt}"`
    );
    const pinRows = rules.map(
      (r) =>
        `"PINCODE","${r.pincode}","${r.city || ''}","${r.state || ''}","${r.type}","${(r.reason || '').replace(/"/g, '""')}",${r.isActive},"${r.createdAt}"`
    );

    const blob = new Blob([headers + [...stateRows, ...pinRows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `shree-jewellery-pincodes-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        // Extract 6-digit pin matches
        const matches = content.match(/\b\d{6}\b/g);
        if (matches && matches.length > 0) {
          setBulkText(Array.from(new Set(matches)).join('\n'));
        } else {
          setBulkText(content);
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="p-4 sm:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#9A7B1C] font-semibold flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-[#D4AF37]" />
            Logistics & Fraud Prevention
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
            Zip Code &amp; State Exclusion Delivery Manager
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Exclude entire states or specific risky PIN codes to block shipping &amp; COD exceptions, or enforce an allowed delivery list.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setBulkModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 text-white hover:bg-stone-800 text-xs font-semibold shadow-sm transition-all"
          >
            <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Bulk Import</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-300 hover:border-[#D4AF37] hover:bg-stone-50 text-stone-700 text-xs font-semibold transition-all"
          >
            <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Alerts */}
      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-800 flex items-center gap-2 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-800 flex items-center gap-2 shadow-sm animate-in fade-in">
          <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Global Mode Switcher Card */}
      <div className="p-5 bg-gradient-to-r from-stone-900 to-stone-950 text-white rounded-2xl border border-[#D4AF37]/30 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]">
              Current Operational Mode:
            </span>
            <span
              className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                mode === 'BLACKLIST' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }`}
            >
              {mode === 'BLACKLIST' ? '🚫 Blacklist Mode (Standard)' : '✅ Whitelist Mode (Strict Allowed Only)'}
            </span>
          </div>
          <p className="text-xs text-stone-300 max-w-2xl">
            {mode === 'BLACKLIST'
              ? 'Deliveries are permitted across India EXCEPT for PIN codes in the Blacklist and any Excluded States below. (Recommended for active e-commerce).'
              : 'Deliveries are strictly restricted ONLY to pre-approved ALLOWED PIN codes or ALLOWED States. All other PIN codes & excluded states will be blocked.'}
          </p>
        </div>

        <div className="flex items-center gap-2 bg-stone-800/80 p-1.5 rounded-xl border border-stone-700">
          <button
            onClick={() => handleModeChange('BLACKLIST')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              mode === 'BLACKLIST' ? 'bg-[#D4AF37] text-stone-950 shadow' : 'text-stone-400 hover:text-white'
            }`}
          >
            Blacklist Mode
          </button>
          <button
            onClick={() => handleModeChange('WHITELIST')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              mode === 'WHITELIST' ? 'bg-[#D4AF37] text-stone-950 shadow' : 'text-stone-400 hover:text-white'
            }`}
          >
            Whitelist Mode
          </button>
        </div>
      </div>

      {/* Add Delivery Rule Card (PIN Code OR State Exclusion) */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
          <h3 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#D4AF37]" />
            {ruleScope === 'PINCODE' ? 'Add Single PIN Code Rule' : 'Add State Exclusion / State Rule'}
          </h3>

          {/* Rule Type Scope Switcher */}
          <div className="inline-flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setRuleScope('PINCODE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                ruleScope === 'PINCODE'
                  ? 'bg-stone-900 text-[#E6CA65] shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>By PIN Code</span>
            </button>
            <button
              type="button"
              onClick={() => setRuleScope('STATE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                ruleScope === 'STATE'
                  ? 'bg-rose-700 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              <span>By State Exclusion</span>
            </button>
          </div>
        </div>

        {ruleScope === 'PINCODE' ? (
          <form onSubmit={handleAddSingle} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                PIN Code (6 digits) *
              </label>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="e.g. 383205"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] font-semibold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                City (Auto-resolved if empty)
              </label>
              <input
                type="text"
                placeholder="e.g. Sabarkantha"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Rule Type
              </label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] bg-white"
              >
                <option value="BLACKLIST">BLACKLIST (Block Shipping)</option>
                <option value="ALLOWED">ALLOWED (Permit Shipping)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Reason / Notes
              </label>
              <input
                type="text"
                placeholder="e.g. High COD RTO / Remote area"
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={adding || newPin.length !== 6}
                className="w-full py-2.5 px-4 bg-[#D4AF37] hover:bg-[#B38F24] text-stone-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow disabled:opacity-40"
              >
                {adding ? 'Adding...' : 'Save Rule'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleAddStateRule} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-semibold text-stone-700">
                    State / Union Territory *
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowMultiStatePicker((v) => !v)}
                    className="text-[10.5px] font-semibold text-[#9A7B1C] hover:underline"
                  >
                    {showMultiStatePicker ? 'Single Dropdown' : 'Select Multiple'}
                  </button>
                </div>

                {!showMultiStatePicker ? (
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] bg-white font-medium"
                  >
                    <option value="">-- Choose State / UT --</option>
                    {INDIAN_STATES_AND_UTS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="text-xs py-2.5 px-3 rounded-xl border border-amber-300 bg-amber-50/60 text-amber-900 font-semibold">
                    {multiStates.length === 0
                      ? 'Pick states from grid below'
                      : `${multiStates.length} state(s) selected`}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                  State Rule Type
                </label>
                <select
                  value={stateRuleType}
                  onChange={(e) => setStateRuleType(e.target.value)}
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] bg-white"
                >
                  <option value="BLACKLIST">EXCLUDE STATE (Block All Shipping)</option>
                  <option value="ALLOWED">ALLOW STATE (Whitelist State)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                  Exclusion Reason / Notes
                </label>
                <input
                  type="text"
                  placeholder="e.g. Long transit delay / high RTO"
                  value={stateReason}
                  onChange={(e) => setStateReason(e.target.value)}
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={
                    addingState ||
                    (!showMultiStatePicker && !selectedState) ||
                    (showMultiStatePicker && multiStates.length === 0)
                  }
                  className="w-full py-2.5 px-4 bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow disabled:opacity-40"
                >
                  {addingState ? 'Saving...' : 'Save State Rule'}
                </button>
              </div>
            </div>

            {showMultiStatePicker && (
              <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-[11px] text-stone-600">
                  <span className="font-semibold">Click states below to select / deselect multiple:</span>
                  {multiStates.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setMultiStates([])}
                      className="text-rose-600 hover:underline font-semibold"
                    >
                      Clear ({multiStates.length})
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pt-1">
                  {INDIAN_STATES_AND_UTS.map((st) => {
                    const checked = multiStates.includes(st);
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => toggleMultiState(st)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                          checked
                            ? 'bg-rose-700 text-white border-rose-700'
                            : 'bg-white text-stone-700 border-stone-300 hover:border-[#D4AF37]'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <p className="text-[11px] text-stone-500">
              Any customer checking a PIN code or entering an address in an <strong>Excluded State</strong> will be blocked at Product Delivery Check, Checkout, COD, and Online Payment unless overridden by a specific <strong>ALLOWED</strong> PIN code rule.
            </p>
          </form>
        )}
      </div>

      {/* State Exclusion Rules Section */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <div>
            <h3 className="font-serif text-base font-bold text-stone-900 flex items-center gap-2">
              <Map className="w-4 h-4 text-rose-600" />
              State Exclusion &amp; State-Level Delivery Rules ({stateRules.length})
            </h3>
            <p className="text-[11px] text-stone-500">
              Blocks or allows all PIN codes belonging to the listed Indian States &amp; Union Territories.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRuleScope('STATE')}
            className="text-xs font-semibold text-rose-700 hover:text-rose-900 border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition-colors self-start sm:self-auto"
          >
            + Add State Exclusion
          </button>
        </div>

        {loading ? (
          <div className="py-4 text-center text-xs text-stone-400">Loading state rules...</div>
        ) : stateRules.length === 0 ? (
          <div className="py-4 px-3 rounded-xl bg-stone-50 border border-dashed border-stone-200 text-xs text-stone-500 flex items-center justify-between">
            <span>No state exclusions configured yet. All Indian states follow individual PIN code rules above.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {stateRules.map((stRule) => (
              <div
                key={stRule.id}
                className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 transition-all ${
                  stRule.isActive
                    ? stRule.type === 'BLACKLIST'
                      ? 'bg-rose-50/40 border-rose-200'
                      : 'bg-emerald-50/40 border-emerald-200'
                    : 'bg-stone-50 border-stone-200 opacity-70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-stone-900 text-xs flex items-center gap-1.5">
                      <ShieldAlert
                        className={`w-3.5 h-3.5 ${
                          stRule.type === 'BLACKLIST' ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      />
                      <span>{stRule.state}</span>
                    </div>
                    <p className="text-[11px] text-stone-600 mt-1 line-clamp-2">
                      {stRule.reason || (stRule.type === 'BLACKLIST' ? 'State-wide shipping excluded' : 'State permitted')}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                      stRule.type === 'BLACKLIST'
                        ? 'bg-rose-100 text-rose-700 border border-rose-200'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    {stRule.type === 'BLACKLIST' ? 'EXCLUDED' : 'ALLOWED'}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-stone-200/70">
                  <button
                    type="button"
                    onClick={() => handleToggleStateStatus(stRule)}
                    className={`flex items-center gap-1 text-[11px] font-semibold ${
                      stRule.isActive ? 'text-emerald-700' : 'text-stone-400'
                    }`}
                  >
                    {stRule.isActive ? (
                      <>
                        <ToggleRight className="w-4 h-4 text-emerald-600" />
                        <span>Active</span>
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="w-4 h-4 text-stone-400" />
                        <span>Disabled</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteStateRule(stRule.id, stRule.state)}
                    className="p-1 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Delete state rule"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rules Table with Search & Filter */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden space-y-4 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by PIN code, city, state, or reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs py-2.5 pl-9 pr-4 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
            />
          </form>

          <div className="flex items-center gap-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="text-xs py-2 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] bg-white"
            >
              <option value="ALL">All Types</option>
              <option value="BLACKLIST">Blacklisted Only</option>
              <option value="ALLOWED">Allowed Only</option>
            </select>

            <button
              onClick={fetchRules}
              className="p-2 border border-stone-200 rounded-xl hover:bg-stone-50 text-stone-600 transition-colors"
              title="Refresh list"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-y border-stone-200 text-stone-600 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">PIN Code</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Rule Type</th>
                <th className="py-3 px-4">Reason / Notes</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-stone-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#D4AF37] mb-2" />
                    Loading rules...
                  </td>
                </tr>
              ) : rules.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-stone-400">
                    No pincode rules found. Add one above or import via CSV.
                  </td>
                </tr>
              ) : (
                rules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-stone-900 text-sm">
                      {rule.pincode}
                    </td>
                    <td className="py-3.5 px-4 text-stone-700">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>{rule.city || '—'}, {rule.state || 'India'}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          rule.type === 'BLACKLIST'
                            ? 'bg-rose-100 text-rose-700 border border-rose-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {rule.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-stone-600 max-w-xs truncate">
                      {rule.reason || 'Restricted zone'}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleStatus(rule)}
                        className={`flex items-center gap-1 text-xs font-semibold ${
                          rule.isActive ? 'text-emerald-700' : 'text-stone-400'
                        }`}
                      >
                        {rule.isActive ? (
                          <>
                            <ToggleRight className="w-5 h-5 text-emerald-600" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="w-5 h-5 text-stone-400" />
                            <span>Disabled</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDelete(rule.id, rule.pincode)}
                        className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete rule"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bulk Import Modal */}
      {bulkModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
                <Upload className="w-5 h-5 text-[#D4AF37]" />
                Bulk Import PIN Codes
              </h3>
              <button
                onClick={() => setBulkModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleBulkImport} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Rule Target
                </label>
                <select
                  value={bulkType}
                  onChange={(e) => setBulkType(e.target.value)}
                  className="w-full text-xs py-2 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="BLACKLIST">Add to BLACKLIST (Block Shipping)</option>
                  <option value="ALLOWED">Add to ALLOWED (Permit Shipping)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Upload CSV or Text File
                </label>
                <input
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleFileUpload}
                  className="w-full text-xs text-stone-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#D4AF37]/20 file:text-stone-900 hover:file:bg-[#D4AF37]/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Or Paste PIN Codes (comma, space, or newline separated)
                </label>
                <textarea
                  rows={5}
                  placeholder={`383205\n380001\n400001\n560001`}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  className="w-full text-xs font-mono p-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Reason for all imported PINs
                </label>
                <input
                  type="text"
                  value={bulkReason}
                  onChange={(e) => setBulkReason(e.target.value)}
                  className="w-full text-xs py-2 px-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBulkModalOpen(false)}
                  className="px-4 py-2 border border-stone-200 text-stone-600 rounded-xl text-xs font-semibold hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={importing || !bulkText.trim()}
                  className="px-5 py-2 bg-stone-950 text-white rounded-xl text-xs font-bold hover:bg-[#9A7B1C] transition-colors disabled:opacity-40"
                >
                  {importing ? 'Importing...' : 'Import PIN Codes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
