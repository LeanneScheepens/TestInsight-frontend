import type {ApplicationBarProps} from "../types/FilterBarProps";

export function FilterBar({
    applications,
    applicationId,
    onApplicationChange
}: ApplicationBarProps) {
    return ( 
        <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">
            <svg 
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-5 h-5 text-gray-400"
            >
                <path d="M3 6h18M6 12h12M9 18h6" />
            </svg>
            Filters 
            </span>
 <label className="min-w-48 rounded-xl border border-slate-200 px-3 py-2">
        <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
          System / Application
        </span>
        <select
          className="mt-1 w-full bg-white text-sm text-slate-900"
          value={applicationId ?? ""}
          onChange={(event) => {
            const value = event.currentTarget.value;
            onApplicationChange(value === "" ? null : Number(value));
          }}
        >
          <option value="">All applications</option>
          {applications.map((application) => (
            <option key={application.id} value={application.id}>
              {application.name}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        className="ml-auto text-sm font-medium text-slate-600 disabled:text-slate-400"
        disabled={applicationId === null}
        onClick={() => onApplicationChange(null)}
      >
        Reset filters
      </button>
    </div>
  );
}