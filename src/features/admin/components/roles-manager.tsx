"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ALL_ROLES, type AppRole } from "@/lib/permissions";
import { updateUserRoleAction } from "../actions/catalog";
import { StatusBanner } from "./status-banner";

export interface StaffUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export function RolesManager({
  users,
  currentUserId,
}: {
  users: StaffUserRow[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  async function handleRoleChange(userId: string, role: AppRole) {
    setUpdatingId(userId);
    setFeedback(null);
    const res = await updateUserRoleAction({ userId, role });
    setUpdatingId(null);

    if (!res.ok) {
      setFeedback({ tone: "error", message: res.message ?? "Update failed." });
      return;
    }

    setFeedback({ tone: "success", message: "Role updated successfully." });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {feedback ? (
        <StatusBanner tone={feedback.tone} message={feedback.message} />
      ) : null}

      <div className="rounded-sm border border-border bg-white/80 p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="py-2 pe-4">Name</th>
                <th className="py-2 pe-4">Email</th>
                <th className="py-2 pe-4">Role</th>
                <th className="py-2">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="py-2.5 pe-4 font-medium">
                    {user.name}
                    {user.id === currentUserId ? (
                      <span className="ms-2 rounded-full bg-sand px-2 py-0.5 text-[10px] font-semibold uppercase">
                        You
                      </span>
                    ) : null}
                  </td>
                  <td className="py-2.5 pe-4 text-espresso-soft">
                    {user.email}
                  </td>
                  <td className="py-2.5 pe-4">
                    <select
                      aria-label={`Role for ${user.email}`}
                      disabled={updatingId === user.id}
                      value={user.role}
                      onChange={(e) =>
                        handleRoleChange(user.id, e.target.value as AppRole)
                      }
                      className="h-9 rounded-sm border border-border bg-warm-white px-2.5 text-xs font-medium uppercase tracking-wide"
                    >
                      {ALL_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2.5 text-xs text-muted-foreground">
                    {new Date(user.createdAt).toLocaleDateString("en-AE")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
