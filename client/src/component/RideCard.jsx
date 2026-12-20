import { useState } from "react";

function PhotoWaypoint({ photo }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <figure className="rounded-lg border border-slate-200 overflow-hidden bg-slate-50">
      {imageFailed ? (
        <div
          role="img"
          aria-label={`Image unavailable for ${photo.locationName}`}
          className="flex h-36 items-center justify-center bg-slate-100 px-4 text-center text-sm text-slate-500"
        >
          Image unavailable
        </div>
      ) : (
        <img
          src={photo.url}
          alt={photo.locationName}
          className="h-36 w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      )}
      <figcaption className="p-2.5 text-xs space-y-1">
        <p className="font-semibold text-slate-800">{photo.locationName}</p>
        {photo.caption && <p className="text-slate-600">{photo.caption}</p>}
        {photo.mapsPinUrl && (
          <a href={photo.mapsPinUrl} target="_blank" rel="noreferrer"
            className="inline-block text-blue-600 hover:underline">
            View Exact Pin ↗
          </a>
        )}
      </figcaption>
    </figure>
  );
}

export default function RideCard({ ride, canManage, onEdit, onDelete, onTogglePublic }) {
  const totalCost = (ride.fuelCost || 0) + (ride.tollCost || 0) + (ride.otherCost || 0);
  const costPerKm = ride.distanceKm > 0 ? (totalCost / ride.distanceKm).toFixed(2) : "0.00";

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-slate-900">{ride.title}</h3>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              ride.isPublic ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"
            }`}>
              {ride.isPublic ? "Public" : "Private"}
            </span>
          </div>
          <p className="text-sm text-slate-600">
            {ride.origin} → {ride.destination} · {new Date(ride.rideDate).toLocaleDateString()}
          </p>
        </div>

        <div className="text-right text-sm">
          <p className="font-semibold text-slate-900">{ride.distanceKm} km</p>
          <p className="text-slate-500">₹{totalCost} (₹{costPerKm}/km)</p>
        </div>
      </div>

      {ride.notes && <p className="text-sm text-slate-700">{ride.notes}</p>}

      {ride.mapsUrl && (
        <a href={ride.mapsUrl} target="_blank" rel="noreferrer"
          className="inline-block text-sm font-medium text-blue-600 hover:underline">
          Open Route in Google Maps ↗
        </a>
      )}

      {ride.photos?.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 pt-1">
          {ride.photos.map((photo, i) => <PhotoWaypoint key={`${photo.url}-${i}`} photo={photo} />)}
        </div>
      )}

      {canManage && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
          <button onClick={() => onTogglePublic(ride)}
            className="rounded border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-slate-50">
            Make {ride.isPublic ? "Private" : "Public"}
          </button>
          <button onClick={() => onEdit(ride)}
            className="rounded border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-slate-50">
            Edit
          </button>
          <button onClick={() => onDelete(ride._id)}
            className="rounded border border-red-200 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50">
            Delete
          </button>
        </div>
      )}
    </article>
  );
}