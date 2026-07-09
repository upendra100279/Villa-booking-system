import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { amenitiesApi, villasApi } from "../../api/client";
import { Pencil, Trash2, Plus, X } from "lucide-react";

const emptyForm = { name: "", description: "", villaId: "" };

export default function AdminAmenities() {
  const [amenities, setAmenities] = useState([]);
  const [villas, setVillas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([amenitiesApi.list(), villasApi.list()])
      .then(([a, v]) => {
        setAmenities(a ?? []);
        setVillas(v ?? []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openNew = () => {
    setForm(emptyForm);
    setEditing("new");
  };

  const openEdit = (a) => {
    setForm({ name: a.name ?? "", description: a.description ?? "", villaId: a.villaId ?? "" });
    setEditing(a);
  };

  const closeForm = () => setEditing(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      description: form.description,
      villaId: Number(form.villaId),
    };
    try {
      if (editing === "new") {
        await amenitiesApi.create(payload);
        toast.success("Amenity added.");
      } else {
        await amenitiesApi.update(editing.id, { ...payload, id: editing.id });
        toast.success("Amenity updated.");
      }
      closeForm();
      load();
    } catch (err) {
      toast.error(err?.response?.data?.message ?? "Couldn't save the amenity.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this amenity?")) return;
    try {
      await amenitiesApi.remove(id);
      toast.success("Amenity removed.");
      load();
    } catch {
      toast.error("Couldn't remove the amenity.");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="font-display text-xl text-ink-900">Amenities ({amenities.length})</h2>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-4 py-2 text-sm text-parchment-50 hover:bg-ink-800"
        >
          <Plus size={15} /> Add amenity
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-2xl border border-parchment-300 bg-parchment-50 p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-medium text-ink-900">{editing === "new" ? "New amenity" : `Edit: ${editing.name}`}</h3>
            <button type="button" onClick={closeForm} className="text-char-900/40 hover:text-char-900"><X size={18} /></button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <label className="block text-xs text-char-900/60">
              Name
              <input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-parchment-300 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brass-500"
              />
            </label>
            <label className="block text-xs text-char-900/60">
              Villa
              <select
                required
                value={form.villaId}
                onChange={(e) => setForm((f) => ({ ...f, villaId: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-parchment-300 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brass-500"
              >
                <option value="">Select a villa…</option>
                {villas.map((v) => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs text-char-900/60 md:col-span-2">
              Description
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-parchment-300 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brass-500"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="mt-5 rounded-full bg-brass-500 px-5 py-2 text-sm text-ink-950 font-medium hover:bg-brass-400 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save amenity"}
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
                <th className="text-left px-4 py-3">Villa</th>
                <th className="text-left px-4 py-3">Description</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {amenities.map((a) => (
                <tr key={a.id} className="border-t border-parchment-300 bg-parchment-50">
                  <td className="px-4 py-3 font-medium text-ink-900">{a.name}</td>
                  <td className="px-4 py-3">{a.villaName ?? villas.find((v) => v.id === a.villaId)?.name}</td>
                  <td className="px-4 py-3 text-char-900/60">{a.description}</td>
                  <td className="px-4 py-3 flex justify-end gap-3">
                    <button onClick={() => openEdit(a)} className="text-char-900/50 hover:text-brass-600"><Pencil size={16} /></button>
                    <button onClick={() => handleDelete(a.id)} className="text-char-900/50 hover:text-clay-600"><Trash2 size={16} /></button>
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
