// Device and accessibility preferences.

/* weather state shared by every shader (plain objects, so three keeps them by reference) */
export const lite = matchMedia('(pointer:coarse)').matches,
  still = matchMedia('(prefers-reduced-motion:reduce)').matches;
