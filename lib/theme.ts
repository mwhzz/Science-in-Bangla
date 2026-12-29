export type Theme = "light" | "dark";
export const THEME_KEY = "banglay-biggan-theme";
/** ব্রাউজারের ওপরের বারের রং, globals.css-এর --page এর সঙ্গে মিলিয়ে */
export const PAGE: Record<Theme, string> = { light: "#f4f5f7", dark: "#090b11" };

/** পাতা আঁকার আগেই চলে, তাই ডার্ক মোডে সাদা ঝলক আসে না। আগে বাছা থিম, না থাকলে ডিভাইসের থিম। */
export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t})()`;
