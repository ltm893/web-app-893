// Shared library folders at Dropbox root and the same names under Mine.

export const LIBRARY_FOLDER_NAMES = ["Music/", "Photos/", "Videos/"];

export function mineRootPrefix(userId) {
  return userId ? `users/${userId}/` : "";
}

export function mineLibraryKey(userId, name) {
  return `${mineRootPrefix(userId)}${name}`;
}

export function mineLibraryKeys(userId) {
  return LIBRARY_FOLDER_NAMES.map((name) => mineLibraryKey(userId, name));
}

export function isReservedLibraryFolder(tab, folderKey, userId) {
  const key = String(folderKey || "").endsWith("/") ? folderKey : `${folderKey || ""}/`;
  if (tab === "shared") return LIBRARY_FOLDER_NAMES.includes(key);
  if (tab === "mine" && userId) {
    const root = mineRootPrefix(userId);
    if (!key.startsWith(root)) return false;
    return LIBRARY_FOLDER_NAMES.includes(key.slice(root.length));
  }
  return false;
}

export function isUnderMineLibrary(tab, prefix, userId, name) {
  if (tab !== "mine" || !userId) return false;
  const root = mineLibraryKey(userId, name);
  const current = String(prefix || "");
  return current === root || current.startsWith(root);
}

export function isUnderSharedLibrary(prefix, name) {
  const current = String(prefix || "");
  return current === name || current.startsWith(name);
}

export function listingLibrary(tab, prefix, userId) {
  for (const name of LIBRARY_FOLDER_NAMES) {
    const label = name.slice(0, -1);
    if (isUnderMineLibrary(tab, prefix, userId, name)) return label;
    if (tab === "shared" && isUnderSharedLibrary(prefix, name)) return label;
  }
  return "";
}

export function isMineRootListing(tab, prefix, userId) {
  if (tab !== "mine" || !userId) return false;
  const root = mineRootPrefix(userId);
  return !prefix || prefix === root;
}

export function showFileUploadButton(tab, prefix, userId) {
  if (tab === "shared") return false;
  if (isMineRootListing(tab, prefix, userId)) return false;
  if (isUnderMineLibrary(tab, prefix, userId, "Videos/")) return false;
  return true;
}

export function videoConvertOutputPrefix(userId, prefix) {
  const root = userId ? `users/${userId}/Videos/` : "";
  const current = String(prefix || "");
  if (!root || (current !== root && !current.startsWith(root))) return root;
  return current.endsWith("/") ? current : `${current}/`;
}

export function showVideoUploadButton(tab, prefix, userId, videoConvertOn) {
  if (!videoConvertOn) return false;
  if (tab === "video") return true;
  return isUnderMineLibrary(tab, prefix, userId, "Videos/");
}

export function showVideoEditControls(tab, prefix, userId, videoConvertOn) {
  return tab === "mine" && showVideoUploadButton(tab, prefix, userId, videoConvertOn);
}

const SHARED_VIDEO_FILE = /\.(mp4|m4v|mov|webm)$/i;

export function isSharedVideoFile(key) {
  const raw = String(key || "").replace(/^\/+/, "");
  if (!SHARED_VIDEO_FILE.test(raw) || raw.endsWith("/")) return false;
  if (!raw.startsWith("Videos/") || raw.startsWith("users/")) return false;
  const parts = raw.split("/");
  return parts.length >= 2 && parts.length <= 16 && parts.every((part) => part && part !== "." && part !== "..");
}

export function showVideoFileEdits(tab, prefix, userId, videoConvertOn) {
  if (showVideoEditControls(tab, prefix, userId, videoConvertOn)) return true;
  return !!videoConvertOn && tab === "shared" && listingLibrary(tab, prefix, userId) === "Videos";
}

export function showInlineVideoClip(tab, prefix, userId, videoConvertOn) {
  if (!videoConvertOn) return false;
  if (showVideoEditControls(tab, prefix, userId, videoConvertOn)) return true;
  return tab === "shared" && listingLibrary(tab, prefix, userId) === "Videos";
}

export function clipSaveNote(userId, sourceKey) {
  const key = String(sourceKey || "");
  const mine = userId ? `users/${userId}/Videos/` : "";
  if ((mine && key.startsWith(mine)) || key.startsWith("Videos/")) {
    return "The new MP4 is saved in this folder. The original stays where it is.";
  }
  return "The new MP4 is saved in Mine → Videos. The original stays where it is.";
}

export function videoOutputLocation(userId, outputPrefix) {
  const raw = String(outputPrefix || "");
  const prefix = !raw || raw.endsWith("/") ? raw : `${raw}/`;
  const sharedParts = prefix.startsWith("Videos/") ? prefix.slice("Videos/".length).split("/") : null;
  if (sharedParts && sharedParts.every((part) => part !== "." && part !== "..")) {
    return {
      tab: "shared",
      prefix,
      rest: prefix.slice("Videos/".length).replace(/\/$/, ""),
    };
  }
  const root = userId ? `users/${userId}/Videos/` : "";
  const folder = root && prefix.startsWith(root) ? prefix : root;
  return {
    tab: "mine",
    prefix: folder,
    rest: root && folder.startsWith(root) ? folder.slice(root.length).replace(/\/$/, "") : "",
  };
}

export function showVideosAddMenu(tab, prefix, userId, videoConvertOn) {
  return listingLibrary(tab, prefix, userId) === "Videos" && tab === "mine" && !!videoConvertOn;
}

export function libraryAddMenuItems(tab, prefix, userId, videoConvertOn) {
  if (tab === "shared") return [];
  const library = listingLibrary(tab, prefix, userId);
  if (library === "Videos" && showVideosAddMenu(tab, prefix, userId, videoConvertOn)) {
    return [
      { label: "Video file", action: "video" },
      { label: "DVD files", action: "disc" },
      { label: "Audio files", action: "disc" },
      { label: "Folder", action: "folder" },
    ];
  }
  if (library === "Music") {
    return [
      { label: "Audio file", action: "file" },
      { label: "Folder", action: "folder" },
    ];
  }
  if (library === "Photos") {
    return [
      { label: "Photo file", action: "file" },
      { label: "Folder", action: "folder" },
    ];
  }
  const items = [];
  if (showFileUploadButton(tab, prefix, userId)) items.push({ label: "File", action: "file" });
  items.push({ label: "Folder", action: "folder" });
  return items;
}

export function showLibraryAddMenu(tab, prefix, userId, videoConvertOn) {
  return libraryAddMenuItems(tab, prefix, userId, videoConvertOn).length > 0;
}

export function showVideosFileMenu(tab, prefix, userId) {
  return listingLibrary(tab, prefix, userId) === "Videos" && tab === "mine";
}

export function showLibraryFileMenu(tab, prefix, userId) {
  return listingLibrary(tab, prefix, userId) !== "";
}

export function showShareWithAll(tab, key, userId, folderInfo) {
  if (tab !== "mine" || !userId) return false;
  const raw = String(key || "").replace(/^\/+/, "");
  if (!raw || isReservedLibraryFolder(tab, raw, userId)) return false;
  if (raw.endsWith("/")) {
    if (!folderInfo || folderInfo.hasSubFolders || !folderInfo.hasFiles) return false;
  }
  const asPrefix = raw.endsWith("/") ? raw : raw.slice(0, raw.lastIndexOf("/") + 1);
  return listingLibrary(tab, asPrefix, userId) !== "";
}

export function showStandaloneFolderButton(tab, prefix, userId, videoConvertOn) {
  if (tab === "shared") return false;
  return !showLibraryAddMenu(tab, prefix, userId, videoConvertOn);
}

export function videosFileMenuItems({ convertOn, isMp4, downloadMode, combineMode }) {
  return libraryFileMenuItems({
    library: "Videos",
    convertOn,
    isMp4,
    downloadMode,
    combineMode,
    canEdit: true,
  });
}

export function libraryFileMenuItems({ library, convertOn, isMp4, downloadMode, combineMode, canEdit, canShare, canRename = true, canMove = false }) {
  if (downloadMode || combineMode) return [];
  if (!library) return [];
  const items = [];
  if (canRename) items.push("Rename");
  if (canEdit && convertOn && isMp4) {
    items.unshift("Clip");
    items.push("Combine");
  }
  if (canShare) items.push("Share on DLIV");
  if (canMove) items.push("Move");
  items.push("Remove");
  return items;
}

// Files above this size are shared as a 12-hour download link. Smaller files go out through the device share sheet.
export const SHARE_FILE_MAX_BYTES = 80 * 1024 * 1024;

export function shareDelivery(size) {
  const n = Number(size);
  if (Number.isFinite(n) && n > SHARE_FILE_MAX_BYTES) return "link";
  return "file";
}

export function fileRowMenuItems(base, { downloadMode = false, combineMode = false } = {}) {
  if (downloadMode || combineMode) return [];
  const next = Array.isArray(base) ? [...base] : [];
  if (!next.includes("Share")) {
    const shareOn = next.indexOf("Share on DLIV");
    const removeAt = next.indexOf("Remove");
    const at = shareOn >= 0 ? shareOn : (removeAt >= 0 ? removeAt : next.length);
    next.splice(at, 0, "Share");
  }
  if (!next.includes("Remove")) next.push("Remove");
  return next;
}

export function folderActionItems({
  downloadMode = false,
  canRename = false,
  canShare = false,
  canMove = false,
  hasFiles = false,
  hasSubFolders = false,
  reserved = false,
} = {}) {
  const items = [];
  if (!downloadMode && hasFiles) items.push("Download");
  if (!downloadMode && canRename) items.push("Rename");
  if (!downloadMode && canShare) items.push("Share on DLIV");
  if (!downloadMode && canMove) items.push("Move");
  if (!hasSubFolders && hasFiles) items.push("Empty");
  else if (!hasSubFolders && !reserved) items.push("Remove");
  return items;
}

export function musicAlbumName(prefixOrKey) {
  const parts = String(prefixOrKey || "").split("/").filter(Boolean);
  const musicAt = parts.lastIndexOf("Music");
  if (musicAt < 0) return "";
  const next = parts[musicAt + 1] || "";
  if (!next || /\.[a-z0-9]+$/i.test(next)) return "";
  return next;
}

export function jobMusicFolderPrefix(userId, job) {
  const root = mineLibraryKey(userId, "Music/");
  const prefix = String(job?.outputPrefix || "");
  if (userId && prefix.startsWith(root)) {
    return prefix.endsWith("/") ? prefix : `${prefix}/`;
  }
  const keys = Array.isArray(job?.outputKeys) ? job.outputKeys : [];
  for (const key of keys) {
    if (!userId || !String(key).startsWith(root)) continue;
    const album = musicAlbumName(key);
    return album ? `${root}${album}/` : root;
  }
  return root;
}

export function jobMusicFolderLabel(who, userId, job) {
  const album = musicAlbumName(jobMusicFolderPrefix(userId, job));
  const base = `${who} → Music`;
  return album ? `${base} → ${album}` : base;
}

const RENAMEABLE_LIBRARY_FOLDERS = ["Music/", "Photos/"];

export function canMoveLibraryItem(tab, key, userId) {
  if (tab === "shared") return isSharedVideoFile(key);
  if (tab !== "mine" || !userId) return false;
  const raw = String(key || "").replace(/^\/+/, "");
  const home = mineRootPrefix(userId);
  if (!raw || !raw.startsWith(home) || raw === home) return false;
  if (raw.endsWith("/") && isReservedLibraryFolder("mine", raw, userId)) return false;
  return true;
}

export function moveDestinationError(fromKey, destPrefix, userId) {
  const raw = String(fromKey || "").replace(/^\/+/, "");
  const home = mineRootPrefix(userId);
  let dest = String(destPrefix || "").replace(/^\/+/, "").trim();
  if (isSharedVideoFile(raw)) {
    if (!dest) return "Choose a folder in All DLIV Users → Videos.";
    if (!dest.endsWith("/")) dest += "/";
    const parts = dest.slice(0, -1).split("/");
    if (!dest.startsWith("Videos/") || parts.some((part) => !part || part === "." || part === "..")) {
      return "Choose a folder in All DLIV Users → Videos.";
    }
    const base = raw.split("/").filter(Boolean).pop() || "";
    if (`${dest}${base}` === raw) return "Already in this folder.";
    return "";
  }
  if (!home || !raw.startsWith(home)) return "Move files and folders from your library.";
  if (!dest) return "Choose a folder in your library.";
  if (!dest.endsWith("/")) dest += "/";
  if (!dest.startsWith(home) || dest.split("/").some((part) => part === "." || part === "..")) {
    return "Choose a folder in your library.";
  }
  const folder = raw.endsWith("/");
  if (folder && (dest === raw || dest.startsWith(raw))) return "Choose a folder that is not inside this one.";
  const base = raw.split("/").filter(Boolean).pop() || "";
  const destKey = folder ? `${dest}${base}/` : `${dest}${base}`;
  if (destKey === raw) return "Already in this folder.";
  return "";
}

export function canRenameLibraryKey(key) {
  const raw = String(key || "").replace(/^\/+/, "");
  return raw.startsWith("users/") || isSharedVideoFile(raw);
}

export function showFolderRenameButton(tab, folderKey, userId) {
  if (tab === "shared") return false;
  const key = String(folderKey || "").endsWith("/") ? String(folderKey) : `${folderKey || ""}/`;
  if (!key || isReservedLibraryFolder(tab, key, userId)) return false;
  return RENAMEABLE_LIBRARY_FOLDERS.some((name) => {
    if (tab === "mine" && userId) {
      const root = mineLibraryKey(userId, name);
      return key.startsWith(root) && key !== root;
    }
    return false;
  });
}

export function musicDirectUploadError(tab, prefix, userId, filename) {
  if (!isUnderMineLibrary(tab, prefix, userId, "Music/")) return "";
  const base = String(filename || "").split(/[/\\]/).pop() || "";
  const dot = base.lastIndexOf(".");
  const ext = dot >= 0 ? base.slice(dot + 1).toLowerCase() : "";
  if (ext === "mp3") return "";
  return `"${base || "This file"}" is not an MP3. Use Convert Format.`;
}

export function compareLibraryFolders(aKey, bKey, prefix) {
  const root = prefix || "";
  const a = String(aKey || "").startsWith(root) ? aKey.slice(root.length) : aKey;
  const b = String(bKey || "").startsWith(root) ? bKey.slice(root.length) : bKey;
  const ai = LIBRARY_FOLDER_NAMES.indexOf(a);
  const bi = LIBRARY_FOLDER_NAMES.indexOf(b);
  if (ai >= 0 && bi >= 0) return ai - bi;
  if (ai >= 0) return -1;
  if (bi >= 0) return 1;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}
