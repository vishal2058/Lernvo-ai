"use client";

import { useState, useSyncExternalStore } from "react";

type Offer = Event & { prompt: () => Promise<unknown>; userChoice: Promise<{ outcome: string }> };
declare global {
  interface Window {
    lobbyInstall?: Offer;
  }
}
const onOffer = (cb: () => void) => {
  window.addEventListener("lobby-install", cb);
  return () => window.removeEventListener("lobby-install", cb);
};
const never = () => () => {};

/** Opened from the dashboard with ?install: puts the lobby on the home screen, or says how. */
export default function InstallLobby() {
  const asked = useSyncExternalStore(never, () => new URLSearchParams(location.search).has("install") && !matchMedia("(display-mode: standalone)").matches, () => false);
  const offer = useSyncExternalStore(onOffer, () => window.lobbyInstall, () => undefined);
  const [closed, setClosed] = useState(false);
  if (!asked || closed) return null;
  const apple = /iPhone|iPad/.test(navigator.userAgent);
  const install = async () => {
    if (!offer) return;
    await offer.prompt();
    if ((await offer.userChoice).outcome === "accepted") setClosed(true);
  };
  return (
    <div role="dialog" aria-label="Install Hackers Lobby" className="fixed inset-x-3 bottom-4 z-[80] mx-auto max-w-md rounded-3xl border border-[#35d6ff] bg-[#071029] p-5 text-[#cfe4ff] shadow-[0_0_40px_-6px_#0090ff]">
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hackers/icon-192.png" alt="" width={64} height={64} className="rounded-2xl" />
        <div>
          <h2 className="text-xl font-extrabold text-white">Hackers Lobby</h2>
          <p className="text-[15px]">{offer ? "Put it on your home screen and play full screen." : apple ? "Tap Share, then Add to Home Screen." : "Open your browser menu and tap Add to Home screen or Install app."}</p>
        </div>
      </div>
      <div className="mt-4 flex gap-3">
        {offer && <button onClick={install} className="min-h-12 flex-1 cursor-pointer rounded-2xl bg-[#27cdff] text-base font-extrabold text-[#00121f]">Install</button>}
        <button onClick={() => setClosed(true)} className="min-h-12 flex-1 cursor-pointer rounded-2xl border border-[#4aa8ff] text-base font-bold text-white">{offer ? "Not now" : "OK, play now"}</button>
      </div>
    </div>
  );
}
