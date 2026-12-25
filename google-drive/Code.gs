// Lernvo AI: keeps the website's photos in this Google account's Drive.
// It runs in Google Apps Script as you, so the files are yours and use your own storage.
// How to install it: google-drive/README.md
const FOLDER = "Lernvo AI website photos";
const TYPES = ["image/webp", "image/png", "image/jpeg"];

/** Run this once. It makes the folder and prints the secret key for Vercel. */
function setup() {
  const store = PropertiesService.getScriptProperties();
  if (!store.getProperty("folder")) store.setProperty("folder", DriveApp.createFolder(FOLDER).getId());
  if (!store.getProperty("key")) store.setProperty("key", (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ""));
  console.log("DRIVE_SCRIPT_KEY: " + store.getProperty("key"));
  console.log("Folder: " + DriveApp.getFolderById(store.getProperty("folder")).getUrl());
}

/** Every request comes from the website's server and must carry the secret key. */
function doPost(e) {
  try {
    const store = PropertiesService.getScriptProperties();
    const ask = JSON.parse(e.postData.contents);
    if (!store.getProperty("key") || ask.key !== store.getProperty("key")) return reply({ error: "key" });
    const folder = store.getProperty("folder");
    if (ask.action === "save") return reply(savePhoto(folder, ask));
    if (ask.action === "read") return reply(readPhoto(folder, ask.id));
    return reply({ error: "action" });
  } catch (err) {
    console.error(err);
    return reply({ error: /quota|storage/i.test(String(err)) ? "full" : "script" });
  }
}

function savePhoto(folder, ask) {
  if (TYPES.indexOf(ask.type) < 0) return { error: "type" };
  const blob = Utilities.newBlob(Utilities.base64Decode(ask.data), ask.type, String(ask.name));
  return { id: DriveApp.getFolderById(folder).createFile(blob).getId() };
}

/** Only photos inside the website's folder can be read. Nothing else in the Drive can. */
function readPhoto(folder, id) {
  let file;
  try {
    file = DriveApp.getFileById(String(id));
  } catch (err) {
    return { error: "gone" };
  }
  let ours = false;
  for (const up = file.getParents(); up.hasNext(); ) if (up.next().getId() === folder) ours = true;
  if (!ours || file.isTrashed() || TYPES.indexOf(file.getMimeType()) < 0) return { error: "gone" };
  return { type: file.getMimeType(), data: Utilities.base64Encode(file.getBlob().getBytes()) };
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
