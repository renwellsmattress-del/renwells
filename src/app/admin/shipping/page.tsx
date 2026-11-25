'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, X, Check, Loader2, Truck, MapPin } from 'lucide-react';
import { formatINR } from '@/lib/utils/format';

interface ShippingRule {
  id: string;
  name: string;
  description?: string;
  min_order_amount: number;
  charge: number;
  is_free_above?: number;
  is_active: boolean;
  display_order: number;
}

interface ShippingPincode {
  id: string;
  pincode: string;
  city: string;
  state: string;
  is_serviceable: boolean;
  estimated_days?: number;
}

const EMPTY_RULE: Partial<ShippingRule> = {
  name: '',
  description: '',
  min_order_amount: 0,
  charge: 0,
  is_free_above: undefined,
  is_active: true,
  display_order: 0,
};

export default function AdminShippingPage() {
  const [rules, setRules] = useState<ShippingRule[]>([]);
  const [pincodes, setPincodes] = useState<ShippingPincode[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'rules' | 'pincodes'>('rules');
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [ruleForm, setRuleForm] = useState<Partial<ShippingRule>>(EMPTY_RULE);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // Pincode add
  const [pincodeInput, setPincodeInput] = useState({ pincode: '', city: '', state: '', is_serviceable: true, estimated_days: 5 });
  const [addingPin, setAddingPin] = useState(false);
  const [pinSearch, setPinSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/shipping');
      const data = await res.json();
      setRules(data.rules || []);
      setPincodes(data.pincodes || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function saveRule() {
    setSaving(true);
    try {
      const url = editingRuleId ? `/api/admin/shipping?ruleId=${editingRuleId}` : '/api/admin/shipping';
      const method = editingRuleId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'rule', ...ruleForm }),
      });
      if (res.ok) {
        setShowRuleForm(false);
        await load();
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteRule(id: string) {
    if (!confirm('Delete this shipping rule?')) return;
    await fetch(`/api/admin/shipping?ruleId=${id}`, { method: 'DELETE' });
    await load();
  }

  async function addPincode() {
    setAddingPin(true);
    try {
      const res = await fetch('/api/admin/shipping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'pincode', ...pincodeInput }),
      });
      if (res.ok) {
        setPincodeInput({ pincode: '', city: '', state: '', is_serviceable: true, estimated_days: 5 });
        await load();
      }
    } finally {
      setAddingPin(false);
    }
  }

  async function deletePincode(id: string) {
    await fetch(`/api/admin/shipping?pincodeId=${id}`, { method: 'DELETE' });
    await load();
  }

  async function togglePincodeService(id: string, current: boolean) {
    await fetch(`/api/admin/shipping?pincodeId=${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_serviceable: !current }),
    });
    await load();
  }

  const filteredPins = pincodes.filter((p) =>
    p.pincode.includes(pinSearch) || p.city.toLowerCase().includes(pinSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-black text-slate-900">Shipping</h1>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        {(['rules', 'pincodes'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-semibold capitalize border-b-2 -mb-px transition-colors ${
              tab === t ? 'border-[#0097B2] text-[#0097B2]' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {t === 'rules' ? '🚚 Shipping Rules' : '📍 Pincodes'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-4 border-[#0097B2] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : tab === 'rules' ? (
        <>
          <div className="flex justify-end">
            <button
              onClick={() => { setEditingRuleId(null); setRuleForm({ ...EMPTY_RULE }); setShowRuleForm(true); }}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#0097B2] text-white rounded-xl font-semibold text-sm hover:bg-[#007a90]"
            >
              <Plus className="w-4 h-4" /> Add Rule
            </button>
          </div>

          {/* Rule Form Modal */}
          {showRuleForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="font-black text-slate-900">{editingRuleId ? 'Edit Rule' : 'Add Rule'}</h2>
                  <button onClick={() => setShowRuleForm(false)} className="p-1 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5 text-slate-500" /></button>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Rule Name *</label>
                    <input type="text" value={ruleForm.name || ''} onChange={(e) => setRuleForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Standard Delivery"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                    <input type="text" value={ruleForm.description || ''} onChange={(e) => setRuleForm((f) => ({ ...f, description: e.target.value }))}
                      placeholder="5–7 business days"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Charge (₹)</label>
                      <input type="number" min={0} value={ruleForm.charge || 0} onChange={(e) => setRuleForm((f) => ({ ...f, charge: Number(e.target.value) }))}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Free Above (₹)</label>
                      <input type="number" min={0} value={ruleForm.is_free_above || ''} onChange={(e) => setRuleForm((f) => ({ ...f, is_free_above: e.target.value ? Number(e.target.value) : undefined }))}
                        placeholder="No free threshold"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="rule_active" checked={ruleForm.is_active !== false} onChange={(e) => setRuleForm((f) => ({ ...f, is_active: e.target.checked }))} className="accent-[#0097B2]" />
                    <label htmlFor="rule_active" className="text-sm font-medium text-slate-700">Active</label>
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-slate-100 flex gap-3">
                  <button onClick={() => setShowRuleForm(false)} className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
                  <button onClick={saveRule} disabled={saving} className="flex-1 py-2.5 bg-[#0097B2] text-white rounded-xl text-sm font-semibold hover:bg-[#007a90] disabled:opacity-60 flex items-center justify-center gap-2">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    Save
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {rules.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <Truck className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No shipping rules configured</p>
              </div>
            ) : (
              rules.map((rule) => (
                <div key={rule.id} className="bg-white rounded-2xl border border-slate-100 p-5 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#0097B2]/10 flex items-center justify-center shrink-0">
                    <Truck className="w-5 h-5 text-[#0097B2]" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-slate-900">{rule.name}</p>
                    {rule.description && <p className="text-sm text-slate-500">{rule.description}</p>}
                    <p className="text-sm mt-1">
                      <span className="font-semibold text-slate-900">{rule.charge === 0 ? 'Free' : formatINR(rule.charge)}</span>
                      {rule.is_free_above && <span className="text-slate-500"> · Free above {formatINR(rule.is_free_above)}</span>}
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${rule.is_active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                    {rule.is_active ? 'Active' : 'Inactive'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setEditingRuleId(rule.id); setRuleForm({ ...rule }); setShowRuleForm(true); }}
                      className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-[#0097B2] transition-colors">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteRule(rule.id)} className="p-2 rounded-lg hover:bg-red-50 text-slate-600 hover:text-red-600 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        <>
          {/* Add Pincode */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <p className="font-bold text-slate-900 mb-4">Add Serviceable Pincode</p>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <input type="text" value={pincodeInput.pincode} onChange={(e) => setPincodeInput((p) => ({ ...p, pincode: e.target.value }))}
                placeholder="Pincode *" maxLength={6}
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
              <input type="text" value={pincodeInput.city} onChange={(e) => setPincodeInput((p) => ({ ...p, city: e.target.value }))}
                placeholder="City *"
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
              <input type="text" value={pincodeInput.state} onChange={(e) => setPincodeInput((p) => ({ ...p, state: e.target.value }))}
                placeholder="State *"
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
              <input type="number" value={pincodeInput.estimated_days} onChange={(e) => setPincodeInput((p) => ({ ...p, estimated_days: Number(e.target.value) }))}
                placeholder="Days"
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
              <button onClick={addPincode} disabled={addingPin || !pincodeInput.pincode || !pincodeInput.city}
                className="flex items-center justify-center gap-1 px-4 py-2 bg-[#0097B2] text-white rounded-lg text-sm font-semibold hover:bg-[#007a90] disabled:opacity-60 transition-colors">
                {addingPin ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Add
              </button>
            </div>
          </div>

          {/* Pincode search */}
          <input type="text" value={pinSearch} onChange={(e) => setPinSearch(e.target.value)}
            placeholder="Search pincodes or cities…"
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />

          <p className="text-sm text-slate-500">{filteredPins.length} pincodes</p>

          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase">Pincode</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase">City</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase">State</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase">ETA</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase">Status</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-slate-600 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredPins.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                    <MapPin className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    No pincodes added
                  </td></tr>
                ) : (
                  filteredPins.map((pin) => (
                    <tr key={pin.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3 font-mono font-bold text-slate-900">{pin.pincode}</td>
                      <td className="px-5 py-3 text-slate-700">{pin.city}</td>
                      <td className="px-5 py-3 text-slate-600">{pin.state}</td>
                      <td className="px-5 py-3 text-slate-600">{pin.estimated_days ? `${pin.estimated_days} days` : '—'}</td>
                      <td className="px-5 py-3">
                        <button onClick={() => togglePincodeService(pin.id, pin.is_serviceable)}
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${pin.is_serviceable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                          {pin.is_serviceable ? '● Serviceable' : '○ Not serviceable'}
                        </button>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button onClick={() => deletePincode(pin.id)} className="p-2 rounded-lg hover:bg-red-50 text-slate-600 hover:text-red-600 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
