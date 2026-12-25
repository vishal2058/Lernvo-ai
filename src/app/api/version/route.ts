/** Which commit this website was built from. Useful to see if a new version is live. */
export async function GET() {
  return Response.json({ commit: process.env.VERCEL_GIT_COMMIT_SHA ?? "" });
}
