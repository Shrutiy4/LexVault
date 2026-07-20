import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Standard shadcn-style className combinator: clsx for conditional classes,
// tailwind-merge to resolve conflicting Tailwind utilities (e.g. "p-2 p-4" -> "p-4").
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
