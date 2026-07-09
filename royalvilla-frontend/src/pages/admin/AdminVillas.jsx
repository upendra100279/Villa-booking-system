import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { villasApi } from "../../api/client";
import { Pencil, Trash2, Plus, X } from "lucide-react";

const emptyForm = { name: "", details: "", rate: "", sqft: "", occupancy: "", imageUrl: "" };

export default function AdminVillas() {
  const [villas, setVillas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // villa object or "new" or null
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    villasApi.list().then((d) => setVillas(d ?? [])).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openNew = () => {
    setForm(emptyForm);
    setEditing("new");
  };

  const openEdit = (villa) => {
    setForm({
      name: villa.name ?? "",
      details: villa.details ?? "",
      rate: villa.rate ?? "",
      sqft: villa.sqft ?? "",
      occupancy: villa.occupancy ?? "",
      imageUrl: villa.imageUrl ?? "",
    });
    setEditing(villa);
  };

  const closeForm = () => setEditing(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      details: form.details,
      rate: Number(form.rate),
      sqft: Number(form.sqft),
      occupancy: Number(form.occupancy),
      imageUrl: form.imageUrl,
    };
    try {
      if (editing === "new") {
        await villasApi.create(payload);
        toast.success("Villa added.");
      } else {
        await villasApi.update(editing.id, { ...payload, id: editing.id });
        toast.success("Villa updated.");
      }
      closeForm();
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message ?? "Couldn't save the villa.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this villa from the ledger?")) return;
    try {
      await villasApi.remove(id);
      toast.success("Villa removed.");
      load();
    } catch {
      toast.error("Couldn't remove the villa.");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="font-display text-xl text-ink-900">Villas ({villas.length})</h2>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-4 py-2 text-sm text-parchment-50 hover:bg-ink-800"
        >
          <Plus size={15} /> Add villa
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-2xl border border-parchment-300 bg-parchment-50 p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-medium text-ink-900">{editing === "new" ? "New villa" : `Edit: ${editing.name}`}</h3>
            <button type="button" onClick={closeForm} className="text-char-900/40 hover:text-char-900"><X size={18} /></button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} required />
            <Field label="Rate / night ($)" type="number" value={form.rate} onChange={(v) => setForm((f) => ({ ...f, rate: v }))} required />
            <Field label="Square feet" type="number" value={form.sqft} onChange={(v) => setForm((f) => ({ ...f, sqft: v }))} />
            <Field label="Occupancy" type="number" value={form.occupancy} onChange={(v) => setForm((f) => ({ ...f, occupancy: v }))} />
            <Field label="Image URL" value={form.imageUrl} onChange={(v) => setForm((f) => ({ ...f, imageUrl: v }))} className="md:col-span-2" />
            <label className="block text-xs text-char-900/60 md:col-span-2">
              Details
              <textarea
                rows={3}
                value={form.details}
                onChange={(e) => setForm((f) => ({ ...f, details: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-parchment-300 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brass-500"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="mt-5 rounded-full bg-brass-500 px-5 py-2 text-sm text-ink-950 font-medium hover:bg-brass-400 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save villa"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-char-900/50">Loading…</p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-parchment-300">
          <table className="w-full text-sm">
            <thead className="bg-parchment-200 text-char-900/60 text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left px-4 py-3">Name</th>
                <th className="text-left px-4 py-3">Rate</th>
                <th className="text-left px-4 py-3">Sqft</th>
                <th className="text-left px-4 py-3">Occupancy</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {villas.map((v) => (
                <tr key={v.id} className="border-t border-parchment-300 bg-parchment-50">
                  <td className="px-4 py-3 font-medium text-ink-900">{v.name}</td>
                  <td className="px-4 py-3 font-mono">${v.rate}</td>
                  <td className="px-4 py-3">{v.sqft}</td>
                  <td className="px-4 py-3">{v.occupancy}</td>
                  <td className="px-4 py-3 flex justify-end gap-3">
                    <button onClick={() => openEdit(v)} className="text-char-900/50 hover:text-brass-600"><Pencil size={16} /></button>
                    <button onClick={() => handleDelete(v.id)} className="text-char-900/50 hover:text-clay-600"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, type = "text", required, className = "" }) {
  return (
    <label className={`block text-xs text-char-900/60 ${className}`}>
      {label}
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-parchment-300 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brass-500"
      />
    </label>
  );
}
