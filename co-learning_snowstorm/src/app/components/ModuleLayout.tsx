import { Outlet } from "react-router";

export function ModuleLayout() {
  return (
    <div className="flex h-dvh min-h-dvh w-full flex-col overflow-hidden bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="flex min-h-14 w-full shrink-0 items-center border-b border-slate-200 bg-white/70 px-4 py-3 backdrop-blur-md md:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <div className="h-3 w-3 shrink-0 rounded-full bg-blue-500 animate-pulse" />
          <span className="truncate text-xs font-semibold uppercase tracking-widest text-slate-600 sm:text-sm">
            KI-Assistent-Dispatcher Prototyp
          </span>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100">
        <Outlet />
      </main>
    </div>
  );
}
