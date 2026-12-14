export const KEY = "su-theme";

/**
 * Runs before paint (inlined in <head>) so the stored theme applies without a flash.
 * The showcase is dark-first: no stored choice means dark.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem("${KEY}");document.documentElement.dataset.theme=t==="light"?"light":"dark"}catch(e){document.documentElement.dataset.theme="dark"}})()`;

