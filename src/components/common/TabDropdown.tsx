import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface TabOption<T extends string = string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

interface TabDropdownProps<T extends string = string> {
  options: TabOption<T>[];
  activeTab: T;
  onChange: (tabId: T) => void;
  label?: string;
  className?: string;
}

export function TabDropdown<T extends string = string>({
  options,
  activeTab,
  onChange,
  label = 'Pilih Tampilan / Tab',
  className = '',
}: TabDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentOption = options.find((opt) => opt.id === activeTab) || options[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`relative inline-block w-full sm:w-auto min-w-[220px] ${className}`} ref={dropdownRef}>
      {/* Tombol Utama Dropdown */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 bg-white border border-slate-200/90 rounded-2xl shadow-sm hover:border-[#435B48]/40 hover:bg-slate-50/50 transition-all text-left"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {currentOption?.icon && (
            <span className="text-[#435B48] shrink-0">{currentOption.icon}</span>
          )}
          <span className="text-sm font-bold text-slate-800 truncate">
            {currentOption?.label}
          </span>
          {currentOption?.badge !== undefined && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#435B48]/10 text-[#435B48]">
              {currentOption.badge}
            </span>
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#435B48]' : ''
          }`}
        />
      </button>

      {/* Menu Pilihan Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-1.5 w-full sm:w-72 bg-white rounded-2xl shadow-xl border border-slate-100 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
          {label && (
            <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {label}
            </div>
          )}
          <div className="space-y-1">
            {options.map((opt) => {
              const isSelected = opt.id === activeTab;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onChange(opt.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-[#435B48] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {opt.icon && (
                      <span className={isSelected ? 'text-white' : 'text-[#435B48]'}>
                        {opt.icon}
                      </span>
                    )}
                    <span className="truncate">{opt.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {opt.badge !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                          isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {opt.badge}
                      </span>
                    )}
                    {isSelected && <Check className="h-4 w-4 text-white" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

