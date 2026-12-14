"use client";

import { useState, type ReactNode } from "react";

import { Segmented, type SegmentedOption } from "@/components/ui/segmented";

type AdminUsersTab = "usuarios" | "examenes" | "permisos";

const TAB_OPTIONS: readonly SegmentedOption<AdminUsersTab>[] = [
  { value: "usuarios", label: "Usuarios y Academias" },
  { value: "examenes", label: "Evaluaciones y Exámenes" },
  { value: "permisos", label: "Roles y Permisos" },
];

export function AdminUsersTabs({
  usersPanel,
  examsPanel,
  permissionsPanel,
}: {
  usersPanel: ReactNode;
  examsPanel: ReactNode;
  permissionsPanel: ReactNode;
}) {
  const [activeTab, setActiveTab] = useState<AdminUsersTab>("usuarios");

  return (
    <div className="flex flex-col gap-xl">
      <div className="rounded-card border border-line bg-surface p-sm shadow-sm">
        <Segmented
          label="Sección"
          options={TAB_OPTIONS}
          value={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === "usuarios" ? usersPanel : null}
      {activeTab === "examenes" ? examsPanel : null}
      {activeTab === "permisos" ? permissionsPanel : null}
    </div>
  );
}
