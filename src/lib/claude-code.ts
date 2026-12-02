import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Local-only AI provider: runs the Claude Code program on this computer, so Joy can use your own
 * Claude login instead of an API key. Only meant for personal use on your own machine.
 * Enable with JOY_PROVIDER=claude-code. For unattended use set CLAUDE_CODE_OAUTH_TOKEN (from `claude setup-token`).
 */
export function findClaudeBinary(): string | null {
  const fromEnv = process.env.CLAUDE_CODE_PATH;
  if (fromEnv) return existsSync(fromEnv) ? fromEnv : null;
  const root = join(homedir(), "Library/Application Support/Claude/claude-code");
  try {
    for (const v of readdirSync(root).sort().reverse()) {
      for (const h of readdirSync(join(root, v))) {
        const p = join(root, v, h, "claude.app/Contents/MacOS/claude");
        if (existsSync(p)) return p;
      }
    }
  } catch { /* not installed here */ }
  return null;
}

export const claudeCodeEnabled = () => process.env.JOY_PROVIDER === "claude-code" && findClaudeBinary() !== null;

/** Streams the answer text. Rejects (via the stream) with a readable Dutch message when Claude Code fails. */
export function streamClaudeCode(opts: { system: string; prompt: string; signal?: AbortSignal }): ReadableStream<Uint8Array> {
  const bin = findClaudeBinary();
  return new ReadableStream({
    start(ctrl) {
      if (!bin) { ctrl.error(new Error("Claude Code is niet gevonden op deze computer.")); return; }
      const child = spawn(bin, ["-p", "--output-format", "text", "--tools", "", "--max-turns", "1", "--no-session-persistence", "--system-prompt", opts.system], {
        cwd: tmpdir(), env: process.env, stdio: ["pipe", "pipe", "pipe"],
      });
      let err = "", sent = false, failed = false;
      const authMsg = "Je Claude-login is verlopen. Draai `claude setup-token` en zet het token in .env.local als CLAUDE_CODE_OAUTH_TOKEN.";
      const kill = () => child.kill("SIGTERM");
      opts.signal?.addEventListener("abort", kill);
      const timer = setTimeout(kill, 120_000);
      child.stdout.on("data", (d: Buffer) => {
        if (failed) return;
        // Claude Code prints login problems on stdout; never show those as an answer
        if (!sent && /^(Failed to authenticate|Invalid API key|Please run \/login|Not logged in)/i.test(d.toString().trim())) {
          failed = true; ctrl.error(new Error(authMsg)); kill(); return;
        }
        sent = true; ctrl.enqueue(new Uint8Array(d));
      });
      child.stderr.on("data", (d: Buffer) => { err += d.toString(); });
      child.on("error", () => { clearTimeout(timer); ctrl.error(new Error("Claude Code kon niet starten.")); });
      child.on("close", (code) => {
        clearTimeout(timer);
        if (failed) return;
        if (code === 0 || sent) ctrl.close();
        else ctrl.error(new Error(/authenticate|login|token/i.test(err) ? authMsg : "Claude Code gaf een fout."));
      });
      child.stdin.on("error", () => {});
      child.stdin.end(opts.prompt);
    },
    cancel() { /* the abort signal handles teardown */ },
  });
}

export async function runClaudeCode(opts: { system: string; prompt: string; signal?: AbortSignal }): Promise<string> {
  const reader = streamClaudeCode(opts).getReader();
  const dec = new TextDecoder();
  let out = "";
  for (;;) { const { done, value } = await reader.read(); if (done) break; out += dec.decode(value, { stream: true }); }
  return out.trim();
}
