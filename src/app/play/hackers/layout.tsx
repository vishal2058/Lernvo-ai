import type { Metadata } from "next";
import InstallLobby from "@/components/hackers/InstallLobby";

// The lobby can be put on the home screen as its own app.
export const metadata: Metadata = { title: "Hackers Lobby", manifest: "/hackers/app.webmanifest", icons: { apple: "/hackers/icon-192.png" } };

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
