import type { Metadata, Viewport } from "next";
import { Anek_Bangla } from "next/font/google";
import Link from "next/link";
import { LabTexProvider } from "@/components/LabTex";
import { Logo } from "@/components/Logo";
import { Nav } from "@/components/Nav";
import { SITE, SUBJECTS } from "@/lib/site";
import { rich } from "@/lib/tex";
import { PAGE, THEME_SCRIPT } from "@/lib/theme";
import "katex/dist/katex.min.css";
import "./globals.css";

const font = Anek_Bangla({ subsets: ["bengali", "latin"], variable: "--font", display: "swap" });

export const metadata: Metadata = {
  title: { default: `${SITE.name} | প্লে থেকে অ্যাডভান্সড`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: { title: SITE.name, description: SITE.description, locale: "bn_BD", type: "website" },
};
export const viewport: Viewport = { themeColor: PAGE.light };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={font.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body>
        <div className="frame">
          <Nav />
          <main><LabTexProvider value={{ pendulum: rich("$T = 2\\pi\\sqrt{\\dfrac{L}{g}}$"), cannon: rich("$R = \\dfrac{v^2 \\sin 2\\theta}{g}$"), wheel: rich("$\\sin^2\\theta + \\cos^2\\theta = 1$"), flat: rich("$\\text{দূরত্ব} = \\text{বেগ} \\times \\text{সময়}$"), partx: rich("$\\left.\\dfrac{\\partial f}{\\partial x}\\right|_{y}$"), party: rich("$\\left.\\dfrac{\\partial f}{\\partial y}\\right|_{x}$"), parttop: rich("$\\dfrac{\\partial f}{\\partial x} = \\dfrac{\\partial f}{\\partial y} = 0$"), wavejoin: rich("$f(t) = b_1 \\sin t + b_2 \\sin 2t + \\cdots$"), wavesplit: rich("$b_k = \\dfrac{1}{\\pi}\\displaystyle\\int_0^{2\\pi} f(t)\\,\\sin kt\\,dt$"), wavesift: rich("$b_k = 0 \\quad (k > K)$"), sigsample: rich("$f_s > 2f$"), siglevel: rich("$\\text{ভুল} \\le \\dfrac{1}{2^b}$"), sigsmooth: rich("$y_n = \\dfrac{1}{M}\\displaystyle\\sum_{|k| \\le r} x_{n+k}$"), lightin: rich("$n_1 \\sin\\theta_1 = n_2 \\sin\\theta_2$"), lightout: rich("$\\sin\\theta_c = \\dfrac{1}{n}$"), lightpipe: rich("$\\theta > \\theta_c$"), gasheat: rich("$PV = nRT \\;\\Rightarrow\\; P \\propto T$"), gaspress: rich("$PV = nRT \\;\\Rightarrow\\; P \\propto \\dfrac{1}{V}$"), gasfloat: rich("$PV = nRT \\;\\Rightarrow\\; V \\propto T$"), doppass: rich("$f^{\\prime} = f\\,\\dfrac{c}{c \\mp v}$"), dopmove: rich("$f^{\\prime} = f\\,\\dfrac{c \\pm v}{c}$"), dopjet: rich("$\\sin\\mu = \\dfrac{c}{v}$"), heatmix: rich("$Q = mc\\,\\Delta T$"), heatmess: rich("$S = k_B \\ln W$"), heatengine: rich("$\\eta = 1 - \\dfrac{T_C}{T_H}$"), thrthrow: rich("$MV = mu$"), thrlift: rich("$F = \\dfrac{\\Delta m}{\\Delta t}\\,u$"), throrbit: rich("$\\Delta v = u \\ln \\dfrac{m_0}{m}$"), fludeep: rich("$P = P_0 + \\rho g h$"), flupress: rich("$\\dfrac{F_1}{A_1} = \\dfrac{F_2}{A_2}$"), flupipe: rich("$P + \\dfrac{1}{2}\\rho v^2 = \\text{ধ্রুব}$"), airdrag: rich("$F = \\dfrac{1}{2}\\rho v^2 C A$"), airfall: rich("$mg = \\dfrac{1}{2}\\rho v^2 C A$"), airkick: rich("$F = \\dfrac{1}{2}\\rho v^2 C_L A$"),
            radiocharge: rich("$F = k\\,\\dfrac{q_1 q_2}{r^2}$"), radiobend: rich("$r = \\dfrac{mv}{qB}$"), radiotalk: rich("$d \\approx \\sqrt{2Rh}$"),
            lensone: rich("$\\dfrac{1}{f} = \\dfrac{1}{v} + \\dfrac{1}{u}$"), lensscope: rich("$M = \\dfrac{f_o}{f_e}$"), lenslaser: rich("$\\theta = \\dfrac{\\lambda}{\\pi w}$"), strpull: rich("$\\sigma = \\dfrac{F}{A}$"), strwing: rich("$\\delta = \\dfrac{WL^3}{8EI}$"), strhole: rich("$\\sigma = \\dfrac{pr}{t}$"),
            quaslits: rich("$\\lambda = \\dfrac{h}{\\sqrt{2mE}}$"), quadots: rich("$E \\propto \\dfrac{1}{L^2}$"), quatunnel: rich("$I \\propto e^{-2\\kappa d}$"), grabend: rich("$\\theta \\approx \\dfrac{4GM}{c^2 b}$"), graclock: rich("$\\dfrac{\\Delta t}{t} \\approx \\dfrac{\\Delta\\Phi}{c^2} - \\dfrac{v^2}{2c^2}$"), grasqueeze: rich("$R_s = \\dfrac{2GM}{c^2}$"), plasplit: rich("$\\dfrac{n_e n_i}{n_0} \\propto T^{3/2} e^{-I/kT}$"), plaengine: rich("$v = \\sqrt{\\dfrac{2qV}{m}}$"), plarace: rich("$\\Delta v = u \\ln \\dfrac{m_0}{m}$"),
            shaketank: rich("$f = \\dfrac{1}{2\\pi}\\sqrt{\\dfrac{k}{m}}$"), shakequake: rich("$\\text{দোল} \\approx \\dfrac{1}{2\\zeta}$"), shakebridge: rich("$N = \\dfrac{8\\pi f \\zeta M}{k}$"),
            frcpush: rich("$a = \\dfrac{F - f}{m}$"), frchit: rich("$m_1u_1 = m_1v_1 + m_2v_2$"), frcegg: rich("$F = \\dfrac{\\Delta p}{\\Delta t}$"), flywing: rich("$L = \\dfrac{1}{2}\\rho v^2 S C_L$"), flyrise: rich("$L \\ge mg$"), flyglide: rich("$\\dfrac{\\text{দূরত্ব}}{\\text{উচ্চতা}} = \\dfrac{L}{D}$"), kinhand: rich("$v = \\dfrac{\\Delta x}{\\Delta t}$"), kingain: rich("$s = ut + \\dfrac{1}{2}at^2$"), kinbrake: rich("$s = v\\,t_0 + \\dfrac{v^2}{2a}$"), magshake: rich("$\\varepsilon = -N\\,\\dfrac{d\\Phi}{dt}$"), magspin: rich("$\\varepsilon = N\\Phi_0\\,\\omega\\sin\\omega t$"), magdrop: rich("$mg = k\\,v$"), timetick: rich("$\\gamma = \\dfrac{1}{\\sqrt{1 - v^2/c^2}}$"), timetwins: rich("$t_0 = \\dfrac{t}{\\gamma}$"), timemuon: rich("$N = N_0\\,e^{-h/\\gamma v\\tau}$"), place: rich("$P = (x,\\ y)$"), dist: rich("$d = \\sqrt{\\Delta x^2 + \\Delta y^2}$"), control: rich("$\\theta'' = -k\\,\\theta - c\\,\\theta'$"), tea: rich("$T' = -k\\,(T - T_{\\text{ঘর}})$"), galton: rich("$\\dbinom{10}{k}\\,p^k (1-p)^{10-k}$"), newton: rich("$x' = \\dfrac{1}{2}\\left(x + \\dfrac{n}{x}\\right)$"), box: rich("$V = x\\,(a-2x)(b-2x)$"), far: rich("$s = \\displaystyle\\int_0^t v\\,dt$"), rate: rich("$a = \\dfrac{dv}{dt}$") }}>{children}</LabTexProvider></main>
          <footer>
            <div>
              <Link href="/" className="logo"><Logo size={36} /></Link>
              <p>প্লে থেকে অ্যাডভান্সড পর্যন্ত বাংলায় বিজ্ঞান ও গণিত। তোমার অগ্রগতি শুধু এই ব্রাউজারেই সেভ থাকে।</p>
            </div>
            <div><h2>বিষয়</h2><ul>{SUBJECTS.map((s) => <li key={s.id}><Link href={`/subjects/${s.id}/`}>{s.name}</Link></li>)}</ul></div>
            <div><h2>শেখা</h2><ul><li><Link href="/courses/">সব কোর্স</Link></li><li><Link href="/courses/?price=free">ফ্রি কোর্স</Link></li><li><Link href="/labs/">ভার্চুয়াল ল্যাব</Link></li><li><Link href="/my/">আমার শেখা</Link></li></ul></div>
          </footer>
        </div>
      </body>
    </html>
  );
}
