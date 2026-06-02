/** Shared class fragments for form primitives. */

/** Glass input look + 48px minimum touch target on mobile. */
export const controlBase =
  'input-glass min-h-[48px] md:min-h-[44px] disabled:opacity-50 disabled:cursor-not-allowed';

/** Trigger used by popover-style controls (combobox, multiselect, datepicker). */
export const triggerBase =
  'input-glass min-h-[48px] md:min-h-[44px] flex items-center gap-2 text-left cursor-pointer ' +
  'disabled:opacity-50 disabled:cursor-not-allowed';

export const popoverBase =
  'absolute z-50 mt-1 w-full max-h-64 overflow-auto rounded-xl border border-[var(--border-glass)] ' +
  'bg-[#1a1625] shadow-xl py-1 animate-[fade-in_0.12s_ease]';

export const optionBase =
  'px-3 py-2 text-sm cursor-pointer text-[var(--text-primary)] flex items-center gap-2 ' +
  'aria-selected:bg-[var(--bg-glass-hover)]';

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
