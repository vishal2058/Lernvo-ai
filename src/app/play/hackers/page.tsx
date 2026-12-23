"use client";

import dynamic from "next/dynamic";
import { useAuth } from "@/components/AuthProvider";
import { useStudy } from "@/lib/study";

const Loading = () => <main className="fixed inset-0 grid place-items-center bg-[#070c18] font-mono text-lg text-[#35d6ff]">Opening the prison gate…</main>;
const HackersLobby = dynamic(() => import("@/components/hackers/HackersLobby"), { ssr: false, loading: Loading });

// Anyone can try the first levels. The rest need an account, so progress is kept.
export default function HackersPage() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  return <Game key={user?.uid ?? "guest"} uid={user?.uid} />;
}

function Game({ uid }: { uid?: string }) {
  const { clearCell } = useStudy(uid);
  return (
    <main>
      <HackersLobby uid={uid} onCleared={clearCell} />
    </main>
  );
}
