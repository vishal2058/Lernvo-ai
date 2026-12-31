import Link from "next/link";
import { getContent } from "@/lib/content";
import { Brand } from "./FrontHeader";

export default async function FrontFooter({ form }: { form: boolean }) {
  const { COLLEGES, POSTS, SITE } = await getContent();
  const { email, emailPune, phone, address, linkedin, instagram, youtube } = SITE.contact;
  const here = form ? "" : "/";
  return (
    <footer className="wk-end">
      <div className="wk-wrap">
        <div>
          <Brand />
          <p>AI workshops for colleges and companies.{address && ` ${address}.`}</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/about">About</Link>
          <Link href="/workshops">Workshops</Link>
          <a href={`${here}#colleges`}>For Colleges</a>
          <a href={`${here}#companies`}>For Companies</a>
          {COLLEGES.length > 0 && <Link href="/colleges">Our Colleges</Link>}
          <Link href="/courses">Courses</Link>
          {POSTS.length > 0 && <Link href="/blog">Blog</Link>}
          <Link href="/verify">Check a Certificate</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/login">Login</Link>
          {[["LinkedIn", linkedin], ["Instagram", instagram], ["YouTube", youtube]].map(([name, link]) =>
            link ? (
              <a key={name} href={link} target="_blank" rel="noopener">
                {name}
              </a>
            ) : null
          )}
          {phone && <a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>{phone}</a>}
          <a href={`mailto:${email}`}>{email}</a>
          {emailPune && <a href={`mailto:${emailPune}`}>{emailPune}</a>}
        </nav>
        <small>© 2026 Lernvo AI</small>
      </div>
    </footer>
  );
}
