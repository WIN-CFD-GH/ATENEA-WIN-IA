import { BookOpen, Database, FileText, FolderOpen } from "lucide-react";
import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { TABLE } from "@/components/ui/table";
import { ACADEMY_LABEL_BY_ID, type ScenarioAcademyId } from "@/lib/domain/admin-scenarios";
import { supabaseAdminConfigured, supabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Repositorio de Conocimiento · Administrador",
};

type KnowledgeDocumentRow = {
  id: string;
  academy: string;
  category: string;
  title: string;
  file_name: string;
  file_ext: string;
  size_bytes: number | null;
  storage_bucket: string;
  storage_path: string;
  is_active: boolean;
  created_at: string;
};

type BucketSummary = {
  bucket: string;
  category: string;
  academy: string;
  total: number;
  active: number;
};

function formatAcademy(academy: string): string {
  if (academy === "at") return ACADEMY_LABEL_BY_ID["atencion-tecnologica"];
  if (academy in ACADEMY_LABEL_BY_ID) {
    return ACADEMY_LABEL_BY_ID[academy as ScenarioAcademyId];
  }
  return academy;
}

function formatBytes(bytes: number | null): string {
  if (bytes === null || !Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function fetchKnowledgeDocuments(): Promise<{
  documents: KnowledgeDocumentRow[];
  errorMessage: string | null;
  configured: boolean;
}> {
  if (!supabaseConfigured() && !supabaseAdminConfigured()) {
    return {
      documents: [],
      errorMessage: null,
      configured: false,
    };
  }

  try {
    const db = supabaseAdminConfigured()
      ? createSupabaseAdminClient()
      : await createSupabaseServerClient();

    const { data, error } = await db
      .from("knowledge_documents")
      .select(
        "id, academy, category, title, file_name, file_ext, size_bytes, storage_bucket, storage_path, is_active, created_at",
      )
      .order("storage_bucket", { ascending: true })
      .order("category", { ascending: true })
      .order("title", { ascending: true });

    if (error) {
      return {
        documents: [],
        errorMessage: error.message,
        configured: true,
      };
    }

    return {
      documents: (data ?? []) as KnowledgeDocumentRow[],
      errorMessage: null,
      configured: true,
    };
  } catch (err) {
    return {
      documents: [],
      errorMessage: err instanceof Error ? err.message : "Error al consultar knowledge_documents.",
      configured: true,
    };
  }
}

export default async function AdminConocimientoPage() {
  const { documents, errorMessage, configured } = await fetchKnowledgeDocuments();

  const totalCount = documents.length;
  const activeCount = documents.filter((doc) => doc.is_active).length;
  const bucketCount = new Set(documents.map((doc) => doc.storage_bucket)).size;
  const totalBytes = documents.reduce((acc, doc) => acc + (doc.size_bytes ?? 0), 0);

  const groupedMap = new Map<string, BucketSummary>();
  for (const doc of documents) {
    const key = `${doc.storage_bucket}::${doc.academy}::${doc.category}`;
    const existing = groupedMap.get(key);
    if (existing) {
      existing.total += 1;
      if (doc.is_active) existing.active += 1;
    } else {
      groupedMap.set(key, {
        bucket: doc.storage_bucket,
        category: doc.category,
        academy: doc.academy,
        total: 1,
        active: doc.is_active ? 1 : 0,
      });
    }
  }
  const groupedAreas = Array.from(groupedMap.values());

  return (
    <RoleGuard permission="view:repositorio-conocimiento">
      <PageHeader
        eyebrow="Vista Administrador · Contenido y Calidad"
        title="Repositorio de Conocimiento"
        description="Inventario real de documentos registrados en Supabase (public.knowledge_documents)."
        meta={<Badge tone="orange">Solo Administrador</Badge>}
      />

      {!configured ? (
        <Notice tone="note" title="Supabase no configurado">
          Configura las variables de entorno de Supabase para consultar los documentos reales de <code>public.knowledge_documents</code>.
        </Notice>
      ) : errorMessage ? (
        <Notice tone="note" title="No se pudo consultar public.knowledge_documents">
          {errorMessage}
        </Notice>
      ) : (
        <Notice tone="info" title="Fuente conectada a Supabase">
          Mostrando registros reales de <code>public.knowledge_documents</code>. La ingesta vectorial (RAG) corresponde a una fase posterior del roadmap.
        </Notice>
      )}

      <section
        aria-label="Resumen de conocimiento"
        className="mt-xl grid grid-cols-4 gap-md max-[1000px]:grid-cols-2 max-[600px]:grid-cols-1"
      >
        <StatCard
          label="Documentos registrados"
          value={String(totalCount)}
          detail="Total en public.knowledge_documents"
          icon={<BookOpen aria-hidden="true" />}
        />
        <StatCard
          label="Documentos activos"
          value={String(activeCount)}
          detail="Disponibles para consulta"
          icon={<FileText aria-hidden="true" />}
        />
        <StatCard
          label="Buckets con contenido"
          value={String(bucketCount)}
          detail="atc-calls, atc-manuals, atc-protocols"
          icon={<FolderOpen aria-hidden="true" />}
        />
        <StatCard
          label="Tamaño acumulado"
          value={totalCount > 0 ? formatBytes(totalBytes) : "0 B"}
          detail="Suma de size_bytes"
          icon={<Database aria-hidden="true" />}
        />
      </section>

      <Card
        className="mt-xl"
        eyebrow="Resumen por bucket y categoría"
        title="Distribución documental"
        action={<FolderOpen aria-hidden="true" className="size-5 text-win-orange-deep" />}
        flush
      >
        {groupedAreas.length === 0 ? (
          <div className="p-xl text-meta text-ink-muted">
            No hay documentos registrados en <code>public.knowledge_documents</code> todavía.
          </div>
        ) : (
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[600px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Bucket</th>
                  <th className={TABLE.th}>Academia</th>
                  <th className={TABLE.th}>Categoría</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Total</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Activos</th>
                </tr>
              </thead>
              <tbody>
                {groupedAreas.map((area) => (
                  <tr key={`${area.bucket}-${area.academy}-${area.category}`} className={TABLE.row}>
                    <td className={cn(TABLE.td, "font-mono text-meta text-ink")}>{area.bucket}</td>
                    <td className={TABLE.td}>{formatAcademy(area.academy)}</td>
                    <td className={cn(TABLE.td, "text-ink-muted")}>{area.category}</td>
                    <td className={cn(TABLE.td, TABLE.num)}>{area.total}</td>
                    <td className={cn(TABLE.td, TABLE.num)}>
                      <Badge tone={area.active > 0 ? "ready" : "neutral"}>{area.active}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card
        className="mt-xl"
        eyebrow="Catálogo en Supabase"
        title="Documentos registrados"
        action={<BookOpen aria-hidden="true" className="size-5 text-win-orange-deep" />}
        flush
      >
        {documents.length === 0 ? (
          <div className="p-xl text-meta text-ink-muted">
            Sin entradas en <code>public.knowledge_documents</code>. Carga archivos en Storage y regístralos para verlos aquí.
          </div>
        ) : (
          <div className={TABLE.wrap}>
            <table className={cn(TABLE.table, "min-w-[720px]")}>
              <thead>
                <tr className={TABLE.headRow}>
                  <th className={TABLE.th}>Título</th>
                  <th className={TABLE.th}>Archivo</th>
                  <th className={TABLE.th}>Academia</th>
                  <th className={TABLE.th}>Ruta en Storage</th>
                  <th className={cn(TABLE.th, TABLE.num)}>Tamaño</th>
                  <th className={TABLE.th}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc.id} className={TABLE.row}>
                    <td className={cn(TABLE.td, "font-medium text-ink")}>{doc.title}</td>
                    <td className={cn(TABLE.td, "font-mono text-meta text-ink-muted")}>
                      {doc.file_name} ({doc.file_ext})
                    </td>
                    <td className={TABLE.td}>{formatAcademy(doc.academy)}</td>
                    <td className={cn(TABLE.td, "font-mono text-meta text-ink-muted")}>
                      {doc.storage_bucket}/{doc.storage_path}
                    </td>
                    <td className={cn(TABLE.td, TABLE.num)}>{formatBytes(doc.size_bytes)}</td>
                    <td className={TABLE.td}>
                      <Badge tone={doc.is_active ? "ready" : "neutral"}>
                        {doc.is_active ? "Activo" : "Inactivo"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </RoleGuard>
  );
}
