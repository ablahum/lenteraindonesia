# Dark Mode Fix - Analysis & Implementation

## Problem Identified

Dark mode tidak berfungsi maksimal karena perbedaan default behavior antara original PHP dan Astro implementation.

## Root Causes

### 1. Default Theme Mismatch
**Original PHP:**
```javascript
// Default ke LIGHT mode jika tidak ada preference
if (savedTheme === 'light' || (!savedTheme && !window.matchMedia('(prefers-color-scheme: dark)').matches)) {
  document.documentElement.classList.remove('dark');
}
```

**Astro (Before Fix):**
```javascript
// Default ke system preference (bisa dark)
if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
  document.documentElement.classList.add('dark');
}
```

### 2. CSS Selector Mismatch
**Original behavior:**
- JavaScript adds/removes `dark` class on `<html>` element (`document.documentElement`)
- Tailwind v4 `dark:` variant checks for `.dark` class on root

**Astro global.css (Before Fix):**
```css
body.dark {
  background-color: var(--color-obsidian);
}
```
This targets `body` element with dark class, but script adds dark to `html` element.

## Fixes Applied

### Fix 1: BaseLayout.astro - Flash Prevention Script
**File:** `src/layouts/BaseLayout.astro`

Changed logic to match original PHP behavior (default to light mode):

```javascript
const savedTheme = localStorage.getItem('theme')
if (
  savedTheme === 'light' ||
  (!savedTheme && !window.matchMedia('(prefers-color-scheme: dark)').matches)
) {
  document.documentElement.classList.remove('dark')
} else {
  document.documentElement.classList.add('dark')
}
```

### Fix 2: Theme Store Default
**File:** `src/stores/theme.ts`

Changed default from system preference to explicit light mode:

```typescript
// Before: getSystemTheme() - could return true
// After: false (always default to light)
export const isDarkMode = persistentAtom<boolean>('theme', false, {
  encode: (value) => (value ? 'dark' : 'light'),
  decode: (str) => str === 'dark',
})
```

### Fix 3: CSS Selector Fix
**File:** `src/styles/global.css`

Fixed selector to target `html.dark` instead of `body.dark`:

```css
/* Before */
body.dark {
  background-color: var(--color-obsidian);
  color: rgb(241 245 249);
}

/* After */
:root.dark body,
html.dark body {
  background-color: var(--color-obsidian);
  color: rgb(241 245 249);
}
```

## Behavior After Fix

1. **First visit (no saved preference):** Light mode
2. **System prefers dark:** Light mode (unless user manually toggles)
3. **User clicks toggle:** Saves preference to localStorage
4. **Return visit:** Respects saved preference
5. **No flash:** Inline script prevents FOUC (Flash of Unstyled Content)

## Tailwind v4 Dark Mode

Tailwind v4 automatically uses `class` strategy for dark mode:
- Looks for `.dark` class on root element (`<html>`)
- All `dark:` variants work automatically
- No explicit config needed in Tailwind v4

## Testing

1. Clear localStorage: `localStorage.clear()`
2. Reload page → Should show light mode
3. Click dark mode toggle → Should switch to dark
4. Reload page → Should persist dark mode
5. Click toggle again → Should switch to light
6. No visual flash on page load

## Files Modified

- `src/layouts/BaseLayout.astro` - Flash prevention script
- `src/stores/theme.ts` - Default theme value
- `src/styles/global.css` - CSS selector for dark mode

## Original PHP Reference

Logic migrated from `/home/tama/Downloads/lentera/lenteraindonesia-old/index.php`:
- Lines 34-42: Flash prevention script
- Lines 1175-1180: toggleTheme function
- Line 54: Tailwind config `darkMode: 'class'`
