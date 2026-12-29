const BN = "০১২৩৪৫৬৭৮৯";
export const bn = (v: string | number) => String(v).replace(/\d/g, (d) => BN[+d]);
export const num = (v: number) => new Intl.NumberFormat("bn-BD").format(v);
export const taka = (v: number) => (v === 0 ? "ফ্রি" : `৳${num(v)}`);
export const minutes = (m: number) => {
  if (m < 60) return `${bn(m)} মিনিট`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${bn(h)} ঘণ্টা ${bn(r)} মিনিট` : `${bn(h)} ঘণ্টা`;
};
export const date = (ms: number) =>
  new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "long", year: "numeric" }).format(ms);
