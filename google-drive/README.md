# Keep the website's photos in Google Drive

New photos from the admin panel are saved in a Drive folder called "Lernvo AI website photos". The website reads them from there. Until these steps are done, photos keep going to GitHub as before.

Do this on a computer, logged in to the Google account whose storage you want to use.

1. Open https://script.google.com and press **New project**. Name it "Lernvo Drive".
2. Delete the code you see, paste everything from `google-drive/Code.gs`, and save.
3. Choose **setup** in the list at the top and press **Run**. Google asks for permission. It may say the app is not verified, because the script is your own: press **Advanced**, then **Go to Lernvo Drive**, then **Allow**.
4. The Execution log now shows `DRIVE_SCRIPT_KEY` and a link to your new folder. Copy the key.
5. Press **Deploy**, **New deployment**, and choose the type **Web app**. Set **Execute as: Me** and **Who has access: Anyone**. Press **Deploy** and copy the Web app URL. It ends in `/exec`.
6. In Vercel, open the project, **Settings**, **Environment Variables**, and add:
   - `DRIVE_SCRIPT_URL`: the Web app URL
   - `DRIVE_SCRIPT_KEY`: the key
7. In Vercel, open **Deployments** and redeploy the newest one.
8. Upload a photo in `/admin`. It appears in the Drive folder.

## Good to know

- Never share the key or put it in a chat or in GitHub. "Anyone" only means the website can reach the script: without the key it answers nothing.
- The permission Google asks for covers your whole Drive. The code only touches its own folder.
- Do not delete or move a photo that the website still uses. Its picture would disappear.
- A photo taken off the website stays in Drive. Delete it there yourself if you need the space.
- After changing `Code.gs`, use **Deploy**, **Manage deployments**, **Edit**, **New version**, so the URL stays the same.
