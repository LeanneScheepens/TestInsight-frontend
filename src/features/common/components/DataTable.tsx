import {
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    getPaginationRowModel,
    useReactTable
} from "@tanstack/react-table";

import type { ColumnDef } from "@tanstack/react-table";

interface DataTableProps<T> {
    data: T[];
    columns: ColumnDef<T>[];
    pageSize?: number;
    onRowClick?: (row: T) => void;
}

export default function DataTable<T>({
    data,
    columns,
    pageSize = 10,
    onRowClick,
}: DataTableProps<T>) {

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: {
            pagination: {
                pageIndex: 0,
                pageSize
            }
        }
    });

    const { pageIndex } = table.getState().pagination;
    const totalRows = table.getPrePaginationRowModel().rows.length;

    return (
        <div className="w-full">
            <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full border-collapse text-left whitespace-nowrap">
                    <thead className="bg-background">
                        {table.getHeaderGroups().map(headerGroup => (
                            <tr key={headerGroup.id}>
                                {headerGroup.headers.map(header => (
                                    <th
                                        key={header.id}
                                        className="px-4 py-3 text-small font-semibold uppercase tracking-wide text-secondary border-b border-border"
                                    >
                                        {!header.isPlaceholder && (
                                            <button
                                                className={
                                                    header.column.getCanSort()
                                                        ? "cursor-pointer"
                                                        : "cursor-default"
                                                }
                                                onClick={
                                                    header.column.getToggleSortingHandler()
                                                }
                                                disabled={!header.column.getCanSort()}
                                            >
                                                {flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}

                                                {header.column.getIsSorted() === "asc" && " ↑"}
                                                {header.column.getIsSorted() === "desc" && " ↓"}
                                            </button>
                                        )}
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>

                    <tbody>
                        {table.getRowModel().rows.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={table.getVisibleLeafColumns().length}
                                    className="p-5 text-center text-secondary"
                                >
                                    No results found.
                                </td>
                            </tr>
                        ) : (
                            table.getRowModel().rows.map(row => (
                                <tr
                                    key={row.id}
                                    onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                                    className="border-b border-border last:border-b-0 hover:bg-background transition-colors"
                                >
                                    {row.getVisibleCells().map(cell => (
                                        <td
                                            key={cell.id}
                                            className="px-4 py-5 text-normal text-primary"
                                        >
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext()
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex items-center justify-between pt-4 text-small text-secondary">
                <span>
                    Showing {totalRows === 0 ? 0 : pageIndex * pageSize + 1}
                    –{Math.min((pageIndex + 1) * pageSize, totalRows)}
                    {" of "}{totalRows} results
                </span>

                <div className="flex items-center gap-3">
                    <button
                        className="rounded-md border border-border bg-surface px-3 py-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                        aria-label="Previous page"
                    >
                        ‹
                    </button>

                    <span>
                        Page {totalRows === 0 ? 0 : pageIndex + 1}
                        {" of "}{table.getPageCount()}
                    </span>

                    <button
                        className="rounded-md border border-border bg-surface px-3 py-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                        aria-label="Next page"
                    >
                        ›
                    </button>
                </div>
            </div>
        </div>
    );
}