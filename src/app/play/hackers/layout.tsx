import type { Metadata } from "next";
import InstallLobby from "@/components/hackers/InstallLobby";

// The lobby can be put on the home screen as its own app.
export const metadata: Metadata = {
  title: "Python Apocalypse – Learn Python by Escaping Zombies",
  description:
    "A free 3D game that teaches Python. Write real code to open 100 prison doors before the zombies reach you, from print() to data structures and algorithms.",
  alternates: { canonical: "/play/hackers" },
  manifest: "/hackers/app.webmanifest",
  icons: { apple: "/hackers/icon-192.png" },
};

// The browser can offer the install before the page is ready, so the offer is kept here until then.
const KEEP = `addEventListener("beforeinstallprompt",function(e){if(location.search.indexOf("install")>-1){e.preventDefault();window.lobbyInstall=e;dispatchEvent(new Event("lobby-install"))}})`;

export default function HackersLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: KEEP }} />
      {children}
      <InstallLobby />
    </>
  );
}
