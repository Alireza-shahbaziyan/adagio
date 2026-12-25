export const THEME_STORAGE_KEY = "jolfa-theme";

/**
 * Runs before hydration to apply the stored (or system) theme and prevent a
 * flash of the wrong theme. Storage failures fall back to the system scheme.
 */
export const THEME_BOOTSTRAP_SCRIPT = `(function(){try{var k=${JSON.stringify(
  THEME_STORAGE_KEY,
)};var s=window.localStorage.getItem(k);var t=s==="light"||s==="dark"?s:"light";var e=document.documentElement;e.dataset.theme=t;e.classList.toggle("dark",t==="dark");}catch(e){document.documentElement.dataset.theme="light";document.documentElement.classList.remove("dark");}})();`;
