import { useEffect, useRef, useState } from "react";
import { getTestResultDateRange } from "../services/FilterService";
import type { FilterBarProps } from "../types/TestResultFilterTypes";
import type {
  DateRangeFilterProps,
  TestResultDateRange,
} from "../types/TestResultFilterTypes";
import {
  toTimestampDateRange,
  isValidDateRange,
  formatDateTime,
  toLocalDateString,
} from "../utils/dateRangeUtils";
import TimePicker from "./TimePicker";

export function FilterBar({
  applications,
  applicationId,
  onApplicationChange,
  applicationsLoading,
  applicationsError,
  refetchApplications,
  dateFilter,
}: FilterBarProps) {
  const { dateRange, onDateRangeChange } = dateFilter;

  const canReset =
    applicationId !== null || dateRange.from !== "" || dateRange.to !== "";

  function resetFilters() {
    onApplicationChange(null);
    onDateRangeChange({ from: "", to: "" });
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl
                border border-border bg-surface p-3 ">
      <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-5 w-5 text-gray-400"
        >
          <path d="M3 6h18M6 12h12M9 18h6" />
        </svg>
        Filters
      </span>

      <div className="flex min-w-48 items-center gap-2 rounded-xl
                border border-border bg-surface px-3 py-2">

        <label className="flex-1">
          <span className="block text-xs font-semibold uppercase
                         tracking-wide text-secondary">
            System / Application
          </span>

          <select
            className="mt-1 w-full bg-surface text-sm text-primary
                       disabled:cursor-not-allowed disabled:text-muted"
            disabled={applicationsLoading || applicationsError !== null}
            value={
              applicationsLoading || applicationsError !== null
                ? ""
                : applicationId ?? ""
            }
            onChange={(event) => {
              const value = event.currentTarget.value;
              onApplicationChange(value === "" ? null : Number(value));
            }}
          >
            <option value="">
              {applicationsLoading
                ? "Loading applications..."
                : applicationsError !== null
                  ? "Applications unavailable"
                  : "All applications"}
            </option>

            {applications.map((application) => (
              <option key={application.id} value={application.id}>
                {application.name}
              </option>
            ))}
          </select>
        </label>

        {applicationsError !== null && !applicationsLoading && (
          <button
            type="button"
            aria-label="Retry loading applications"
            title="Retry loading applications"
            onClick={refetchApplications}
            className="shrink-0 rounded-lg p-2 text-secondary
                       hover:bg-blue-50 cursor-pointer"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M20 11a8 8 0 1 0-2 6" />
              <path d="M20 4v7h-7" />
            </svg>
          </button>
        )}
      </div>

      <DateRangeButton {...dateFilter} applicationId={applicationId} />

      <button
        type="button"
        className="ml-auto text-sm font-medium text-slate-600 disabled:text-slate-400"
        disabled={!canReset}
        onClick={resetFilters}
      >
        Reset filters
      </button>
    </div>
  );
}

function DateRangeButton({
  dateRange,
  onDateRangeChange,
  applicationId,
}: DateRangeFilterProps & { applicationId: number | null }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [month, setMonth] = useState(() => new Date());
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [startTime, setStartTime] = useState("00:00:00");
  const [endTime, setEndTime] = useState("23:59:59");
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  const [selectedTime, setSelectedTime] = useState("00:00:00");
  const [availableDateRange, setAvailableDateRange] =
    useState<TestResultDateRange | null>(null);
  const [dateRangeError, setDateRangeError] = useState(false);
  const [validationError, setValidationError] =
    useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    let ignore = false;
    setAvailableDateRange(null);
    setDateRangeError(false);

    getTestResultDateRange(applicationId)
      .then((range) => {
        if (!ignore) setAvailableDateRange(range);
      })
      .catch(() => {
        if (!ignore) setDateRangeError(true);
      });

    return () => {
      ignore = true;
    };
  }, [isOpen, applicationId]);

  const { from, to } = dateRange;
  const localFrom = toLocalDateString(from);
  const localTo = toLocalDateString(to);
  const hasRange = from !== "" && to !== "";

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1);
  const emptyCells = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  function closeCalendar() {
    setIsOpen(false);
    setIsTimePickerOpen(false);
    setStartDate(null);
    setEndDate(null);
    setStartTime("00:00:00");
    setEndTime("23:59:59");
    setSelectedTime("00:00:00");
    setValidationError(null);

    buttonRef.current?.focus();
  }
  function selectToday() {
    const now = new Date();
    const start = new Date(now);

    start.setHours(0, 0, 0, 0);

    onDateRangeChange({
      from: start.toISOString(),
      to: now.toISOString(),
    });

    closeCalendar();
  }

  function selectDate(date: string) {
    if (startDate === null || endDate !== null) {
      setStartDate(date);
      setEndDate(null);
      setSelectedTime("00:00:00");
    } else {
      setEndDate(date);
      setSelectedTime("23:59:59");
    }

    setIsTimePickerOpen(true);
  }
  function cancelTimeSelection() {
    setIsTimePickerOpen(false);

    if (endDate !== null) {
      setEndDate(null);
    } else {
      setStartDate(null);
    }
  }

  function confirmTimeSelection() {
    if (startDate === null || selectedTime === "") {
      return;
    }

    setValidationError(null);

    if (endDate === null) {
      setStartTime(selectedTime);
      setIsTimePickerOpen(false);
      return;
    }

    const selectedRange = {
      from: `${startDate}T${startTime}`,
      to: `${endDate}T${selectedTime}`,
    };

    if (!isValidDateRange(selectedRange)) {
      setValidationError(
        "The end date and time must be after the start date and time."
      );
      return;
    }

    const timestampRange = toTimestampDateRange(selectedRange);

    setEndTime(selectedTime);
    setIsTimePickerOpen(false);

    onDateRangeChange(timestampRange);

    closeCalendar();
  }
  return (
    <div
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          closeCalendar();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        onClick={() => (isOpen ? closeCalendar() : setIsOpen(true))}
        className="flex min-w-48 items-center gap-3 rounded-xl border border-slate-200
                   bg-white px-3 py-2 text-left hover:bg-slate-50"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 shrink-0 text-slate-600"
        >
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>


        <span>
          <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Date / Date range
          </span>
          <span className="mt-1 block text-sm text-slate-900">
            {hasRange
              ? `${formatDateTime(from)} – ${formatDateTime(to)}`
              : "Select date range"}
          </span>
        </span>

        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="ml-auto h-4 w-4 shrink-0 text-slate-500"
        >
          <path d="m6 8 4 4 4-4" />
        </svg>
      </button>

      {isOpen && (
        <div
          className="absolute left-0 top-full z-20 mt-2 w-72 rounded-xl
                     border border-slate-200 bg-white p-3 shadow-lg"
        >
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              className="rounded px-2 py-1 hover:bg-slate-100"
              onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}
            >
              ‹
            </button>
            <span className="text-sm font-semibold text-slate-900">
              {month.toLocaleDateString("en-GB", {
                month: "long",
                year: "numeric",
              })}
            </span>
            <button
              type="button"
              aria-label="Next month"
              className="rounded px-2 py-1 hover:bg-slate-100"
              onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}
            >
              ›
            </button>
          </div>


          {dateRangeError ? (
            <p role="alert">Could not load available dates.</p>
          ) : availableDateRange === null ? (
            <p>Loading available dates...</p>
          ) : availableDateRange.minDate && availableDateRange.maxDate ? (
            <p>
              Available: {availableDateRange.minDate} –{" "}
              {availableDateRange.maxDate}
            </p>
          ) : (
            <p>No test results available.</p>
          )}

          <p aria-live="polite" className="mb-3 text-xs text-slate-500">
            {startDate ? "Select an end date" : "Select a start date"}
          </p>

          <button
            type="button"
            onClick={selectToday}
            className="mx-auto mb-2 block text-xs font-medium
               text-black hover:underline cursor-pointer"
          >
            Today
          </button>

          <div className="grid grid-cols-7 gap-1 text-center text-sm">


            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
              <span key={day} className="text-xs text-slate-500">
                {day}
              </span>
            ))}


            {Array.from({ length: emptyCells }, (_, index) => (
              <span key={`empty-${index}`} aria-hidden="true" />
            ))}

            {Array.from({ length: daysInMonth }, (_, index) => {
              const day = index + 1;
              const monthNumber = String(monthIndex + 1).padStart(2, "0");
              const dayNumber = String(day).padStart(2, "0");
              const date = `${year}-${monthNumber}-${dayNumber}`;
              const now = new Date();

              const isToday =
                year === now.getFullYear() &&
                monthIndex === now.getMonth() &&
                day === now.getDate();

              const isSelected =
                startDate !== null
                  ? date === startDate || date === endDate
                  : hasRange && (date === localFrom || date === localTo);

              const isInRange =
                startDate !== null
                  ? endDate !== null && date > startDate && date < endDate
                  : hasRange && date > localFrom && date < localTo;

              return (
                <button
                  key={date}
                  type="button"
                  aria-label={date}
                  aria-pressed={isSelected}
                  onClick={() => selectDate(date)}
                  className={`h-8 rounded ${isSelected
                    ? "bg-slate-900 text-white"
                    : isToday
                      ? "bg-gray-200 text-slate-900"
                      : isInRange
                        ? "bg-slate-100 text-slate-900"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
          {isTimePickerOpen && (
            <div className="absolute inset-0 z-30 flex items-center
                    justify-center rounded-xl bg-black/20">

              <div className="w-60 rounded-xl bg-white p-4 shadow-lg">

                <h3 className="mb-3 text-center text-sm font-semibold">
                  {endDate === null
                    ? "Select start time"
                    : "Select end time"}
                </h3>

                <TimePicker
                  value={selectedTime}
                  onChange={setSelectedTime}
                />
                <p className="mt-2 text-center text-xs text-slate-500">
                  Local time ({Intl.DateTimeFormat().resolvedOptions().timeZone})
                </p>
                {validationError && (
                  <p
                    role="alert"
                    className="mt-2 text-xs text-red-600"
                  >
                    {validationError}
                  </p>
                )}
                <div className="mt-4 flex justify-between gap-2">
                  <button
                    type="button"
                    onClick={cancelTimeSelection}
                    className="rounded-lg border border-slate-200
                   px-3 py-2 text-sm hover:bg-slate-100"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={confirmTimeSelection}
                    className="rounded-lg bg-slate-900 px-3 py-2
                   text-sm text-white hover:bg-slate-700"
                  >
                    Confirm
                  </button>
                </div>

              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}