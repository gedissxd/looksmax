"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

/** Progress photos live only in this browser's IndexedDB. They are never uploaded. */
export type Pose = "front" | "side";

export interface ProgressPhoto {
  id: string;
  /** Plan day the photo was taken on. */
  day: number;
  /** YYYY-MM-DD. */
  date: string;
  pose: Pose;
  blob: Blob;
  createdAt: number;
}

const DB_NAME = "looksmax-photos";
const STORE = "photos";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

export async function listPhotos(): Promise<ProgressPhoto[]> {
  const all = await run<ProgressPhoto[]>("readonly", (s) => s.getAll() as IDBRequest<ProgressPhoto[]>);
  return all.sort((a, b) => a.createdAt - b.createdAt);
}

export async function addPhoto(photo: Omit<ProgressPhoto, "id" | "createdAt">): Promise<void> {
  const createdAt = Date.now();
  await run("readwrite", (s) => s.put({ ...photo, id: `${createdAt}-${Math.random().toString(36).slice(2, 8)}`, createdAt }));
  notify();
}

/** Stores photos exactly as given, keeping their ids (used when restoring a backup). */
export async function putPhotos(photos: ProgressPhoto[]): Promise<void> {
  if (!photos.length) return;
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      for (const p of photos) tx.objectStore(STORE).put(p);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
  notify();
}

export async function deletePhoto(id: string): Promise<void> {
  await run("readwrite", (s) => s.delete(id));
  notify();
}

export async function clearPhotos(): Promise<void> {
  try {
    await run("readwrite", (s) => s.clear());
  } catch {
    // Nothing stored, or storage is unavailable.
  }
  notify();
}

/** Photos for the current device. `undefined` while loading, `null` if storage is unavailable. */
export function usePhotos(): ProgressPhoto[] | null | undefined {
  const [photos, setPhotos] = useState<ProgressPhoto[] | null | undefined>(undefined);
  const load = useCallback(() => {
    listPhotos().then(setPhotos, () => setPhotos(null));
  }, []);
  useEffect(() => {
    load();
    listeners.add(load);
    return () => void listeners.delete(load);
  }, [load]);
  return photos;
}

/** Object URLs for photo blobs, revoked when the photos change or the component unmounts. */
export function usePhotoUrls(photos: ProgressPhoto[] | null | undefined): Record<string, string> {
  const urls = useMemo(
    () => Object.fromEntries((photos ?? []).map((p) => [p.id, URL.createObjectURL(p.blob)])) as Record<string, string>,
    [photos],
  );
  useEffect(() => () => Object.values(urls).forEach((u) => URL.revokeObjectURL(u)), [urls]);
  return urls;
}
