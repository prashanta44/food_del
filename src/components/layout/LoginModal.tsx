import { useId, useState, type FormEvent, type ReactNode } from "react";
import { DEMO_ADMIN, DEMO_USER, GUEST } from "../../data/seed";
import { useStore } from "../../store/store";
import { useUI } from "../../store/ui";
import type { Session } from "../../types";
import { Dialog, DialogClose } from "../ui/Dialog";
import { ArrowIcon, ShieldIcon, UserIcon } from "../ui/Icons";
import { DemoBadge } from "../ui/Tags";

export function LoginModal() {
  const { loginOpen, setLoginOpen } = useUI();
  const titleId = useId();
  const descId = useId();
  return (
    <Dialog open={loginOpen} onClose={() => setLoginOpen(false)} labelledBy={titleId} describedBy={descId} width="max-w-md">
      <LoginBody titleId={titleId} descId={descId} />
    </Dialog>
  );
}

function LoginBody({ titleId, descId }: { titleId: string; descId: string }) {
  const { setLoginOpen, go, notify, view } = useUI();
  const { state, setSession } = useStore();
  const { session } = state;
  const [email, setEmail] = useState(session.email ?? DEMO_USER.email ?? "");
  const [role, setRole] = useState<"user" | "admin">(session.role === "admin" ? "admin" : "user");
  const emailId = useId();
  const roleId = useId();

  const close = () => setLoginOpen(false);

  const signIn = (s: Session) => {
    setSession(s);
    close();
    notify(`Signed in as ${s.name} (demo)`);
    if (s.role === "admin") go("admin");
  };

  const signOut = () => {
    setSession(GUEST);
    close();
    notify("Signed out — browsing as Guest");
    if (view !== "store") go("store");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const local = email.split("@")[0]?.trim();
    const name = local ? local.replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : role === "admin" ? "Demo Admin" : "Demo User";
    signIn({ role, name, email: email.trim() || (role === "admin" ? DEMO_ADMIN.email : DEMO_USER.email) });
  };

  return (
    <div className="overflow-y-auto">
      <div className="flex items-start justify-between gap-4 px-6 pt-6 sm:px-7">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <DemoBadge tone="accent">Prototype</DemoBadge>
          </div>
          <h2 id={titleId} className="text-[28px] leading-tight">Demo access</h2>
          <p id={descId} className="mt-1.5 text-sm text-ink-soft">
            No real accounts, passwords, or payments. Pick a role to explore the storefront or the kitchen workspace.
          </p>
        </div>
        <DialogClose onClick={close} />
      </div>

      <div className="px-6 pb-6 pt-5 sm:px-7">
        <p className="mb-3 text-[13px] text-ink-faint">
          Currently browsing as <strong className="font-semibold text-ink">{session.role === "guest" ? "Guest" : `${session.name} · ${session.role === "admin" ? "Admin" : "User"}`}</strong>
        </p>

        <div className="grid gap-2.5">
          <RoleButton
            icon={<UserIcon />}
            title="Continue as Demo User"
            body="Order, then follow your demo order history."
            active={session.role === "user"}
            onClick={() => signIn(DEMO_USER)}
          />
          <RoleButton
            icon={<ShieldIcon />}
            title="Continue as Demo Admin"
            body="Manage the menu and move orders through the kitchen."
            active={session.role === "admin"}
            dark
            onClick={() => signIn(DEMO_ADMIN)}
          />
        </div>

        <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-ink-faint">
          <span className="h-px flex-1 bg-line" /> or use the demo form <span className="h-px flex-1 bg-line" />
        </div>

        <form onSubmit={onSubmit} className="grid gap-3.5" noValidate>
          <div>
            <label htmlFor={emailId} className="field-label">
              Email <span className="text-ink-faint">(not validated)</span>
            </label>
            <input id={emailId} className="field" type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label htmlFor={roleId} className="field-label">
              Role
            </label>
            <select id={roleId} className="field" value={role} onChange={(e) => setRole(e.target.value as "user" | "admin")}>
              <option value="user">User — customer</option>
              <option value="admin">Admin — kitchen workspace</option>
            </select>
          </div>
          <p className="rounded-xl bg-paper-2 px-3.5 py-2.5 text-[13px] text-ink-soft">Password not required — this login is a demo and stores nothing beyond this browser.</p>
          <button type="submit" className="btn btn-ink">
            Continue (Demo) <ArrowIcon width={16} height={16} />
          </button>
        </form>

        {session.role !== "guest" && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <span className="text-[13px] text-ink-faint">Done exploring?</span>
            <div className="flex gap-2">
              <button type="button" className="btn btn-quiet btn-sm" onClick={() => signIn(session.role === "admin" ? DEMO_USER : DEMO_ADMIN)}>
                Switch to {session.role === "admin" ? "User" : "Admin"}
              </button>
              <button type="button" className="btn btn-quiet btn-sm" onClick={signOut}>
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function RoleButton({
  icon,
  title,
  body,
  onClick,
  active,
  dark,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  onClick: () => void;
  active?: boolean;
  dark?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-300 ease-out-soft hover:-translate-y-0.5 hover:shadow-card ${
        dark ? "border-ink bg-ink text-cream" : "border-line bg-cream hover:border-ink/30"
      }`}
    >
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${dark ? "bg-cream/10" : "bg-accent-soft text-accent-deep"}`}>{icon}</span>
      <span className="flex-1">
        <span className="flex items-center gap-2 font-semibold">
          {title}
          {active && <span className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${dark ? "text-cream/60" : "text-ink-faint"}`}>Current</span>}
        </span>
        <span className={`mt-0.5 block text-[13px] ${dark ? "text-cream/70" : "text-ink-soft"}`}>{body}</span>
      </span>
      <ArrowIcon width={18} height={18} className="transition-transform duration-300 group-hover:translate-x-1" />
    </button>
  );
}
