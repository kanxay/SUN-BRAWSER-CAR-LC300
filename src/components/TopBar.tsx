import { Download, Sun } from 'lucide-react';
import { StudioView } from '../types/browser';

interface TopBarProps {
  activeView: StudioView;
  onSelectView: (view: StudioView) => void;
  onQuickExportZip: () => void;
}

const NAV_ITEMS: { id: StudioView; label: string }[] = [
  { id: 'dual', label: 'ภาพรวมสองจอ' },
  { id: 'phone', label: 'จอมือถือ' },
  { id: 'car', label: 'Android Auto' },
  { id: 'setup', label: 'สร้างไฟล์ APK' },
];

export function TopBar({ activeView, onSelectView, onQuickExportZip }: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07090F]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('dual')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg py-1"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-slate-950">
            <Sun className="h-4 w-4 stroke-[2.5]" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-slate-100">
            Sun Browser
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded ${
                  isActive
                    ? 'text-amber-400'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[13px] h-0.5 bg-amber-500"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onQuickExportZip}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <Download className="h-3.5 w-3.5" />
            <span>ส่งออก .zip ทำ APK</span>
          </button>
        </div>
      </div>

      {/* Mobile View Switcher Row (only visible < md) */}
      <div className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-white/5 px-4 py-2 sun-scroll">
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
