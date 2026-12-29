import { Plus, Search, Trash2, X } from 'lucide-react';
import { formatShortDate } from '../lib/storage';
import type { SavedDecision } from '../types/decision';

interface SidebarProps {
  decisions: SavedDecision[];
  activeId: string | null;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  decisions,
  activeId,
  searchQuery,
  onSearchChange,
  onSelect,
  onNew,
  onDelete,
  isOpenMobile,
  onCloseMobile,
}: SidebarProps) {
  const filtered = decisions.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.analysis.title.toLowerCase().includes(q) ||
      item.input.question.toLowerCase().includes(q)
    );
  });

  const content = (
    <div className="flex h-full flex-col bg-[#FFFFFF] border-r border-[#E2E6EC]">
      <div className="flex items-center justify-between px-5 h-14 border-b border-[#E2E6EC] shrink-0">
        <button
          type="button"
          onClick={() => {
            onNew();
            onCloseMobile();
          }}
          className="font-display text-[19px] font-medium tracking-[-0.015em] text-[#14181F] whitespace-nowrap shrink-0 cursor-pointer"
        >
          The Tie Breaker
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md text-[#525E70] hover:bg-[#F1F3F6] hover:text-[#14181F]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-4 space-y-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            onNew();
            onCloseMobile();
          }}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#172D4B] cursor-pointer whitespace-nowrap"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>New Decision</span>
        </button>

        {decisions.length > 0 && (
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6A7585]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search decisions"
              aria-label="Search saved decisions"
              className="w-full rounded-lg border border-[#E2E6EC] bg-[#F7F8FA] pl-8.5 pr-3 py-2 text-[13px] text-[#14181F] placeholder:text-[#6A7585] transition-colors focus:bg-white focus:border-[#1E3A5F]"
            />
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-6">
        <div className="px-2 pb-2 text-[12px] font-medium text-[#6A7585]">
          Saved Decisions
        </div>

        {decisions.length === 0 ? (
          <p className="px-2 py-3 text-[13px] leading-relaxed text-[#6A7585]">
            Decisions you analyze are saved here on this device so you can revisit or adjust weights later.
          </p>
        ) : filtered.length === 0 ? (
          <p className="px-2 py-3 text-[13px] text-[#6A7585]">
            No decisions match &ldquo;{searchQuery}&rdquo;.
          </p>
        ) : (
          <ul className="space-y-0.5">
            {filtered.map((item) => {
              const isActive = item.id === activeId;
              return (
                <li key={item.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(item.id);
                      onCloseMobile();
                    }}
                    className={`w-full rounded-lg px-2.5 py-2.5 pr-9 text-left transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-[#F1F3F6] text-[#14181F]'
                        : 'text-[#4C5868] hover:bg-[#F7F8FA] hover:text-[#14181F]'
                    }`}
                  >
                    <div className="truncate text-[13.5px] font-medium leading-snug text-[#14181F]">
                      {item.analysis.title}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-[12px] text-[#6A7585] tabular-nums">
                      <span>{item.analysis.options.length} options</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDate(item.updatedAt)}</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                    aria-label={`Delete ${item.analysis.title}`}
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-md text-[#6A7585] opacity-0 transition-opacity hover:bg-[#E2E6EC]/70 hover:text-[#9B2C2C] group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="no-print hidden lg:block lg:w-[264px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {content}
      </aside>

      {isOpenMobile && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#14181F]/30"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-[280px] max-w-[85vw]">{content}</div>
        </div>
      )}
    </>
  );
}
