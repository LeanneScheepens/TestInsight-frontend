import type { ReactNode } from "react";

interface CardProps {
    title?: string;
    description?: string;
    headerAction?: ReactNode;
    className?: string;
    children: ReactNode;
}

export default function Card({ title, description, headerAction, className = "", children }: CardProps) {

  return (
        <div className={`w-full rounded-card border
                         border-border bg-surface p-6 ${className}`}>

            {(title || description || headerAction) && (
                <div className="flex justify-between items-start gap-4 mb-6">

                    <div>
                        {title && <h2>{title}</h2>}

                        {description && (
                            <p className="mt-2">
                                {description}
                            </p>
                        )}
                    </div>

                    {headerAction && (
                        <div className="shrink-0">
                            {headerAction}
                        </div>
                    )}

                </div>
            )}

            {children}

        </div>
    );
}