const base =
  "inline-flex items-center justify-center gap-2.5 transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const pill = `${base} rounded-full px-6 py-2.5 text-sm font-medium sm:text-base`;
const square = `${base} px-6 py-3 text-xs font-bold uppercase tracking-[0.18em]`;

const light =
  "bg-cream text-accent-foreground enabled:hover:bg-white [a&]:hover:bg-white";
const outline =
  "border border-white/15 enabled:hover:border-white/50 [a&]:hover:border-white/50";

export const primaryButton = `${pill} ${light}`;
export const secondaryButton = `${pill} ${outline} bg-background/60`;
export const squarePrimaryButton = `${square} ${light} shadow-[0_0_28px_rgb(235_229_218/0.35)]`;
export const squareSecondaryButton = `${square} ${outline}`;
