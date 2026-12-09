import type { ReactNode } from "react";

type PageLayoutProps = {
    title: string;
    children: ReactNode;
    navigation?: ReactNode;
};

export default function PageLayout({
    title,
    children,
    navigation,
}: PageLayoutProps) {
    return (
        <div className="flex flex-col gap-6 p-6">
            <h1>{title}</h1>

            {navigation}

            {children}
        </div>
    );
}