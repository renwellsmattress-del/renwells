'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Plus, MessageSquare, Phone, Mail, Calendar, ChevronDown, Loader2, X, Check, Search } from 'lucide-react';
import { formatDate } from '@/lib/utils/format';

interface FollowUp {
  id: string;
  scheduled_at: string;
  note: string;
  outcome?: string;
  completed_at?: string;
}

interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  source: string;
  status: string;
  interest?: string;
  budget_range?: string;
  notes?: string;
  assigned_to?: string;
  follow_ups?: FollowUp[];
  created_at: string;
}

const SOURCES = ['website', 'whatsapp', 'phone', 'instagram', 'facebook', 'walk-in', 'referral'];
const STATUSES = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];

const STATUS_STYLES: Record<string, string> = {
  new: 'bg-blue-100 text-blue-700',
  contacted: 'bg-purple-100 text-purple-700',
  qualified: 'bg-cyan-100 text-cyan-700',
  proposal: 'bg-amber-100 text-amber-700',
  negotiation: 'bg-orange-100 text-orange-700',
  won: 'bg-green-100 text-green-700',
  lost: 'bg-red-100 text-red-700',
};

const EMPTY_LEAD: Partial<Lead> = {
  name: '', phone: '', email: '', source: 'website', status: 'new',
  interest: '', budget_range: '', notes: '',
};

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<Lead>>(EMPTY_LEAD);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [followUpNote, setFollowUpNote] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [savingFollowUp, setSavingFollowUp] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      const res = await fetch(`/api/admin/leads?${params}`);
      const data = await res.json();
      setLeads(data.leads || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { void load(); }, [load]);

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_LEAD });
    setShowForm(true);
  }

  function openEdit(lead: Lead) {
    setEditingId(lead.id);
    setForm({ ...lead });
    setShowForm(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const url = editingId ? `/api/admin/leads?id=${editingId}` : '/api/admin/leads';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setShowForm(false);
        if (selectedLead && editingId === selectedLead.id) {
          const data = await res.json();
          setSelectedLead(data.lead || null);
        }
        await load();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleAddFollowUp() {
    if (!selectedLead || !followUpNote) return;
    setSavingFollowUp(true);
    try {
      await fetch('/api/admin/followups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead_id: selectedLead.id,
          note: followUpNote,
          scheduled_at: followUpDate || new Date().toISOString(),
        }),
      });
      setFollowUpNote('');
      setFollowUpDate('');
      // Reload lead details
      const res = await fetch(`/api/admin/leads?id=${selectedLead.id}`);
      const data = await res.json();
      setSelectedLead(data.lead || selectedLead);
      await load();
    } finally {
      setSavingFollowUp(false);
    }
  }

  async function updateStatus(leadId: string, status: string) {
    await fetch(`/api/admin/leads?id=${leadId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (selectedLead?.id === leadId) {
      setSelectedLead((l) => l ? { ...l, status } : l);
    }
    await load();
  }

  const filtered = leads.filter((l) => {
    const q = search.toLowerCase();
    return l.name.toLowerCase().includes(q) || l.phone.includes(q) || (l.email || '').toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">CRM Leads</h1>
          <p className="text-sm text-slate-500">{leads.length} leads total</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0097B2] text-white rounded-xl font-semibold text-sm hover:bg-[#007a90] transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Lead
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search leads…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>

      {/* Status pills */}
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((s) => {
          const count = leads.filter((l) => l.status === s).length;
          if (count === 0) return null;
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                statusFilter === s ? STATUS_STYLES[s] : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {s} ({count})
            </button>
          );
        })}
      </div>

      {/* Add/Edit Lead Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-black text-slate-900">{editingId ? 'Edit Lead' : 'Add Lead'}</h2>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Name *</label>
                  <input type="text" value={form.name || ''} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone *</label>
                  <input type="tel" value={form.phone || ''} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input type="email" value={form.email || ''} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Source</label>
                  <select value={form.source || 'website'} onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]">
                    {SOURCES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select value={form.status || 'new'} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]">
                    {STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Interest</label>
                  <input type="text" value={form.interest || ''} onChange={(e) => setForm((f) => ({ ...f, interest: e.target.value }))}
                    placeholder="Pocket Spring, Queen size…"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Budget Range</label>
                  <input type="text" value={form.budget_range || ''} onChange={(e) => setForm((f) => ({ ...f, budget_range: e.target.value }))}
                    placeholder="₹10,000 – ₹20,000"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
                  <textarea rows={2} value={form.notes || ''} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
                </div>
              </div>
            </div>
            <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-slate-100 flex gap-3">
              <button onClick={() => setShowForm(false)} className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 bg-[#0097B2] text-white rounded-xl text-sm font-semibold hover:bg-[#007a90] disabled:opacity-60 flex items-center justify-center gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {saving ? 'Saving…' : 'Save Lead'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lead Detail Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/30" onClick={() => setSelectedLead(null)} />
          <div className="relative w-full max-w-md bg-white shadow-2xl flex flex-col max-h-screen overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="font-black text-slate-900">{selectedLead.name}</h2>
                <p className="text-xs text-slate-500">Lead since {formatDate(selectedLead.created_at)}</p>
              </div>
              <button onClick={() => setSelectedLead(null)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Contact info */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-[#0097B2]" />
                  <a href={`tel:${selectedLead.phone}`} className="text-slate-700 hover:text-[#0097B2]">{selectedLead.phone}</a>
                  <a href={`https://wa.me/91${selectedLead.phone}`} target="_blank" rel="noopener noreferrer"
                    className="ml-auto text-xs text-green-600 hover:underline font-semibold">
                    WhatsApp →
                  </a>
                </div>
                {selectedLead.email && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-[#0097B2]" />
                    <a href={`mailto:${selectedLead.email}`} className="text-slate-700 hover:text-[#0097B2]">{selectedLead.email}</a>
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: 'Source', value: selectedLead.source },
                  { label: 'Interest', value: selectedLead.interest },
                  { label: 'Budget', value: selectedLead.budget_range },
                  { label: 'Notes', value: selectedLead.notes },
                ].filter((f) => f.value).map((f) => (
                  <div key={f.label} className={f.label === 'Notes' ? 'col-span-2' : ''}>
                    <p className="text-xs text-slate-400 font-semibold uppercase">{f.label}</p>
                    <p className="text-slate-700 mt-0.5">{f.value}</p>
                  </div>
                ))}
              </div>

              {/* Status update */}
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase mb-2">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map((s) => (
                    <button
                      key={s}
                      onClick={() => updateStatus(selectedLead.id, s)}
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors capitalize ${
                        selectedLead.status === s
                          ? STATUS_STYLES[s]
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Follow-ups */}
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase mb-3">Follow-Ups</p>
                <div className="space-y-2 mb-4">
                  {(selectedLead.follow_ups || []).length === 0 ? (
                    <p className="text-xs text-slate-400">No follow-ups yet</p>
                  ) : (
                    (selectedLead.follow_ups || []).map((fu) => (
                      <div key={fu.id} className="flex gap-3 p-3 bg-slate-50 rounded-xl">
                        <Calendar className="w-4 h-4 text-[#0097B2] shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm text-slate-700">{fu.note}</p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {formatDate(fu.scheduled_at)}
                            {fu.completed_at && <span className="text-green-600 ml-2">✓ Done</span>}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                {/* Add follow-up */}
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Follow-up note…"
                    value={followUpNote}
                    onChange={(e) => setFollowUpNote(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                  />
                  <div className="flex gap-2">
                    <input
                      type="datetime-local"
                      value={followUpDate}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                      className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                    />
                    <button
                      onClick={handleAddFollowUp}
                      disabled={savingFollowUp || !followUpNote}
                      className="px-3 py-2 bg-[#0097B2] text-white rounded-lg text-sm font-semibold hover:bg-[#007a90] disabled:opacity-60 flex items-center gap-1"
                    >
                      {savingFollowUp ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Edit button */}
              <button
                onClick={() => openEdit(selectedLead)}
                className="w-full py-2.5 border border-[#0097B2] text-[#0097B2] rounded-xl text-sm font-semibold hover:bg-[#0097B2]/10 transition-colors"
              >
                Edit Lead Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-4 border-[#0097B2] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Lead</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Source</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Interest</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Date</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">No leads found</td></tr>
                ) : (
                  filtered.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">{lead.name}</p>
                        <p className="text-xs text-slate-400">{lead.phone}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-600 capitalize">{lead.source}</td>
                      <td className="px-5 py-4 text-slate-600 text-xs">{lead.interest || '—'}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[lead.status] || 'bg-slate-100 text-slate-600'}`}>
                          {lead.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">{formatDate(lead.created_at)}</td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => setSelectedLead(lead)}
                          className="flex items-center gap-1 ml-auto px-3 py-1.5 rounded-lg border border-[#0097B2] text-[#0097B2] text-xs font-semibold hover:bg-[#0097B2] hover:text-white transition-colors"
                        >
                          <MessageSquare className="w-3 h-3" /> Open
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
