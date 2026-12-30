import { useState } from "react";
import { useAuth, useTheme, useToast } from "../../../hooks/contexts.js";
import { findLocalDemoUser, localIdentityFromEmail } from "../../../domain/seeds/localDemoUsers.js";
import { PROJECT_ROLES } from "../../../domain/policy/rbacPolicy.js";
import {
  inviteUser,
  removeMembership,
  updateRole,
} from "../../../domain/services/membershipService.js";
import { runAuthorized } from "../../auth/runAuthorized.js";
import { mkIS, mkSS } from "../viewStyles.js";

const ROLE_C = { owner: "#7c3aed", editor: "#2563eb", viewer: "#64748b" };
const ROLE_BG = { owner: "#7c3aed18", editor: "#2563eb15", viewer: "#64748b12" };

function membershipLabel(entry, members) {
  const email = entry.email || "";
  const byMember = (members || []).find((m) => (m.email || "").toLowerCase() === email);
  if (byMember?.name) return byMember.name;
  const demo = email ? findLocalDemoUser(email) : null;
  if (demo?.name) return demo.name;
  return email || entry.userId || "Collaborator";
}

function samePrincipal(entry, user) {
  if (!entry || !user) return false;
  if (entry.userId && user.id && entry.userId === user.id) return true;
  if (entry.email && user.email && entry.email.toLowerCase() === user.email.toLowerCase()) return true;
  return false;
}

export function CollaboratorsPanel({ project, members, onUpdateProject, role, canManage }) {
  const th = useTheme();
  const showToast = useToast();
  const auth = useAuth();
  const actor = auth?.session?.user || null;
  const [email, setEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("viewer");
  const memberships = project?.memberships || [];
  const tIS = mkIS(th);
  const tSS = mkSS(th);

  const apply = (fn, successMessage) => {
    const next = runAuthorized(fn, (err) => showToast(err.message || "Could not update access.", "error"));
    if (!next) return false;
    onUpdateProject(next);
    if (successMessage) showToast(successMessage, "success");
    return true;
  };

  return (
    <div data-testid="project-collaborators" style={{ padding: "10px 12px 12px", borderBottom: `1px solid ${th.border}`, flexShrink: 0 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: th.textPrimary, letterSpacing: 0.2 }}>Access</div>
          <div style={{ fontSize: 10, color: th.textMuted, marginTop: 1 }}>
            {memberships.length} collaborator{memberships.length !== 1 ? "s" : ""}
          </div>
        </div>
      </div>

      {canManage && (
        <form
          data-testid="collaborator-invite"
          onSubmit={(e) => {
            e.preventDefault();
            const ok = apply(
              () =>
                inviteUser({
                  project,
                  email,
                  inviteRole,
                  role,
                  resolveUser: (value) => localIdentityFromEmail(value),
                }),
              "Invite added"
            );
            if (ok) {
              setEmail("");
              setInviteRole("viewer");
            }
          }}
          style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}
        >
          <input
            data-testid="collaborator-invite-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Invite by email"
            aria-label="Invite email"
            style={{ ...tIS, height: 30, fontSize: 12 }}
          />
          <div style={{ display: "flex", gap: 6 }}>
            <select
              data-testid="collaborator-invite-role"
              aria-label="Invite role"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              style={{ ...tSS, flex: 1, height: 30, fontSize: 12 }}
            >
              {PROJECT_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <button
              type="submit"
              data-testid="collaborator-invite-submit"
              disabled={!email.trim()}
              style={{
                padding: "0 12px",
                height: 30,
                borderRadius: 7,
                border: "none",
                background: email.trim() ? th.accent : th.borderSub || th.border,
                color: "#fff",
                cursor: email.trim() ? "pointer" : "not-allowed",
                fontSize: 11,
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              Invite
            </button>
          </div>
        </form>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: 220, overflowY: "auto" }}>
        {memberships.map((entry, index) => {
          const isYou = samePrincipal(entry, actor);
          const label = membershipLabel(entry, members);
          const key = entry.userId || entry.email || String(index);
          return (
            <div
              key={key}
              data-testid={`collaborator-row-${entry.email || entry.userId || index}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 8px",
                borderRadius: 8,
                border: `1px solid ${th.border}66`,
                background: th.night ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.015)",
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: th.textPrimary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {label}
                  </span>
                  {isYou && (
                    <span style={{ fontSize: 9, fontWeight: 700, color: th.accent, textTransform: "uppercase", letterSpacing: 0.4 }}>You</span>
                  )}
                </div>
                {entry.email && label !== entry.email && (
                  <div style={{ fontSize: 10, color: th.textMuted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{entry.email}</div>
                )}
              </div>
              {canManage ? (
                <select
                  aria-label={`Role for ${label}`}
                  data-testid={`collaborator-role-${entry.email || entry.userId || index}`}
                  value={entry.role}
                  onChange={(e) =>
                    apply(
                      () => updateRole({ project, target: entry, nextRole: e.target.value, role }),
                      "Role updated"
                    )
                  }
                  style={{ ...tSS, width: 84, height: 26, fontSize: 11, padding: "2px 6px" }}
                >
                  {PROJECT_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              ) : (
                <span
                  style={{
                    fontSize: 9,
                    fontWeight: 700,
                    padding: "2px 6px",
                    borderRadius: 10,
                    background: ROLE_BG[entry.role] || "transparent",
                    color: ROLE_C[entry.role] || th.textMuted,
                    textTransform: "uppercase",
                    letterSpacing: 0.4,
                    flexShrink: 0,
                  }}
                >
                  {entry.role}
                </span>
              )}
              {canManage && !isYou && (
                <button
                  type="button"
                  data-testid={`collaborator-remove-${entry.email || entry.userId || index}`}
                  aria-label={`Remove ${label}`}
                  title="Remove access"
                  onClick={() =>
                    apply(
                      () => removeMembership({ project, target: entry, role }),
                      "Access removed"
                    )
                  }
                  style={{ background: "none", border: "none", color: th.textFaint, cursor: "pointer", fontSize: 12, padding: "2px 4px" }}
                >
                  ✕
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
