import { Bell, Menu, Search, Upload, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Topbar({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-card/85 px-4 backdrop-blur md:px-6">
      <button
        onClick={onMenu}
        aria-label="Open navigation"
        className="rounded-lg p-2 text-muted-foreground hover:bg-muted lg:hidden"
      >
        <Menu className="size-5" />
      </button>

      <div className="relative hidden min-w-0 flex-1 md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search campaigns, recipients or emails…"
          className="h-10 max-w-md rounded-lg border-border bg-muted/60 pl-9 shadow-none"
        />
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2 md:gap-3">
        <Button size="sm" className="hidden h-9 rounded-lg sm:inline-flex">
          <Upload className="size-4" />
          Upload Excel
        </Button>
        <button className="relative rounded-lg p-2 text-muted-foreground hover:bg-muted">
          <Bell className="size-5" />
          <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive" />
        </button>
        <div className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 hover:bg-muted">
          <div className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            AD
          </div>
          <div className="hidden min-w-0 leading-tight sm:block">
            <p className="truncate text-sm font-semibold">Admin</p>
            <p className="truncate text-[11px] text-muted-foreground">Owner</p>
          </div>
          <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
        </div>
      </div>
    </header>
  );
}
