import { FinalPage, finalMeta } from "@/components/learn/pages";

export const metadata = finalMeta("hi", "python");
export default function Page() {
  return <FinalPage lang="hi" course="python" />;
}
