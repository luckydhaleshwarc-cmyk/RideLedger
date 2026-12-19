import { useCallback, useEffect, useMemo, useState } from "react";
import RideForm from "./component/RideForm.jsx";
import RideCard from "./component/RideCard.jsx";

const API_BASE = import.meta.env.VITE_API_URL || "";

async function requestJson(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error("Unable to reach the RideLedger server. Check your connection and retry.");
  }

  const body = await response.text();
  let data = null;
  if (body) {
    try {
      data = JSON.parse(body);
    } catch {
      if (response.ok) throw new Error("The server returned an invalid response.");
    }
  }

  if (!response.ok) {
    throw new Error(data?.error || `The request failed (${response.status}).`);
  }
  return data;
}

function createOwnerToken() {
  return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `rideledger-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getOwnerToken() {
  const key = "rideledger_owner_token";
  try {
    let token = localStorage.getItem(key);
    if (!token) {
      token = createOwnerToken();
      localStorage.setItem(key, token);
    }
    return token;
  } catch {
    return createOwnerToken();
  }
}

export default function App() {
  const ownerToken = useMemo(() => getOwnerToken(), []);
  const [tab, setTab] = useState("mine");
  const [search, setSearch] = useState("");
  const [rides, setRides] = useState([]);
  const [editingRide, setEditingRide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bannerError, setBannerError] = useState("");
  const [formError, setFormError] = useState("");
  const [retryAction, setRetryAction] = useState(null);

  const fetchRides = useCallback(async () => {
    setLoading(true);
    setBannerError("");
    setRetryAction(null);
    try {
      const endpoint =
        tab === "community"
          ? `${API_BASE}/api/rides/public?search=${encodeURIComponent(search)}`
          : `${API_BASE}/api/rides?ownerToken=${encodeURIComponent(ownerToken)}&search=${encodeURIComponent(search)}`;
      const data = await requestJson(endpoint);
      if (!Array.isArray(data)) throw new Error("The server returned an unexpected rides response.");
      setRides(data);
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Unable to load rides. Please retry.");
      setRetryAction({ run: fetchRides });
    } finally {
      setLoading(false);
    }
  }, [ownerToken, search, tab]);

  useEffect(() => {
    fetchRides();
  }, [fetchRides]);

  async function handleSaveRide(payload) {
    setFormError("");
    setBannerError("");
    const url = editingRide ? `${API_BASE}/api/rides/${editingRide._id}` : `${API_BASE}/api/rides`;
    const method = editingRide ? "PATCH" : "POST";
    try {
      await requestJson(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, ownerToken })
      });
      setEditingRide(null);
      await fetchRides();
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to save this ride. Please retry.";
      setFormError(message);
      setBannerError(message);
      setRetryAction({ run: () => handleSaveRide(payload) });
      return false;
    }
  }

  async function handleTogglePublic(ride) {
    setBannerError("");
    try {
      await requestJson(`${API_BASE}/api/rides/${ride._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: !ride.isPublic })
      });
      await fetchRides();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Unable to update this ride. Please retry.");
      setRetryAction({ run: () => handleTogglePublic(ride) });
    }
  }

  async function handleDelete(id) {
    setBannerError("");
    try {
      await requestJson(`${API_BASE}/api/rides/${id}`, { method: "DELETE" });
      await fetchRides();
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : "Unable to delete this ride. Please retry.");
      setRetryAction({ run: () => handleDelete(id) });
    }
  }

  const totalDistance = rides.reduce((sum, r) => sum + (r.distanceKm || 0), 0);
  const totalSpend = rides.reduce(
    (sum, r) => sum + (r.fuelCost || 0) + (r.tollCost || 0) + (r.otherCost || 0),
    0
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">RideLedger</h1>
            <p className="text-sm text-slate-600">
              Route links, expenses, public sharing, and location-linked photo pins
            </p>
          </div>
          <div className="flex rounded-lg border border-slate-200 bg-white p-1">
            <button onClick={() => setTab("mine")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                tab === "mine" ? "bg-slate-900 text-white" : "text-slate-700"
              }`}>
              My Rides
            </button>
            <button onClick={() => setTab("community")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                tab === "community" ? "bg-slate-900 text-white" : "text-slate-700"
              }`}>
              Community Routes
            </button>
          </div>
        </header>

        <section className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-4">
            <p className="text-xs text-slate-500">Rides Shown</p>
            <p className="text-xl font-bold">{rides.length}</p>
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-xs text-slate-500">Total Distance</p>
            <p className="text-xl font-bold">{totalDistance.toFixed(1)} km</p>
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-xs text-slate-500">Total Spend</p>
            <p className="text-xl font-bold">₹{totalSpend.toFixed(0)}</p>
          </div>
        </section>

        {tab === "mine" && (
          <RideForm
            initialRide={editingRide}
            onSubmit={handleSaveRide}
            onCancel={() => { setEditingRide(null); setFormError(""); }}
            error={formError}
          />
        )}

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, origin, destination, or photo spot..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        />

        {bannerError && (
          <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{bannerError}</span>
            <button onClick={() => retryAction?.run()} className="font-semibold underline">Retry</button>
          </div>
        )}

        {loading ? (
          <p className="text-sm text-slate-500">Loading rides...</p>
        ) : rides.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No rides found for this view.
          </div>
        ) : (
          <div className="space-y-4">
            {rides.map((ride) => (
              <RideCard
                key={ride._id}
                ride={ride}
                canManage={tab === "mine"}
                onEdit={setEditingRide}
                onDelete={handleDelete}
                onTogglePublic={handleTogglePublic}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}