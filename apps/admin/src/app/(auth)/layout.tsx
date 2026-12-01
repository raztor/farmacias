import { APP_NAME } from "@repo/shared";
import type { ReactNode } from "react";

import { BrandMark } from "./_deps";

type AuthLayoutProps = Readonly<{ children: ReactNode }>;

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-12">
      <div className="flex flex-col items-center gap-3">
        <BrandMark size="lg" />
        <div className="flex flex-col items-center gap-1">
          <span className="text-xl font-bold tracking-tight text-foreground">{APP_NAME}</span>
          <span className="text-sm font-medium text-primary">Administración y operación</span>
        </div>
      </div>
      {children}
    </main>
  );
}
