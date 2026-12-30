import "server-only";
import type { LabId } from "./site";
import { rich } from "./tex";

/** কোন ল্যাবে কোন ফর্মুলা। ডান দিকের নামগুলোই ল্যাবের ভেতরে <LabTex id>। যে ল্যাবে ফর্মুলা নেই, তার নাম এখানে নেই */
const TEX = {
  pendulum: { pendulum: "T = 2\\pi\\sqrt{\\dfrac{L}{g}}" },
  shake: { shaketank: "f = \\dfrac{1}{2\\pi}\\sqrt{\\dfrac{k}{m}}", shakequake: "\\text{দোল} \\approx \\dfrac{1}{2\\zeta}", shakebridge: "N = \\dfrac{8\\pi f \\zeta M}{k}" },
  stress: { strpull: "\\sigma = \\dfrac{F}{A}", strwing: "\\delta = \\dfrac{WL^3}{8EI}", strhole: "\\sigma = \\dfrac{pr}{t}" },
  cannon: { cannon: "R = \\dfrac{v^2 \\sin 2\\theta}{g}" },
  motion: { kinhand: "v = \\dfrac{\\Delta x}{\\Delta t}", kingain: "s = ut + \\dfrac{1}{2}at^2", kinbrake: "s = v\\,t_0 + \\dfrac{v^2}{2a}" },
  force: { frcpush: "a = \\dfrac{F - f}{m}", frchit: "m_1u_1 = m_1v_1 + m_2v_2", frcegg: "F = \\dfrac{\\Delta p}{\\Delta t}" },
  flight: { flywing: "L = \\dfrac{1}{2}\\rho v^2 S C_L", flyrise: "L \\ge mg", flyglide: "\\dfrac{\\text{দূরত্ব}}{\\text{উচ্চতা}} = \\dfrac{L}{D}" },
  air: { airdrag: "F = \\dfrac{1}{2}\\rho v^2 C A", airfall: "mg = \\dfrac{1}{2}\\rho v^2 C A", airkick: "F = \\dfrac{1}{2}\\rho v^2 C_L A" },
  fluid: { fludeep: "P = P_0 + \\rho g h", flupress: "\\dfrac{F_1}{A_1} = \\dfrac{F_2}{A_2}", flupipe: "P + \\dfrac{1}{2}\\rho v^2 = \\text{ধ্রুব}" },
  thrust: { thrthrow: "MV = mu", thrlift: "F = \\dfrac{\\Delta m}{\\Delta t}\\,u", throrbit: "\\Delta v = u \\ln \\dfrac{m_0}{m}" },
  light: { lightin: "n_1 \\sin\\theta_1 = n_2 \\sin\\theta_2", lightout: "\\sin\\theta_c = \\dfrac{1}{n}", lightpipe: "\\theta > \\theta_c" },
  lens: { lensone: "\\dfrac{1}{f} = \\dfrac{1}{v} + \\dfrac{1}{u}", lensscope: "M = \\dfrac{f_o}{f_e}", lenslaser: "\\theta = \\dfrac{\\lambda}{\\pi w}" },
  doppler: { doppass: "f^{\\prime} = f\\,\\dfrac{c}{c \\mp v}", dopmove: "f^{\\prime} = f\\,\\dfrac{c \\pm v}{c}", dopjet: "\\sin\\mu = \\dfrac{c}{v}" },
  magnet: { magshake: "\\varepsilon = -N\\,\\dfrac{d\\Phi}{dt}", magspin: "\\varepsilon = N\\Phi_0\\,\\omega\\sin\\omega t", magdrop: "mg = k\\,v" },
  radio: { radiocharge: "F = k\\,\\dfrac{q_1 q_2}{r^2}", radiobend: "r = \\dfrac{mv}{qB}", radiotalk: "d \\approx \\sqrt{2Rh}" },
  gas: { gasheat: "PV = nRT \\;\\Rightarrow\\; P \\propto T", gaspress: "PV = nRT \\;\\Rightarrow\\; P \\propto \\dfrac{1}{V}", gasfloat: "PV = nRT \\;\\Rightarrow\\; V \\propto T" },
  heat: { heatmix: "Q = mc\\,\\Delta T", heatmess: "S = k_B \\ln W", heatengine: "\\eta = 1 - \\dfrac{T_C}{T_H}" },
  plasma: { plasplit: "\\dfrac{n_e n_i}{n_0} \\propto T^{3/2} e^{-I/kT}", plaengine: "v = \\sqrt{\\dfrac{2qV}{m}}", plarace: "\\Delta v = u \\ln \\dfrac{m_0}{m}" },
  gravity: { grabend: "\\theta \\approx \\dfrac{4GM}{c^2 b}", graclock: "\\dfrac{\\Delta t}{t} \\approx \\dfrac{\\Delta\\Phi}{c^2} - \\dfrac{v^2}{2c^2}", grasqueeze: "R_s = \\dfrac{2GM}{c^2}" },
  clock: { timetick: "\\gamma = \\dfrac{1}{\\sqrt{1 - v^2/c^2}}", timetwins: "t_0 = \\dfrac{t}{\\gamma}", timemuon: "N = N_0\\,e^{-h/\\gamma v\\tau}" },
  quanta: { quaslits: "\\lambda = \\dfrac{h}{\\sqrt{2mE}}", quadots: "E \\propto \\dfrac{1}{L^2}", quatunnel: "I \\propto e^{-2\\kappa d}" },
  coord: { place: "P = (x,\\ y)", dist: "d = \\sqrt{\\Delta x^2 + \\Delta y^2}" },
  wheel: { wheel: "\\sin^2\\theta + \\cos^2\\theta = 1" },
  fourier: { wavejoin: "f(t) = b_1 \\sin t + b_2 \\sin 2t + \\cdots", wavesplit: "b_k = \\dfrac{1}{\\pi}\\displaystyle\\int_0^{2\\pi} f(t)\\,\\sin kt\\,dt", wavesift: "b_k = 0 \\quad (k > K)" },
  signal: { sigsample: "f_s > 2f", siglevel: "\\text{ভুল} \\le \\dfrac{1}{2^b}", sigsmooth: "y_n = \\dfrac{1}{M}\\displaystyle\\sum_{|k| \\le r} x_{n+k}" },
  rocket: { flat: "\\text{দূরত্ব} = \\text{বেগ} \\times \\text{সময়}", far: "s = \\displaystyle\\int_0^t v\\,dt", rate: "a = \\dfrac{dv}{dt}" },
  box: { box: "V = x\\,(a-2x)(b-2x)" },
  tea: { tea: "T' = -k\\,(T - T_{\\text{ঘর}})" },
  partial: { partx: "\\left.\\dfrac{\\partial f}{\\partial x}\\right|_{y}", party: "\\left.\\dfrac{\\partial f}{\\partial y}\\right|_{x}", parttop: "\\dfrac{\\partial f}{\\partial x} = \\dfrac{\\partial f}{\\partial y} = 0" },
  satellite: { control: "\\theta'' = -k\\,\\theta - c\\,\\theta'" },
  galton: { galton: "\\dbinom{10}{k}\\,p^k (1-p)^{10-k}" },
  newton: { newton: "x' = \\dfrac{1}{2}\\left(x + \\dfrac{n}{x}\\right)" },
} satisfies Partial<Record<LabId, Record<string, string>>>;
const OF: Partial<Record<LabId, Record<string, string>>> = TEX;

type Of<T> = T extends unknown ? keyof T : never;
export type TexId = Of<(typeof TEX)[keyof typeof TEX]>;

/** পাতায় যে ল্যাব আছে, শুধু তার ফর্মুলা। সব পাতায় সব পাঠালে পাতাপ্রতি ৩৩০ কিলোবাইট বাড়ে */
export const labTex = (...ids: (LabId | undefined)[]): Record<string, string> =>
  Object.fromEntries(ids.flatMap((id) => Object.entries((id && OF[id]) ?? {}).map(([k, s]) => [k, rich(`$${s}$`)])));
