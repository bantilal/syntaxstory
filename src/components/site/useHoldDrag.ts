'use client';
// Press-and-hold drag that works with a mouse and with a finger (the browser's own drag and drop
// does not work on most phones). The dragged item may go anywhere on the screen: it drops into the
// nearest zone, and the page scrolls when the pointer is near the top or bottom.
//
// Use: put `ref={root}` around the list, `data-zone="key"` on every place something can be dropped,
// and `onPointerDown={(e) => start(e, id, label)}` on each item's handle. An element with
// `data-grip` starts dragging at once; other handles need a short press on touch screens.
import { useEffect, useRef, useState } from 'react';
import { nearestZone } from '@/lib/drag';

const HOLD_MS = 280, SLOP = 6, EDGE = 80, SPEED = 14;
export type Drag = { id: string; label: string; x: number; y: number; over: string };

export function useHoldDrag(onDrop: (id: string, zone: string) => void, allowed: (id: string, zone: string) => boolean = () => true) {
  const root = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const stop = useRef<() => void>(() => {});
  const latest = useRef({ onDrop, allowed });
  latest.current = { onDrop, allowed };
  useEffect(() => () => stop.current(), []);

  function start(e: React.PointerEvent, id: string, label: string) {
    const el = e.target as HTMLElement;
    if (e.button !== 0 || el.closest('input, textarea, select')) return; // never steal text selection
    const grip = !!el.closest('[data-grip]'), touch = e.pointerType !== 'mouse';
    const x0 = e.clientX, y0 = e.clientY, pointer = e.pointerId;
    let active = false, x = x0, y = y0, over = '', frame = 0;
    stop.current();

    const find = () => {
      const zones = [...(root.current?.querySelectorAll<HTMLElement>('[data-zone]') ?? [])]
        .filter((z) => latest.current.allowed(id, z.dataset.zone!))
        .map((z) => { const r = z.getBoundingClientRect(); return { key: z.dataset.zone!, left: r.left, top: r.top, right: r.right, bottom: r.bottom }; });
      over = nearestZone(zones, x, y);
      setDrag({ id, label, x, y, over });
    };
    const scroll = () => {
      const by = y < EDGE ? -SPEED : y > window.innerHeight - EDGE ? SPEED : 0;
      if (by) { window.scrollBy(0, by); find(); }
      frame = requestAnimationFrame(scroll);
    };
    const begin = () => {
      if (active) return;
      active = true; window.getSelection()?.removeAllRanges(); navigator.vibrate?.(15);
      find(); frame = requestAnimationFrame(scroll);
    };
    // A finger on a normal handle must rest there first, so swiping still scrolls the page.
    const hold = touch && !grip ? setTimeout(begin, HOLD_MS) : undefined;

    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== pointer) return;
      x = ev.clientX; y = ev.clientY;
      if (active) { find(); return; }
      if (Math.hypot(x - x0, y - y0) <= SLOP) return;
      if (hold) end(); else begin();
    };
    const block = (ev: Event) => { if (active) ev.preventDefault(); };
    const key = (ev: KeyboardEvent) => { if (ev.key === 'Escape') end(); };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== pointer) return;
      const dropped = active && ev.type === 'pointerup';
      if (active) { // the release must not also count as a click on the handle
        const eat = (c: MouseEvent) => { c.stopPropagation(); c.preventDefault(); };
        window.addEventListener('click', eat, true); setTimeout(() => window.removeEventListener('click', eat, true), 60);
      }
      end();
      if (dropped && over) latest.current.onDrop(id, over);
    };
    function end() {
      clearTimeout(hold); cancelAnimationFrame(frame); active = false; setDrag(null);
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      window.removeEventListener('touchmove', block); window.removeEventListener('contextmenu', block); window.removeEventListener('keydown', key);
    }
    stop.current = end;
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    window.addEventListener('touchmove', block, { passive: false }); window.addEventListener('contextmenu', block); window.addEventListener('keydown', key);
  }
  return { root, drag, start };
}
