/**
 * Idempotent script to upload ATC knowledge assets (.wav calls, process manuals,
 * protocols, and quality rubric) to Supabase Storage and upsert metadata into
 * `public.knowledge_documents`.
 *
 * Usage:
 *   node scripts/upload-knowledge-to-supabase.ts --dry-run
 *   node scripts/upload-knowledge-to-supabase.ts
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join, relative, resolve } from "node:path";

import { createClient } from "@supabase/supabase-js";

const DRY_RUN = process.argv.includes("--dry-run");

type StorageBucket = "atc-calls" | "atc-manuals" | "atc-protocols";
type AllowedExt = "wav" | "pdf" | "docx" | "xlsx" | "md" | "txt" | "mp3" | "m4a";

interface UploadItem {
  localPath: string;
  storageBucket: StorageBucket;
  storagePath: string;
  category: string;
  title: string;
  fileName: string;
  fileExt: AllowedExt;
  mimeType: string;
  sizeBytes: number;
}

const MIME_BY_EXT: Record<AllowedExt, string> = {
  wav: "audio/wav",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  md: "text/markdown; charset=utf-8",
  txt: "text/plain; charset=utf-8",
};

function isAllowedExt(ext: string): ext is AllowedExt {
  return ext in MIME_BY_EXT;
}

function loadEnv(): { url: string | undefined; serviceRoleKey: string | undefined } {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // Fallback to existing process.env
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || undefined;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || undefined;
  return { url, serviceRoleKey };
}

function toAsciiStorageKey(relPath: string): string {
  return relPath
    .replace(/\\/g, "/")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function deriveTitle(fileName: string): string {
  let stem = fileName;
  while (extname(stem)) {
    stem = stem.slice(0, -extname(stem).length);
  }
  return stem
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function walkFiles(dir: string, recursive: boolean): string[] {
  const results: string[] = [];
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (recursive) {
        results.push(...walkFiles(fullPath, true));
      }
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

function buildUploadInventory(): UploadItem[] {
  const items: UploadItem[] = [];
  const baseDir = resolve("conocimiento/atc");

  // 1. Calls: conocimiento/atc/llamadas/*.wav -> atc-calls
  const callsDir = join(baseDir, "llamadas");
  for (const filePath of walkFiles(callsDir, false)) {
    const ext = extname(filePath).slice(1).toLowerCase();
    if (ext !== "wav") continue;
    const fileName = basename(filePath);
    const sizeBytes = statSync(filePath).size;
    items.push({
      localPath: filePath,
      storageBucket: "atc-calls",
      storagePath: toAsciiStorageKey(fileName),
      category: "llamadas",
      title: deriveTitle(fileName),
      fileName,
      fileExt: "wav",
      mimeType: MIME_BY_EXT.wav,
      sizeBytes,
    });
  }

  // 2. Manuals: conocimiento/atc/manuales-procesos/**/* (.md, .docx, .txt) -> atc-manuals
  const manualsDir = join(baseDir, "manuales-procesos");
  const manualAllowed = new Set<string>(["md", "docx", "txt"]);
  for (const filePath of walkFiles(manualsDir, true)) {
    const ext = extname(filePath).slice(1).toLowerCase();
    if (!manualAllowed.has(ext) || !isAllowedExt(ext)) continue;
    const relPath = relative(manualsDir, filePath).replace(/\\/g, "/");
    const firstSegment = relPath.includes("/") ? relPath.split("/")[0] : undefined;
    const category = firstSegment ? toAsciiStorageKey(firstSegment) : "manuales-procesos";
    const fileName = basename(filePath);
    const sizeBytes = statSync(filePath).size;
    items.push({
      localPath: filePath,
      storageBucket: "atc-manuals",
      storagePath: toAsciiStorageKey(relPath),
      category,
      title: deriveTitle(fileName),
      fileName,
      fileExt: ext,
      mimeType: MIME_BY_EXT[ext],
      sizeBytes,
    });
  }

  // 3. Protocols & Quality Rubric -> atc-protocols
  const protocolSources: Array<{ dir: string; category: string }> = [
    { dir: join(baseDir, "protocolos"), category: "protocolos" },
    { dir: join(baseDir, "calidad"), category: "calidad" },
  ];

  for (const source of protocolSources) {
    for (const filePath of walkFiles(source.dir, false)) {
      const ext = extname(filePath).slice(1).toLowerCase();
      if (!isAllowedExt(ext)) continue;
      const fileName = basename(filePath);
      const sizeBytes = statSync(filePath).size;
      items.push({
        localPath: filePath,
        storageBucket: "atc-protocols",
        storagePath: `${source.category}/${toAsciiStorageKey(fileName)}`,
        category: source.category,
        title: deriveTitle(fileName),
        fileName,
        fileExt: ext,
        mimeType: MIME_BY_EXT[ext],
        sizeBytes,
      });
    }
  }

  return items;
}

function formatMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function printInventorySummary(items: UploadItem[]): void {
  const byBucket = new Map<StorageBucket, { count: number; bytes: number }>();
  for (const item of items) {
    const current = byBucket.get(item.storageBucket) ?? { count: 0, bytes: 0 };
    current.count += 1;
    current.bytes += item.sizeBytes;
    byBucket.set(item.storageBucket, current);
  }

  console.log(`Inventory: ${items.length} files total`);
  for (const [bucket, stats] of byBucket.entries()) {
    console.log(`  - ${bucket}: ${stats.count} files (${formatMb(stats.bytes)})`);
  }
}

async function main(): Promise<void> {
  const { url, serviceRoleKey } = loadEnv();
  const inventory = buildUploadInventory();

  console.log(`Mode: ${DRY_RUN ? "DRY RUN" : "LIVE UPLOAD"}`);
  console.log(`NEXT_PUBLIC_SUPABASE_URL: ${url ?? "<MISSING>"}`);
  console.log(`SUPABASE_SERVICE_ROLE_KEY: ${serviceRoleKey ? "<SET>" : "<MISSING>"}`);
  printInventorySummary(inventory);

  if (DRY_RUN) {
    console.log("\n[dry-run] Planned uploads:");
    for (const item of inventory) {
      console.log(
        `  ${item.storageBucket}/${item.storagePath} (${item.fileExt}, ${formatMb(item.sizeBytes)}, category=${item.category})`,
      );
    }
    console.log("\n[dry-run] Complete. No changes were made to Supabase.");
    return;
  }

  if (!url || !serviceRoleKey) {
    console.error(
      "Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env.local or environment.",
    );
    process.exit(1);
  }

  const supabase = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let loaded = 0;
  let skipped = 0;
  const failures: Array<{ target: string; stage: "storage" | "database"; error: string }> = [];

  // Pre-load existing records so we never overwrite or re-read already uploaded files.
  const existingTargets = new Set<string>();
  const { data: existingDocs, error: existingErr } = await supabase
    .from("knowledge_documents")
    .select("storage_bucket, storage_path");

  if (existingErr) {
    console.warn(`[WARN] No se pudo consultar knowledge_documents previos: ${existingErr.message}`);
  } else {
    for (const row of existingDocs ?? []) {
      existingTargets.add(`${row.storage_bucket}/${row.storage_path}`);
    }
  }

  for (const item of inventory) {
    const target = `${item.storageBucket}/${item.storagePath}`;

    if (existingTargets.has(target)) {
      console.log(`[SKIP] ${target}: archivo ya existe`);
      skipped += 1;
      continue;
    }

    const fileBuffer = readFileSync(item.localPath);

    const { error: storageError } = await supabase.storage
      .from(item.storageBucket)
      .upload(item.storagePath, fileBuffer, {
        contentType: item.mimeType,
        upsert: false,
      });

    if (storageError) {
      const msg = storageError.message.toLowerCase();
      const status = (storageError as { statusCode?: string | number }).statusCode;
      if (status === 409 || status === "409" || msg.includes("already exists") || msg.includes("duplicate")) {
        console.log(`[SKIP] ${target}: archivo ya existe`);
        skipped += 1;
        continue;
      }
      console.error(`[FAIL:storage] ${target}: ${storageError.message}`);
      failures.push({ target, stage: "storage", error: storageError.message });
      continue;
    }

    const { error: dbError } = await supabase
      .from("knowledge_documents")
      .upsert(
        {
          academy: "atc",
          category: item.category,
          title: item.title,
          file_name: item.fileName,
          file_ext: item.fileExt,
          mime_type: item.mimeType,
          size_bytes: item.sizeBytes,
          storage_bucket: item.storageBucket,
          storage_path: item.storagePath,
          is_active: true,
        },
        { onConflict: "storage_bucket,storage_path", ignoreDuplicates: true },
      );

    if (dbError) {
      console.error(`[FAIL:database] ${target}: ${dbError.message}`);
      failures.push({ target, stage: "database", error: dbError.message });
      continue;
    }

    loaded += 1;
    console.log(`[OK] ${target}`);
  }

  console.log("\nReporte de carga:");
  console.log(`  Total evaluados: ${inventory.length}`);
  console.log(`  Cargados: ${loaded}`);
  console.log(`  Saltados: ${skipped}`);
  console.log(`  Errores: ${failures.length}`);

  if (failures.length > 0) {
    process.exitCode = 1;
  }
}

await main();
