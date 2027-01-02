type TimePickerProps = {
    value: string;
    onChange: (value: string) => void;
};

export default function TimePicker({
    value,
    onChange,
}: TimePickerProps) {

    const [hours, minutes] = value.split(":").map(Number);

    function updateTime(newHours: number, newMinutes: number) {
        const formattedHours = String(newHours).padStart(2, "0");
        const formattedMinutes = String(newMinutes).padStart(2, "0");

        onChange(`${formattedHours}:${formattedMinutes}:00`);
    }

    function changeHours(amount: number) {
    const newHours = (hours + amount + 24) % 24;

    updateTime(newHours, minutes);
}

function changeMinutes(amount: number) {
    const newMinutes = (minutes + amount + 60) % 60;

    updateTime(hours, newMinutes);
}

    return (
    <div className="flex items-center justify-center gap-3">

        {/* Hours */}
        <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-secondary">Hours</span>

            <div className="flex flex-col items-center rounded-lg border border-slate-200 px-4 py-2">
                <button
                    type="button"
                    aria-label="Increase hours"
                    onClick={() => changeHours(1)}
                    className="cursor-pointer text-slate-500 hover:text-black"
                >
                    ▲
                </button>

                <span className="text-2xl font-semibold tabular-nums">
                    {String(hours).padStart(2, "0")}
                </span>

                <button
                    type="button"
                    aria-label="Decrease hours"
                    onClick={() => changeHours(-1)}
                    className="cursor-pointer text-slate-500 hover:text-black"
                >
                    ▼
                </button>
            </div>
        </div>

        <span className="mt-5 text-2xl font-semibold">:</span>

        {/* Minutes */}
        <div className="flex flex-col items-center gap-2">
            <span className="text-xs text-secondary">Minutes</span>

            <div className="flex flex-col items-center rounded-lg border border-slate-200 px-4 py-2">
                <button
                    type="button"
                    aria-label="Increase minutes"
                    onClick={() => changeMinutes(1)}
                    className="cursor-pointer text-slate-500 hover:text-black"
                >
                    ▲
                </button>

                <span className="text-2xl font-semibold tabular-nums">
                    {String(minutes).padStart(2, "0")}
                </span>

                <button
                    type="button"
                    aria-label="Decrease minutes"
                    onClick={() => changeMinutes(-1)}
                    className="cursor-pointer text-slate-500 hover:text-black"
                >
                    ▼
                </button>
            </div>
        </div>

    </div>
);
}