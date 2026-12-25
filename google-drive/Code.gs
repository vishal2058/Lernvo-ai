// Lernvo AI: keeps the website's photos and private data in this Google account's Drive.
// Photos are files in one folder. Requests, certificates, students and visits are rows in one Google Sheet.
// It runs in Google Apps Script as you, so the files are yours and use your own storage.
// How to install it: google-drive/README.md
const FOLDER = "Lernvo AI website photos";
const SHEET = "Lernvo AI website data";
const TYPES = ["image/webp", "image/png", "image/jpeg"];

/** Run this once, and again after pasting a newer version. It makes what is missing and prints the secret key. */
function setup() {
  const store = PropertiesService.getScriptProperties();
  if (!store.getProperty("folder")) store.setProperty("folder", DriveApp.createFolder(FOLDER).getId());
  if (!store.getProperty("key")) store.setProperty("key", (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ""));
  if (!store.getProperty("sheet")) {
    const book = SpreadsheetApp.create(SHEET);
    DriveApp.getFileById(book.getId()).moveTo(DriveApp.getFolderById(store.getProperty("folder")));
    store.setProperty("sheet", book.getId());
  }
  console.log("DRIVE_SCRIPT_KEY: " + store.getProperty("key"));
  console.log("Folder: " + DriveApp.getFolderById(store.getProperty("folder")).getUrl());
}

/** Open the web app link in a private window: these words mean the website can reach it. */
function doGet() {
  return ContentService.createTextOutput("Lernvo Drive 2 is working");
}

/** Every request comes from the website's server and must carry the secret key. */
function doPost(e) {
  try {
    const store = PropertiesService.getScriptProperties();
    const ask = JSON.parse(e.postData.contents);
    if (!store.getProperty("key") || ask.key !== store.getProperty("key")) return reply({ error: "key" });
    const folder = store.getProperty("folder");
    if (ask.action === "data") return reply({ results: runData(store.getProperty("sheet"), ask.ops) });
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

/* ---- Private data: one tab per list, one row per entry: its id, then everything else as JSON ---- */

/** Does several reads and writes in one go. Writers wait for each other, so no change is lost. */
function runData(bookId, ops) {
  if (!bookId) return ops.map(() => ({ error: "setup-again" }));
  const writes = ops.some((o) => o.op === "save" || o.op === "remove");
  const lock = LockService.getScriptLock();
  if (writes && !lock.tryLock(20000)) return ops.map(() => ({ error: "busy" }));
  try {
    const book = SpreadsheetApp.openById(bookId);
    const tables = {};
    const table = (name) => tables[name] || (tables[name] = openTable(book, name));
    const out = ops.map((o) => {
      try {
        if (o.op === "read") return { doc: getDoc(table, o.path) };
        if (o.op === "find") return { docs: findDocs(table(o.from), o) };
        if (o.op === "save") return saveDocs(table, o.writes);
        if (o.op === "remove") return removeDocs(table, o.paths);
        return { error: "action" };
      } catch (err) {
        console.error(err);
        return { error: "script" };
      }
    });
    if (writes) {
      Object.keys(tables).forEach((name) => closeTable(book, name, tables[name]));
      SpreadsheetApp.flush();
    }
    return out;
  } finally {
    if (writes) lock.releaseLock();
  }
}

function openTable(book, name) {
  const sheet = book.getSheetByName(name);
  const last = sheet ? sheet.getLastRow() : 0;
  const rows = last ? sheet.getRange(1, 1, last, 2).getValues().map((r) => [String(r[0]), String(r[1])]) : [];
  const at = new Map();
  rows.forEach((r, i) => r[0] && at.set(r[0], i));
  return { sheet: sheet, rows: rows, at: at, before: rows.length, changed: new Set(), removed: false };
}

function closeTable(book, name, t) {
  if (!t.removed && !t.changed.size) return;
  const sheet = t.sheet || book.insertSheet(name);
  const total = Math.max(t.before, t.rows.length);
  if (sheet.getMaxRows() < total) sheet.insertRowsAfter(sheet.getMaxRows(), total - sheet.getMaxRows());
  // Plain text, so Sheets never turns an id or a date into something else.
  const write = (from, rows) => sheet.getRange(from + 1, 1, rows.length, 2).setNumberFormat("@").setValues(rows);
  if (t.removed) {
    // The rows that stay move up and the end is emptied, all in one step.
    const keep = t.rows.filter((r) => r[0]);
    while (keep.length < total) keep.push(["", ""]);
    write(0, keep);
    return;
  }
  t.changed.forEach((i) => i < t.before && write(i, [t.rows[i]]));
  if (t.rows.length > t.before) write(t.before, t.rows.slice(t.before));
}

const cut = (path) => [path.slice(0, path.indexOf("/")), path.slice(path.indexOf("/") + 1)];
function getDoc(table, path) {
  const [name, id] = cut(path);
  const t = table(name);
  return t.at.has(id) ? Object.assign(JSON.parse(t.rows[t.at.get(id)][1]), { id: id }) : null;
}

function findDocs(t, o) {
  let docs = t.rows.filter((r) => r[0]).map((r) => Object.assign(JSON.parse(r[1]), { id: r[0] }));
  if (o.where) {
    const [field, test, value] = o.where;
    docs = docs.filter((d) => typeof d[field] === typeof value && (test === "EQUAL" ? d[field] === value : test === "LESS_THAN" ? d[field] < value : d[field] >= value));
  }
  if (o.order) {
    const down = o.order[0] === "-";
    const field = down ? o.order.slice(1) : o.order;
    docs = docs.filter((d) => d[field] !== undefined).sort((a, b) => (a[field] < b[field] ? -1 : a[field] > b[field] ? 1 : 0) * (down ? -1 : 1));
  }
  return docs.slice(0, o.limit);
}

/** All of the writes happen, or none of them. */
function saveDocs(table, writes) {
  const ready = [];
  for (const w of writes) {
    const [name, id] = cut(w.path);
    const t = table(name);
    const there = t.at.has(id);
    if (w.onlyIf === "there" && !there) return { error: "missing" };
    if (w.onlyIf === "new" && there) return { error: "exists" };
    const doc = there && !w.whole ? JSON.parse(t.rows[t.at.get(id)][1]) : {};
    Object.assign(doc, w.set || {});
    const place = (path) => {
      const keys = Array.isArray(path) ? path : [path];
      let box = doc;
      keys.slice(0, -1).forEach((k) => (box = box[k] && typeof box[k] === "object" ? box[k] : (box[k] = {})));
      return [box, keys[keys.length - 1]];
    };
    (w.add || []).forEach(([path, n]) => {
      const [box, k] = place(path);
      box[k] = (typeof box[k] === "number" ? box[k] : 0) + Math.round(n);
    });
    (w.join || []).forEach(([path, list]) => {
      const [box, k] = place(path);
      const now = Array.isArray(box[k]) ? box[k] : [];
      box[k] = now.concat(list.filter((x) => now.indexOf(x) < 0));
    });
    const json = JSON.stringify(doc);
    // One cell of a Google Sheet holds 50,000 letters.
    if (json.length > 49000) return { error: "big" };
    ready.push([t, id, json]);
  }
  ready.forEach(([t, id, json]) => {
    if (!t.at.has(id)) t.at.set(id, t.rows.length);
    const i = t.at.get(id);
    t.rows[i] = [id, json];
    t.changed.add(i);
  });
  return {};
}

function removeDocs(table, paths) {
  paths.forEach((path) => {
    const [name, id] = cut(path);
    const t = table(name);
    if (!t.at.has(id)) return;
    t.rows[t.at.get(id)] = ["", ""];
    t.at.delete(id);
    t.removed = true;
  });
  return {};
}
