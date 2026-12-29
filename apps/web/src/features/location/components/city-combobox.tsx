'use client';

import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { pakistanLocations } from '../location-data';

export function CityCombobox({ id, province, value, onChange, required = true, allCities = false }: { id: string; province: string; value: string; onChange: (value: string) => void; required?: boolean; allCities?: boolean }) {
    const listId = `${useId()}-cities`;
    const helpId = `${listId}-help`;
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(-1);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const cities = allCities ? Object.values(pakistanLocations).flat().sort() : pakistanLocations[province] ?? [];
    const normalized = query.trim().toLocaleLowerCase('en');
    const matches = cities.filter(city => city.toLocaleLowerCase('en').includes(normalized));
    const custom = normalized && !cities.some(city => city.toLocaleLowerCase('en') === normalized) ? query.trim() : '';
    const options = [...matches.map(city => ({ value: city, label: city })), ...(custom ? [{ value: custom, label: `Use “${custom}”` }] : [])];

    useEffect(() => { setOpen(false); setQuery(''); setActiveIndex(-1); }, [province]);
    useEffect(() => {
        if (!open) return;
        const outside = (event: PointerEvent) => { if (!containerRef.current?.contains(event.target as Node)) setOpen(false); };
        document.addEventListener('pointerdown', outside);
        return () => document.removeEventListener('pointerdown', outside);
    }, [open]);
    useEffect(() => {
        if (open && activeIndex >= 0) document.getElementById(`${listId}-${activeIndex}`)?.scrollIntoView({ block: 'nearest' });
    }, [open, activeIndex, listId]);

    function choose(city: string) {
        onChange(city);
        setOpen(false);
        setQuery('');
        setActiveIndex(-1);
    }
    function showOptions() { setQuery(''); setActiveIndex(-1); setOpen(true); }
    function keyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (!open) { setQuery(''); setOpen(true); setActiveIndex(event.key === 'ArrowDown' ? 0 : cities.length - 1); }
            else if (options.length) setActiveIndex(index => event.key === 'ArrowDown' ? (index + 1) % options.length : (index <= 0 ? options.length : index) - 1);
        } else if (event.key === 'Enter' && open) {
            event.preventDefault();
            if (activeIndex >= 0 && options[activeIndex]) choose(options[activeIndex]!.value);
            else if (value.trim()) choose(cities.find(city => city.toLocaleLowerCase('en') === value.trim().toLocaleLowerCase('en')) ?? value.trim());
            else setOpen(false);
        } else if (event.key === 'Escape' && open) {
            event.preventDefault(); event.stopPropagation(); setOpen(false); setActiveIndex(-1);
        } else if (event.key === 'Tab') setOpen(false);
    }

    return <div ref={containerRef} data-city-combobox className="relative mt-2 min-w-0">
        <div className="relative">
            <input ref={inputRef} id={id} name="city" required={required} maxLength={120} autoComplete="off" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded={open} aria-controls={listId} aria-activedescendant={open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined} aria-describedby={helpId} value={value} onChange={event => { onChange(event.target.value); setQuery(event.target.value); setActiveIndex(-1); setOpen(true); }} onFocus={showOptions} onBlur={() => setOpen(false)} onKeyDown={keyDown} placeholder="Choose or type a city" className="h-12 w-full min-w-0 rounded-lg border border-[#ddcda9] bg-[#fffdf5] pl-3 pr-12 text-sm text-[#40554a] outline-none transition focus:border-[#b78f58] focus:ring-2 focus:ring-[#f0e3c6]" />
            <button type="button" tabIndex={-1} aria-label={open ? 'Hide city options' : 'Show city options'} aria-controls={listId} aria-expanded={open} onMouseDown={event => event.preventDefault()} onClick={() => { if (open) setOpen(false); else { inputRef.current?.focus(); showOptions(); } }} className="absolute inset-y-0 right-1 flex w-11 items-center justify-center rounded-r-lg text-[#68735e] hover:text-[#255038] focus-visible:outline-2 focus-visible:outline-[#255038]"><ChevronDown aria-hidden="true" className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} /></button>
        </div>
        {open ? <div className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-[#ddcda9] bg-[#fffdf7] shadow-[0_10px_24px_rgba(38,67,47,0.14)]">
            <p className="border-b border-[#eee4cd] px-3 py-2 text-[11px] font-medium text-[#68735e]">{allCities ? 'Cities in Pakistan' : province ? `Cities in ${province}` : 'Choose a province first'}</p>
            <ul id={listId} role="listbox" aria-label={`Cities in ${allCities ? 'Pakistan' : province || 'Pakistan'}`} className="max-h-48 overflow-y-auto py-1">
                {options.map((option, index) => <li id={`${listId}-${index}`} key={option.value} role="option" aria-selected={value.trim().toLocaleLowerCase('en') === option.value.toLocaleLowerCase('en')} onMouseDown={event => event.preventDefault()} onMouseEnter={() => setActiveIndex(index)} onClick={() => choose(option.value)} className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm font-normal ${activeIndex === index ? 'bg-[#edf3e8] text-[#255038]' : 'text-[#40554a] hover:bg-[#f5f1e5]'}`}><span className="min-w-0 break-words">{option.label}</span>{value.trim().toLocaleLowerCase('en') === option.value.toLocaleLowerCase('en') ? <Check aria-hidden="true" className="size-4 shrink-0 text-[#255038]" /> : null}</li>)}
                {!options.length ? <li className="px-3 py-3 text-xs font-normal leading-5 text-[#68735e]">Type your city to add a location that is not listed.</li> : null}
            </ul>
        </div> : null}
        <p id={helpId} className="mt-2 text-xs font-normal leading-5 text-[#68735e]">Choose a listed city or type your own.</p>
    </div>;
}
