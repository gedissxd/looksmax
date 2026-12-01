"use client";

import { type BackupFile, validateBackup } from "./backupFormat";
import { clearChat, getChat, saveChat } from "./chatStore";
import { clearPhotos, listPhotos, putPhotos } from "./photos";
import { getAppState, replaceAppState } from "./store";
import { getThemeChoice, setThemeChoice } from "./theme";

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(data: string, type: string): Blob {
  const bin = atob(data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type });
}

/** Everything on this device as one downloadable JSON file. */
export async function createBackup(): Promise<{ blob: Blob; photos: number }> {
  let photos: BackupFile["photos"] = [];
  try {
    photos = await Promise.all(
      (await listPhotos()).map(async (p) => ({
        id: p.id,
        day: p.day,
        date: p.date,
        pose: p.pose,
        createdAt: p.createdAt,
        type: (["image/png", "image/webp"].includes(p.blob.type) ? p.blob.type : "image/jpeg") as BackupFile["photos"][number]["type"],
        data: await blobToBase64(p.blob),
      })),
    );
  } catch {
    // Photo storage unavailable; back up everything else.
  }
  const file: BackupFile = {
    app: "looksmax",
    version: 1,
    exportedAt: new Date().toISOString(),
    state: getAppState(),
    chat: getChat(),
    theme: getThemeChoice(),
    photos,
  };
  return { blob: new Blob([JSON.stringify(file)], { type: "application/json" }), photos: photos.length };
}

/** Reads and checks a backup file without changing anything. */
export async function readBackup(file: File): Promise<{ ok: true; value: BackupFile } | { ok: false; error: string }> {
  if (file.size > 400_000_000) return { ok: false, error: "That file is too large to be a Looksmax backup." };
  let parsed: unknown;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    return { ok: false, error: "That file isn't a Looksmax backup." };
  }
  return validateBackup(parsed);
}

/** Replaces everything on this device with the backup's contents. */
export async function restoreBackup(backup: BackupFile): Promise<void> {
  await clearPhotos();
  await putPhotos(
    backup.photos.map((p) => ({
      id: p.id,
      day: p.day,
      date: p.date,
      pose: p.pose,
      createdAt: p.createdAt,
      blob: base64ToBlob(p.data, p.type),
    })),
  );
  if (backup.chat.length) saveChat(backup.chat);
  else clearChat();
  setThemeChoice(backup.theme);
  replaceAppState(backup.state);
}
