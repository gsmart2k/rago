export const metadata = { title: "Security — RAGO Admin" };

export default function SecuritySettingsPage() {
  return (
    <div className="border border-ink/10 rounded-lg bg-obsidian-soft p-5 max-w-lg space-y-4">
      <div>
        <h2 className="text-sm font-medium text-ink">Authentication</h2>
        <p className="text-xs text-gray-soft mt-1">
          Sessions are JSON Web Tokens signed with <code className="text-ink">AUTH_SECRET</code>, issued by Auth.js. Passwords are hashed
          with bcrypt (12 rounds) and never stored in plain text.
        </p>
      </div>
      <div>
        <h2 className="text-sm font-medium text-ink">Admin Access</h2>
        <p className="text-xs text-gray-soft mt-1">
          Every <code className="text-ink">/admin</code> route is protected at two layers: Next.js Middleware blocks the request before
          it renders, and every Server Action re-checks the session role before touching the database.
        </p>
      </div>
      <div>
        <h2 className="text-sm font-medium text-ink">Recommendations</h2>
        <ul className="text-xs text-gray-soft mt-1 space-y-1 list-disc list-inside">
          <li>Rotate <code className="text-ink">AUTH_SECRET</code> and the default admin password before any real deployment.</li>
          <li>Keep the Super Admin role limited to a small number of trusted accounts.</li>
          <li>Review the User Roles page periodically for accounts that no longer need access.</li>
        </ul>
      </div>
    </div>
  );
}
