"use client";

import { KeyRound } from "lucide-react";
import { Card } from "./ui";

const Code = ({ children }) => (
  <code className="rounded bg-slate-100 dark:bg-white/10 px-1.5 py-0.5 text-[12px] font-mono text-slate-700 dark:text-slate-200">
    {children}
  </code>
);

export default function GaSetupCard({ missing = [] }) {
  return (
    <Card className="p-6">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-[#E8F4FC] dark:bg-[#1A9EDB]/15 flex items-center justify-center flex-shrink-0">
          <KeyRound className="h-5 w-5 text-[#1A9EDB]" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-800 dark:text-white">Connect Google Analytics</h2>
          <p className="text-sm text-slate-500 dark:text-slate-300 mt-1">
            The tracking tag is already on the site. To show the numbers here, the dashboard reads your
            GA4 property through a read-only Google service account.
          </p>

          <ol className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-200 list-decimal pl-5">
            <li>
              In <strong>Google Cloud Console</strong>, enable <em>Google Analytics Data API</em>, create a
              service account and download its JSON key.
            </li>
            <li>
              In <strong>GA4 → Admin → Property access management</strong>, add the service account e-mail
              with the <strong>Viewer</strong> role.
            </li>
            <li>
              In <strong>GA4 → Admin → Property details</strong>, copy the numeric <strong>Property ID</strong>{" "}
              (not the <Code>G-…</Code> measurement id).
            </li>
            <li>
              Add these environment variables (Vercel → Settings → Environment Variables) and redeploy:
              <ul className="mt-2 space-y-1.5 pl-1">
                <li>
                  <Code>GA_PROPERTY_ID</Code> — the numeric property id
                </li>
                <li>
                  <Code>GA_CLIENT_EMAIL</Code> and <Code>GA_PRIVATE_KEY</Code> — from the JSON key
                </li>
                <li className="text-slate-400">
                  …or just <Code>GA_SERVICE_ACCOUNT_JSON</Code> with the whole JSON key pasted in
                </li>
              </ul>
            </li>
          </ol>

          {missing.length > 0 && (
            <p className="mt-4 text-xs text-slate-400">
              Still missing: {missing.map((name, i) => (
                <span key={name}>
                  {i > 0 && ", "}
                  <Code>{name}</Code>
                </span>
              ))}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
