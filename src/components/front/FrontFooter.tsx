import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/workshops";
import { Brand } from "./FrontHeader";

export default function FrontFooter() {
  return (
    <footer className="wk-end">
      <div className="wk-wrap">
        <div>
          <Brand />
          <p>AI workshops for colleges and companies. Pune, India.</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/workshops">Workshops</Link>
          <a href="#colleges">For Colleges</a>
          <a href="#companies">For Companies</a>
          <Link href="/courses">Courses</Link>
          <Link href="/login">Login</Link>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </nav>
        <small>© 2026 Lernvo AI</small>
      </div>
    </footer>
  );
}
