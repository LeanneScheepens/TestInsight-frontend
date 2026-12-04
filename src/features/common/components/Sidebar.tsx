import { useState } from "react";
import { NavLink } from "react-router-dom";

const menuItems = [
    {
        to: "/dashboard",
        label: "Dashboard",
        icon: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    },
    {
        to: "/test-results",
        label: "Test Results",
        icon: "M8 5h13 M8 12h13 M8 19h13 M3 5h1 M3 12h1 M3 19h1",
    },
];

export default function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <aside
            className={`sticky top-0 h-screen shrink-0 self-start bg-[#05091a] text-white ${
                collapsed ? "w-16" : "w-64"
            }`}
        >
            <div
                className={`flex h-20 items-center border-b border-white/10 ${
                    collapsed ? "justify-center" : "justify-between px-6"
                }`}
            >
                {!collapsed && (
                    <span className="text-xl font-bold">
                        Sogeti<span className="text-blue-400">.</span>
                    </span>
                )}

                <button
                    type="button"
                    aria-label={collapsed ? "Expand menu" : "Collapse menu"}
                    aria-expanded={!collapsed}
                    aria-controls="main-navigation"
                    onClick={() => setCollapsed(!collapsed)}
                    className="rounded-md p-2 text-slate-300 hover:bg-white/10"
                >
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className={`h-4 w-4 ${collapsed ? "rotate-180" : ""}`}
                    >
                        <path d="m15 6-6 6 6 6" />
                    </svg>
                </button>
            </div>

            <nav id="main-navigation" aria-label="Main navigation" className="space-y-2 px-3 py-6">
                {menuItems.map(({ to, label, icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        aria-label={label}
                        title={collapsed ? label : undefined}
                        className={({ isActive }) =>
                            `flex h-12 items-center rounded-xl text-sm font-semibold ${
                                collapsed ? "justify-center" : "gap-3 px-4"
                            } ${
                                isActive
                                    ? "bg-blue-700 text-white"
                                    : "text-slate-400 hover:bg-white/10 hover:text-white"
                            }`
                        }
                    >
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4 shrink-0"
                        >
                            <path d={icon} />
                        </svg>
                        {!collapsed && <span>{label}</span>}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}