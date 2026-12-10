import { test } from "node:test";
import assert from "node:assert/strict";
import {
  LIBRARY_FOLDER_NAMES,
  canMoveLibraryItem,
  canRenameLibraryKey,
  isSharedVideoFile,
  showVideoFileEdits,
  compareLibraryFolders,
  isReservedLibraryFolder,
  folderActionItems,
  fileRowMenuItems,
  libraryAddMenuItems,
  libraryFileMenuItems,
  SHARE_FILE_MAX_BYTES,
  shareDelivery,
  listingLibrary,
  mineLibraryKey,
  mineLibraryKeys,
  mineRootPrefix,
  moveDestinationError,
  showFileUploadButton,
  showFolderRenameButton,
  showLibraryAddMenu,
  showLibraryFileMenu,
  showShareWithAll,
  showStandaloneFolderButton,
  clipSaveNote,
  videoOutputLocation,
  showInlineVideoClip,
  showVideoEditControls,
  showVideoUploadButton,
  videoConvertOutputPrefix,
  showVideosAddMenu,
  showVideosFileMenu,
  videosFileMenuItems,
  musicDirectUploadError,
  jobMusicFolderLabel,
  jobMusicFolderPrefix,
} from "../frontend/privateFolders.js";

const sub = "11111111-2222-3333-4444-555555555555";

test("Mine gets Music, Photos, and Videos under the user prefix", () => {
  assert.deepEqual(mineLibraryKeys(sub), [
    `users/${sub}/Music/`,
    `users/${sub}/Photos/`,
    `users/${sub}/Videos/`,
  ]);
  assert.equal(LIBRARY_FOLDER_NAMES.length, 3);
});

test("shared Music/Photos/Videos stay reserved; other shared folders do not", () => {
  assert.equal(isReservedLibraryFolder("shared", "Videos/", sub), true);
  assert.equal(isReservedLibraryFolder("shared", "Photos/", sub), true);
  assert.equal(isReservedLibraryFolder("shared", "Music/", sub), true);
  assert.equal(isReservedLibraryFolder("shared", "Family/", sub), false);
});

test("Mine Music/Photos/Videos are reserved for that user only", () => {
  assert.equal(isReservedLibraryFolder("mine", `users/${sub}/Videos/`, sub), true);
  assert.equal(isReservedLibraryFolder("mine", `users/${sub}/Photos/`, sub), true);
  assert.equal(isReservedLibraryFolder("mine", `users/${sub}/Music/`, sub), true);
  assert.equal(isReservedLibraryFolder("mine", `users/${sub}/Notes/`, sub), false);
  assert.equal(isReservedLibraryFolder("mine", "users/other-user-id-xxxx/Videos/", sub), false);
  assert.equal(isReservedLibraryFolder("shared", `users/${sub}/Videos/`, sub), false);
  assert.equal(isReservedLibraryFolder("mine", "Videos/", sub), false);
});

test("Videos has Upload Video but not + File; Music and Photos have + File only", () => {
  const root = mineRootPrefix(sub);
  const videos = mineLibraryKey(sub, "Videos/");
  const photos = mineLibraryKey(sub, "Photos/");
  const music = mineLibraryKey(sub, "Music/");
  assert.equal(showFileUploadButton("mine", root, sub), false);
  assert.equal(showVideoUploadButton("mine", root, sub, true), false);
  assert.equal(showFileUploadButton("mine", videos, sub), false);
  assert.equal(showVideoUploadButton("mine", videos, sub, true), true);
  assert.equal(showFileUploadButton("mine", `${videos}clips/`, sub), false);
  assert.equal(showVideoUploadButton("mine", `${videos}clips/`, sub, true), true);
  assert.equal(showFileUploadButton("mine", photos, sub), true);
  assert.equal(showVideoUploadButton("mine", photos, sub, true), false);
  assert.equal(showFileUploadButton("mine", music, sub), true);
  assert.equal(showVideoUploadButton("mine", music, sub, true), false);
  assert.equal(showVideoUploadButton("video", root, sub, true), true);
  assert.equal(showFileUploadButton("shared", "", sub), false);
  assert.equal(showFileUploadButton("shared", "Photos/Family/", sub), false);
  assert.equal(showVideoUploadButton("shared", "Videos/", sub, true), false);
  assert.equal(showVideoEditControls("mine", videos, sub, true), true);
  assert.equal(showVideoEditControls("mine", `${videos}clips/`, sub, true), true);
  assert.equal(showVideoEditControls("mine", videos, sub, false), false);
  assert.equal(showVideoEditControls("video", videos, sub, true), false);
  assert.equal(showVideoEditControls("mine", photos, sub, true), false);
  assert.equal(showVideoEditControls("shared", "Videos/", sub, true), false);
  assert.equal(showInlineVideoClip("mine", videos, sub, true), true);
  assert.equal(showInlineVideoClip("mine", videos, sub, false), false);
  assert.equal(showInlineVideoClip("shared", "Videos/", sub, true), true);
  assert.equal(showInlineVideoClip("shared", "Videos/Wenner2026/Camping/", sub, true), true);
  assert.equal(showInlineVideoClip("shared", "Videos/Wenner2026/", sub, false), false);
  assert.equal(showInlineVideoClip("shared", "Photos/Family/", sub, true), false);
  assert.equal(showInlineVideoClip("mine", photos, sub, true), false);
  assert.equal(
    clipSaveNote(sub, `users/${sub}/Videos/trips/Race.mp4`),
    "The new MP4 is saved in this folder. The original stays where it is.",
  );
  assert.equal(
    clipSaveNote(sub, "Videos/Wenner2026/Camping/Race.mp4"),
    "The new MP4 is saved in this folder. The original stays where it is.",
  );
  assert.deepEqual(videoOutputLocation(sub, "Videos/Wenner2026/Camping/"), {
    tab: "shared",
    prefix: "Videos/Wenner2026/Camping/",
    rest: "Wenner2026/Camping",
  });
  assert.deepEqual(videoOutputLocation(sub, `users/${sub}/Videos/trips/`), {
    tab: "mine",
    prefix: `users/${sub}/Videos/trips/`,
    rest: "trips",
  });
  assert.equal(showVideosAddMenu("mine", videos, sub, true), true);
  assert.equal(showVideosAddMenu("mine", `${videos}clips/`, sub, true), true);
  assert.equal(showVideosAddMenu("mine", videos, sub, false), false);
  assert.equal(showVideosAddMenu("video", videos, sub, true), false);
  assert.equal(showStandaloneFolderButton("mine", videos, sub, true), false);
  assert.equal(showStandaloneFolderButton("mine", photos, sub, true), false);
  assert.equal(showVideosFileMenu("mine", videos, sub), true);
  assert.equal(showVideosFileMenu("mine", photos, sub), false);
  assert.deepEqual(videosFileMenuItems({ convertOn: true, isMp4: true, downloadMode: false, combineMode: false }), ["Clip", "Rename", "Combine", "Remove"]);
  assert.deepEqual(videosFileMenuItems({ convertOn: false, isMp4: true, downloadMode: false, combineMode: false }), ["Rename", "Remove"]);
  assert.deepEqual(videosFileMenuItems({ convertOn: true, isMp4: true, downloadMode: true, combineMode: false }), []);
});

test("Music and Photos use the Add menu and a hover file menu like Videos", () => {
  const videos = mineLibraryKey(sub, "Videos/");
  const photos = mineLibraryKey(sub, "Photos/");
  const music = mineLibraryKey(sub, "Music/");
  assert.equal(listingLibrary("mine", music, sub), "Music");
  assert.equal(listingLibrary("mine", `${photos}Barlieb/`, sub), "Photos");
  assert.equal(listingLibrary("shared", "Music/CD20261001-1/", sub), "Music");
  assert.equal(listingLibrary("mine", mineRootPrefix(sub), sub), "");
  assert.equal(showLibraryAddMenu("mine", music, sub, true), true);
  assert.equal(showLibraryAddMenu("mine", photos, sub, false), true);
  assert.equal(showLibraryAddMenu("shared", "Photos/Family/", sub, true), false);
  assert.equal(showLibraryAddMenu("shared", "Music/", sub, true), false);
  assert.equal(showLibraryAddMenu("shared", "Videos/", sub, true), false);
  assert.equal(showLibraryAddMenu("mine", videos, sub, false), true);
  assert.deepEqual(libraryAddMenuItems("mine", videos, sub, false).map((item) => item.label), ["Folder"]);
  assert.deepEqual(libraryAddMenuItems("shared", "", sub, true).map((item) => item.label), []);
  assert.deepEqual(libraryAddMenuItems("shared", "Photos/Family/", sub, true).map((item) => item.label), []);
  assert.deepEqual(libraryAddMenuItems("shared", "Videos/", sub, true).map((item) => item.label), []);
  assert.deepEqual(libraryAddMenuItems("mine", mineRootPrefix(sub), sub, true).map((item) => item.label), ["Folder"]);
  assert.equal(showStandaloneFolderButton("shared", "", sub, true), false);
  assert.equal(showStandaloneFolderButton("mine", mineRootPrefix(sub), sub, true), false);
  assert.deepEqual(libraryAddMenuItems("mine", music, sub, true).map((item) => item.label), ["Audio file", "Folder"]);
  assert.deepEqual(libraryAddMenuItems("mine", photos, sub, true).map((item) => item.label), ["Photo file", "Folder"]);
  assert.deepEqual(libraryAddMenuItems("mine", videos, sub, true).map((item) => item.label), [
    "Video file", "DVD files", "Audio files", "Folder",
  ]);
  assert.equal(showLibraryFileMenu("mine", music, sub), true);
  assert.equal(showLibraryFileMenu("mine", photos, sub), true);
  assert.equal(showLibraryFileMenu("shared", "Videos/", sub), true);
  assert.deepEqual(libraryFileMenuItems({
    library: "Music", convertOn: true, isMp4: false, downloadMode: false, combineMode: false, canEdit: false,
  }), ["Rename", "Remove"]);
  assert.deepEqual(libraryFileMenuItems({
    library: "Photos", convertOn: true, isMp4: false, downloadMode: false, combineMode: false, canEdit: false,
  }), ["Rename", "Remove"]);
  assert.equal(showShareWithAll("mine", `${videos}clip.mp4`, sub), true);
  assert.equal(showShareWithAll("mine", `${photos}Florence/`, sub, { hasFiles: true, hasSubFolders: false }), true);
  assert.equal(showShareWithAll("mine", `${photos}Florence/`, sub, { hasFiles: true, hasSubFolders: true }), false);
  assert.equal(showShareWithAll("mine", `${photos}Florence/`, sub, { hasFiles: false, hasSubFolders: false }), false);
  assert.equal(showShareWithAll("mine", `${photos}Reunion/`, sub, { hasFiles: false, hasSubFolders: true }), false);
  assert.equal(showShareWithAll("mine", `${music}1973/track.mp3`, sub), true);
  assert.equal(showShareWithAll("mine", videos, sub), false);
  assert.equal(showShareWithAll("shared", "Videos/clip.mp4", sub), false);
  assert.equal(showShareWithAll("mine", `${mineRootPrefix(sub)}notes.txt`, sub), false);
  assert.deepEqual(libraryFileMenuItems({
    library: "Videos", convertOn: true, isMp4: true, downloadMode: false, combineMode: false, canEdit: true, canShare: true,
  }), ["Clip", "Rename", "Combine", "Share on DLIV", "Remove"]);
  assert.deepEqual(libraryFileMenuItems({
    library: "Music", convertOn: true, isMp4: false, downloadMode: false, combineMode: false, canEdit: false, canShare: true,
  }), ["Rename", "Share on DLIV", "Remove"]);
  assert.equal(showStandaloneFolderButton("mine", music, sub, true), false);
  assert.equal(showStandaloneFolderButton("shared", "Music/", sub, true), false);
});

test("Move stays inside the user library and leaves Music, Photos, and Videos in place", () => {
  const home = mineRootPrefix(sub);
  const videos = mineLibraryKey(sub, "Videos/");
  const folder = `${videos}TaylorsGang/`;
  const file = `${folder}clip.mp4`;
  assert.equal(canMoveLibraryItem("mine", file, sub), true);
  assert.equal(canMoveLibraryItem("mine", folder, sub), true);
  assert.equal(canMoveLibraryItem("mine", videos, sub), false);
  assert.equal(canMoveLibraryItem("mine", `${home}Notes/`, sub), true);
  assert.equal(canMoveLibraryItem("shared", file, sub), false);
  assert.equal(canMoveLibraryItem("shared", "Videos/TaylorsGang/SlateShadows.mp4", sub), true);
  assert.equal(canMoveLibraryItem("shared", "Videos/TaylorsGang/", sub), false);
  assert.equal(canMoveLibraryItem("shared", "Photos/Family/a.jpg", sub), false);
  assert.equal(moveDestinationError(file, `${home}Photos/Trip/`, sub), "");
  assert.equal(moveDestinationError(file, folder, sub), "Already in this folder.");
  assert.equal(moveDestinationError(folder, `${folder}Inside/`, sub), "Choose a folder that is not inside this one.");
  assert.equal(moveDestinationError("Videos/TaylorsGang/SlateShadows.mp4", "Videos/MelchiorreMovies/", sub), "");
  assert.equal(moveDestinationError("Videos/TaylorsGang/SlateShadows.mp4", "Videos/TaylorsGang/", sub), "Already in this folder.");
  assert.equal(moveDestinationError("Videos/clip.mp4", home, sub), "Choose a folder in All DLIV Users → Videos.");
  assert.equal(showVideoFileEdits("shared", "Videos/TaylorsGang/", sub, true), true);
  assert.equal(showVideoFileEdits("shared", "Photos/Family/", sub, true), false);
  assert.equal(isSharedVideoFile("Videos/TaylorsGang/SlateShadows.mp4"), true);
  assert.deepEqual(libraryFileMenuItems({
    library: "Videos", convertOn: true, isMp4: true, downloadMode: false, combineMode: false,
    canEdit: true, canShare: false, canRename: true, canMove: true,
  }), ["Clip", "Rename", "Combine", "Move", "Remove"]);
  assert.deepEqual(libraryFileMenuItems({
    library: "Videos", convertOn: false, isMp4: false, downloadMode: false, combineMode: false, canEdit: false, canMove: true,
  }), ["Rename", "Move", "Remove"]);
});

test("a converted video stays in the Videos folder it was uploaded from", () => {
  const videos = mineLibraryKey(sub, "Videos/");
  const folder = `${videos}TaylorsGang/`;
  assert.equal(videoConvertOutputPrefix(sub, folder), folder);
  assert.equal(videoConvertOutputPrefix(sub, videos), videos);
  assert.equal(videoConvertOutputPrefix(sub, mineLibraryKey(sub, "Photos/")), videos);
  assert.equal(videoConvertOutputPrefix(sub, mineRootPrefix(sub)), videos);
});

test("Music + File rejects anything that is not an mp3", () => {
  const music = mineLibraryKey(sub, "Music/");
  const videos = mineLibraryKey(sub, "Videos/");
  assert.equal(musicDirectUploadError("mine", music, sub, "01-Audio-Track.mp3"), "");
  assert.equal(musicDirectUploadError("mine", `${music}old/`, sub, "mix.MP3"), "");
  assert.match(musicDirectUploadError("mine", music, sub, "01 Audio Track.aiff"), /Use Convert Format/);
  assert.match(musicDirectUploadError("mine", music, sub, "song.wav"), /not an MP3/);
  assert.equal(musicDirectUploadError("mine", videos, sub, "clip.mov"), "");
  assert.equal(musicDirectUploadError("mine", mineLibraryKey(sub, "Photos/"), sub, "pic.jpg"), "");
});

test("audio jobs link to a dated Music album folder", () => {
  const album = `users/${sub}/Music/CD20261001-1/`;
  const job = {
    outputPrefix: album,
    outputKeys: [`${album}01-Audio-Track.mp3`],
  };
  assert.equal(jobMusicFolderPrefix(sub, job), album);
  assert.equal(jobMusicFolderLabel("Wenner2026", sub, job), "Wenner2026 → Music → CD20261001-1");
  assert.equal(
    jobMusicFolderLabel("Wenner2026", sub, { outputKeys: [`users/${sub}/Music/song.mp3`] }),
    "Wenner2026 → Music",
  );
});

test("Music and Photos album folders can be renamed; library roots cannot", () => {
  const music = mineLibraryKey(sub, "Music/");
  const photos = mineLibraryKey(sub, "Photos/");
  const videos = mineLibraryKey(sub, "Videos/");
  const album = `${music}CD20261001-1/`;
  assert.equal(showFolderRenameButton("mine", album, sub), true);
  assert.equal(showFolderRenameButton("mine", music, sub), false);
  assert.equal(showFolderRenameButton("mine", photos, sub), false);
  assert.equal(showFolderRenameButton("mine", `${photos}Barlieb RESZ/`, sub), true);
  assert.equal(showFolderRenameButton("mine", `${photos}GETZ pics/Barlieb/`, sub), true);
  assert.equal(showFolderRenameButton("shared", "Music/CD20261001-1/", sub), false);
  assert.equal(showFolderRenameButton("shared", "Photos/Family/", sub), false);
  assert.equal(showFolderRenameButton("shared", "Photos/Wenner2026/Florence/", sub), false);
  assert.equal(showFolderRenameButton("shared", "Videos/Wenner2026/Camping/", sub), false);
  assert.equal(showFolderRenameButton("shared", "Photos/", sub), false);
  assert.equal(showFolderRenameButton("mine", `${videos}clips/`, sub), false);
  assert.equal(canRenameLibraryKey(`${photos}Family/pic.jpg`), true);
  assert.equal(canRenameLibraryKey("Photos/Wenner2026/Family/pic.jpg"), false);
  assert.equal(canRenameLibraryKey("Videos/clip.mp4"), true);
  assert.equal(canRenameLibraryKey("Videos/TaylorsGang/"), false);
  assert.deepEqual(libraryFileMenuItems({
    library: "Photos", convertOn: false, isMp4: false, downloadMode: false, combineMode: false, canEdit: false, canRename: false,
  }), ["Remove"]);
});

test("every file menu offers Share and Remove", () => {
  assert.deepEqual(fileRowMenuItems(["Rename", "Move"]), ["Rename", "Move", "Share", "Remove"]);
  assert.deepEqual(fileRowMenuItems([]), ["Share", "Remove"]);
  assert.deepEqual(fileRowMenuItems([
    "Clip", "Rename", "Combine", "Share on DLIV", "Remove",
  ]), ["Clip", "Rename", "Combine", "Share", "Share on DLIV", "Remove"]);
  assert.deepEqual(fileRowMenuItems(["Rename", "Remove"], { downloadMode: true }), []);
  assert.deepEqual(fileRowMenuItems(["Rename"], { combineMode: true }), []);
  assert.equal(shareDelivery(SHARE_FILE_MAX_BYTES), "file");
  assert.equal(shareDelivery(SHARE_FILE_MAX_BYTES + 1), "link");
  assert.equal(shareDelivery(undefined), "file");
});

test("a folder with files offers Download in Mine and All DLIV Users", () => {
  assert.deepEqual(folderActionItems({ hasFiles: true, hasSubFolders: true, reserved: true }), ["Download"]);
  assert.deepEqual(folderActionItems({
    hasFiles: true, canRename: true, canShare: true, canMove: true,
  }), ["Download", "Rename", "Share on DLIV", "Move", "Empty"]);
  assert.deepEqual(folderActionItems({ hasFiles: false, hasSubFolders: false, reserved: true }), []);
  assert.deepEqual(folderActionItems({ hasFiles: false, hasSubFolders: false }), ["Remove"]);
  assert.deepEqual(folderActionItems({ downloadMode: true, hasFiles: true }), ["Empty"]);
});

test("library folders sort first as Music, Photos, Videos", () => {
  const prefix = `users/${sub}/`;
  const keys = [
    `${prefix}Zoo/`,
    `${prefix}Videos/`,
    `${prefix}Notes/`,
    `${prefix}Music/`,
    `${prefix}Photos/`,
  ];
  keys.sort((a, b) => compareLibraryFolders(a, b, prefix));
  assert.deepEqual(keys, [
    `${prefix}Music/`,
    `${prefix}Photos/`,
    `${prefix}Videos/`,
    `${prefix}Notes/`,
    `${prefix}Zoo/`,
  ]);
});
