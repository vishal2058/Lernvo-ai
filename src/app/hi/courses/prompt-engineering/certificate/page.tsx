import { FinalPage, finalMeta } from "@/components/learn/pages";

export const metadata = finalMeta("hi", "prompt-engineering");
export default function Page() {
  return <FinalPage lang="hi" course="prompt-engineering" />;
}
