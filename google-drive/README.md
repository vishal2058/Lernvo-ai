# Keep the website's photos and data in Google Drive

Workshop requests, certificates, students and visits are kept in a Google Sheet called "Lernvo AI website data". New photos from the admin panel are saved in a Drive folder called "Lernvo AI website photos". The website reads them from there. Nothing uploaded is saved in GitHub. Until these steps are done, uploading a photo shows an error.

Do this on a computer, logged in to the Google account whose storage you want to use.

1. Open https://script.google.com and press **New project**. Name it "Lernvo Drive".
2. Delete the code you see, paste everything from `google-drive/Code.gs`, and save.
3. Choose **setup** in the list at the top and press **Run**. Google asks for permission. It may say the app is not verified, because the script is your own: press **Advanced**, then **Go to Lernvo Drive**, then **Allow**.
4. Press **Deploy**, **New deployment**, and choose the type **Web app**. Set **Execute as: Me** and **Who has access: Anyone**. Press **Deploy**.
5. Open the Web app URL in a private window. It must say "Lernvo Drive 3 is working". If it says "You need access", step 4 was not set to **Anyone**.
6. The URL is written in `src/lib/server/drive.ts`. Change it there only if you made a new deployment with a new URL.
7. Upload a photo in `/admin`. It appears in the Drive folder.

No key and no Vercel settings are needed. https://www.lernvoai.com/api/status shows whether Drive is connected.

## Good to know

- "Anyone" only means the website can reach the script. It answers only requests that Vercel signed for this project on the live website. If you rename the Vercel team or project, change `TEAM` or `WEBSITE` in `Code.gs`.
- The permission Google asks for covers your whole Drive. The code only touches its own folder.
- Do not delete or move a photo that the website still uses. Its picture would disappear.
- A photo taken off the website stays in Drive. Delete it there yourself if you need the space.
- Do not edit the data sheet by hand. Use the admin panel.
- Google allows about 30 requests at the same moment. If the website gets very busy, set `FIREBASE_SERVICE_ACCOUNT` in Vercel to use Firestore for the data. Old data does not move by itself.
- Logins are still handled by Firebase. The student list shows people from the first time they open the website after this setup.
- After changing `Code.gs`, paste it, run **setup** again, then use **Deploy**, **Manage deployments**, **Edit**, **New version**, so the URL stays the same.
