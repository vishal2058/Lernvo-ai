import { SiteData } from "@/components/site/SiteData";
import { getContent } from "@/lib/content";
import SiteHeader from "@/components/home/SiteHeader";
import { Footer } from "@/components/home/Sections2";

/** Header + footer for pages other than the home page, in the home page's theme. */
export default async function PageShell({ children }: { children: React.ReactNode }) {
  const { forBrowser } = await getContent();
  return (
    <SiteData {...forBrowser}>
    <div className="hp relative flex min-h-dvh flex-1 flex-col overflow-x-clip bg-[#f7faff] text-[#0b1437]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[520px]">
        <div className="hp-topwash absolute inset-0 bg-gradient-to-b from-white to-[#f7faff]" />
        <div className="hp-blob-a absolute right-[-10%] top-0 h-[420px] w-[60%] rounded-full bg-[#dbeafd] opacity-60 blur-3xl" />
      </div>
      <SiteHeader home={false} />
      <main className="relative z-10 flex-1">{children}</main>
      <Footer />
    </div>
    </SiteData>
  );
}

export function CourseIcon({ icon, image, short, size = 56 }: { icon?: string; image?: string; short: string; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-2xl bg-white shadow-[0_10px_24px_-14px_rgba(22,90,200,0.6)] ring-1 ring-[#e7edf8]"
      style={{ width: size, height: size }}
    >
      {icon ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/courses/${icon}.svg`} alt="" width={size * 0.56} height={size * 0.56} loading="lazy" />
      ) : image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" width={size} height={size} loading="lazy" className="h-full w-full rounded-2xl object-cover" />
      ) : (
        <b className="text-[15px] font-extrabold text-[#1a7cf5]">{short}</b>
      )}
    </span>
  );
}
