import { useState, useEffect } from "react";

const EMPTY_PHOTO = { url: "", locationName: "", mapsPinUrl: "", caption: "" };

const EMPTY_FORM = {
  title: "",
  origin: "",
  destination: "",
  mapsUrl: "",
  distanceKm: "",
  fuelCost: "0",
  tollCost: "0",
  otherCost: "0",
  rideDate: new Date().toISOString().slice(0, 10),
  notes: "",
  isPublic: false,
  photos: []
};

export default function RideForm({ initialRide, onSubmit, onCancel, error }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [photoDraft, setPhotoDraft] = useState(EMPTY_PHOTO);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialRide) {
      setForm({
        ...EMPTY_FORM,
        ...initialRide,
        distanceKm: String(initialRide.distanceKm ?? ""),
        fuelCost: String(initialRide.fuelCost ?? 0),
        tollCost: String(initialRide.tollCost ?? 0),
        otherCost: String(initialRide.otherCost ?? 0),
        rideDate: initialRide.rideDate
          ? new Date(initialRide.rideDate).toISOString().slice(0, 10)
          : EMPTY_FORM.rideDate,
        photos: initialRide.photos || []
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [initialRide]);

  function addWaypoint() {
    if (!photoDraft.url.trim() || !photoDraft.locationName.trim()) return;
    setForm((prev) => ({ ...prev, photos: [...prev.photos, { ...photoDraft }] }));
    setPhotoDraft(EMPTY_PHOTO);
  }

  function removeWaypoint(index) {
    setForm((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const saved = await onSubmit({
        ...form,
        distanceKm: Number(form.distanceKm),
        fuelCost: Number(form.fuelCost || 0),
        tollCost: Number(form.tollCost || 0),
        otherCost: Number(form.otherCost || 0)
      });
      if (saved && !initialRide) setForm(EMPTY_FORM);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          {initialRide ? "Edit Ride" : "Log a New Ride"}
        </h2>
        {initialRide && (
          <button type="button" onClick={onCancel} className="text-sm text-slate-500 hover:underline">
            Cancel Edit
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <label htmlFor="ride-title" className="space-y-1 text-sm font-medium text-slate-700">
          Ride Title
          <input id="ride-title" required placeholder="e.g., Hinjawadi to Lavasa" value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal" />
        </label>
        <label htmlFor="ride-origin" className="space-y-1 text-sm font-medium text-slate-700">
          Origin
          <input id="ride-origin" required placeholder="Starting point" value={form.origin}
            onChange={(e) => setForm({ ...form, origin: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal" />
        </label>
        <label htmlFor="ride-destination" className="space-y-1 text-sm font-medium text-slate-700">
          Destination
          <input id="ride-destination" required placeholder="End point" value={form.destination}
            onChange={(e) => setForm({ ...form, destination: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal" />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label htmlFor="ride-distance" className="space-y-1 text-sm font-medium text-slate-700">
          Distance (km)
          <input id="ride-distance" required type="number" step="0.1" min="0.1" value={form.distanceKm}
            onChange={(e) => setForm({ ...form, distanceKm: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal" />
        </label>
        <label htmlFor="ride-fuel-cost" className="space-y-1 text-sm font-medium text-slate-700">
          Fuel Cost (₹)
          <input id="ride-fuel-cost" type="number" min="0" value={form.fuelCost}
            onChange={(e) => setForm({ ...form, fuelCost: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal" />
        </label>
        <label htmlFor="ride-toll-cost" className="space-y-1 text-sm font-medium text-slate-700">
          Toll Cost (₹)
          <input id="ride-toll-cost" type="number" min="0" value={form.tollCost}
            onChange={(e) => setForm({ ...form, tollCost: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal" />
        </label>
        <label htmlFor="ride-other-cost" className="space-y-1 text-sm font-medium text-slate-700">
          Other Cost (₹)
          <input id="ride-other-cost" type="number" min="0" value={form.otherCost}
            onChange={(e) => setForm({ ...form, otherCost: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal" />
        </label>
        <label htmlFor="ride-date" className="space-y-1 text-sm font-medium text-slate-700">
          Ride Date
          <input id="ride-date" type="date" value={form.rideDate}
            onChange={(e) => setForm({ ...form, rideDate: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal" />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label htmlFor="ride-maps-url" className="space-y-1 text-sm font-medium text-slate-700">
          Route Map URL <span className="font-normal text-slate-500">(optional)</span>
          <input id="ride-maps-url" type="url" placeholder="https://..." value={form.mapsUrl}
            onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal" />
        </label>
        <label htmlFor="ride-notes" className="space-y-1 text-sm font-medium text-slate-700">
          Notes <span className="font-normal text-slate-500">(optional)</span>
          <input id="ride-notes" placeholder="Road condition, traffic, bike" value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal" />
        </label>
      </div>

      <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          Location-Linked Photo Waypoints
        </p>
        <p id="photo-waypoint-help" className="text-xs text-slate-600">
          Add an image URL and the spot name; map pin and caption are optional.
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label htmlFor="photo-url" className="space-y-1 text-sm font-medium text-slate-700">
            Image URL
            <input id="photo-url" type="url" placeholder="https://..." value={photoDraft.url}
              onChange={(e) => setPhotoDraft({ ...photoDraft, url: e.target.value })}
              className="w-full rounded border border-slate-300 bg-white px-2.5 py-2 text-sm font-normal" />
          </label>
          <label htmlFor="photo-location" className="space-y-1 text-sm font-medium text-slate-700">
            Exact Spot
            <input id="photo-location" placeholder="e.g., Mulshi Dam" value={photoDraft.locationName}
              onChange={(e) => setPhotoDraft({ ...photoDraft, locationName: e.target.value })}
              className="w-full rounded border border-slate-300 bg-white px-2.5 py-2 text-sm font-normal" />
          </label>
          <label htmlFor="photo-map-pin" className="space-y-1 text-sm font-medium text-slate-700">
            Map Pin URL <span className="font-normal text-slate-500">(optional)</span>
            <input id="photo-map-pin" type="url" placeholder="https://..." value={photoDraft.mapsPinUrl}
              onChange={(e) => setPhotoDraft({ ...photoDraft, mapsPinUrl: e.target.value })}
              className="w-full rounded border border-slate-300 bg-white px-2.5 py-2 text-sm font-normal" />
          </label>
          <label htmlFor="photo-caption" className="space-y-1 text-sm font-medium text-slate-700">
            Caption <span className="font-normal text-slate-500">(optional)</span>
            <input id="photo-caption" placeholder="A short description" value={photoDraft.caption}
              onChange={(e) => setPhotoDraft({ ...photoDraft, caption: e.target.value })}
              className="w-full rounded border border-slate-300 bg-white px-2.5 py-2 text-sm font-normal" />
          </label>
          <button type="button" onClick={addWaypoint}
            className="self-end rounded bg-slate-800 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800 sm:col-span-2 lg:col-span-4">
            + Add Photo Pin
          </button>
        </div>

        {form.photos.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {form.photos.map((p, idx) => (
              <span key={idx} className="inline-flex items-center gap-2 rounded-full bg-white border px-3 py-1 text-xs">
                {p.locationName}
                <button type="button" onClick={() => removeWaypoint(idx)}
                  aria-label={`Remove photo waypoint at ${p.locationName}`}
                  className="text-red-600 font-bold">
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label htmlFor="ride-is-public" className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input id="ride-is-public" type="checkbox" checked={form.isPublic}
            onChange={(e) => setForm({ ...form, isPublic: e.target.checked })} />
          Share publicly in Community Routes
        </label>
        <button disabled={submitting} type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {submitting ? "Saving..." : initialRide ? "Update Ride" : "Save Ride"}
        </button>
      </div>
    </form>
  );
}