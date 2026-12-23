import { answer, notAdmin } from "@/lib/admin/auth";
import { explain, isSetUp, readContent } from "@/lib/admin/github";

export async function GET(request: Request) {
  const no = await notAdmin(request);
  if (no) return no;
  if (!isSetUp()) return answer({ error: "setup", text: "The GitHub key is not set yet." }, 503);
  try {
    return answer(await readContent());
  } catch (e) {
    const { text, status } = explain(e);
    return answer({ error: "github", text }, status);
  }
}
