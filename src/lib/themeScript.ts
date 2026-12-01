/** Shared by the server layout (pre-paint script) and the client theme setting. */
export type ThemeChoice = "dark" | "light" | "system";
export const THEME_KEY = "looksmax:theme";

/**
 * Runs before first paint so the saved look applies without a flash.
 * Dark is the default; "light" or "system" (on a light-mode device) switch to the light look.
 */
export const THEME_SCRIPT = `(function(){try{var c=JSON.parse(localStorage.getItem(${JSON.stringify(
  THEME_KEY,
)})||'"dark"');var l=c==="light"||(c==="system"&&matchMedia("(prefers-color-scheme: light)").matches);if(l)document.documentElement.dataset.theme="light";}catch(e){}})();`;
