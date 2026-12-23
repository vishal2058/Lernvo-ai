import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Python Apocalypse – Learn Python by Escaping Zombies",
  description:
    "A free 3D game that teaches Python. Write real code to open 100 prison doors before the zombies reach you, from print() to data structures and algorithms.",
  alternates: { canonical: "/play/hackers" },
};

export default function HackersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
