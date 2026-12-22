import Link from "next/link";
import { Logo } from "./SiteHeader";

export default function Footer() {
  const cols: [string, [string, string][]][] = [
    ["Programs", [["All courses", "/courses"], ["Python", "/courses/python"], ["Machine Learning", "/courses/machine-learning"], ["Generative AI", "/courses/generative-ai"], ["Full Stack Web Development", "/courses/full-stack-web-development"]]],
    ["Platform", [["AI Tutor", "/#ai-tutor"], ["Practice", "/#practice"], ["Projects", "/#projects"], ["Arcade", "/play"], ["Dashboard", "/dashboard"]]],
    ["Company", [["About us", "/#about"], ["For Colleges", "/#business"], ["For Business", "/#business"], ["FAQ", "/#faq"]]],
  ];
  return (
    <footer className="border-t border-[#e7edf8] bg-white">
      <div className="mx-auto grid max-w-[1360px] gap-10 px-[clamp(20px,4.5vw,64px)] py-14 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-[#4a5578]">
            Learn all development with AI. From college to career, one project at a time.
          </p>
          <a href="mailto:hello@lernvoai.com" className="mt-4 inline-block text-[15px] font-semibold text-[#1244f0] hover:underline">hello@lernvoai.com</a>
        </div>
        {cols.map(([h, links]) => (
          <div key={h}>
            <h2 className="text-[15px] font-bold text-[#0b1437]">{h}</h2>
            <ul className="mt-4 space-y-2.5">
              {links.map(([l, href]) => (
                <li key={l}>
                  <Link href={href} className="text-[15px] text-[#4a5578] transition hover:text-[#1244f0]">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[#eef2f9]">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-2 px-[clamp(20px,4.5vw,64px)] py-5 text-sm text-[#4a5578] sm:flex-row">
          <span>© 2026 Lernvo AI. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
