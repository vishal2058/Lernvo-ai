/** Which commit this website was built from. The admin panel uses it to know when a publish is live. */
export async function GET() {
  return Response.json({ commit: process.env.VERCEL_GIT_COMMIT_SHA ?? "" });
}
