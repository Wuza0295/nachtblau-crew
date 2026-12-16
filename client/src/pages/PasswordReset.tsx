import { useState, type FormEvent } from "react";
import { Link } from "wouter";
import AuthShell from "../components/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const token = new URLSearchParams(window.location.search).get("token") ?? "";
if (token) window.history.replaceState(null, "", window.location.pathname);

export default function PasswordReset() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/crew/password-reset.php", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(token ? { action: "complete", token, password, passwordConfirm: confirm } : { action: "request", email })
      });
      const result = await response.json() as { error?: string; success?: boolean };
      if (!response.ok || !result.success) throw new Error(result.error ?? "Anfrage fehlgeschlagen.");
      setMessage(token ? "Das Passwort wurde geändert. Du kannst dich erneut anmelden." : "Falls ein bestätigtes Konto existiert, erhältst du einen Link zur Wiederherstellung.");
    } catch (e) { setError(e instanceof Error ? e.message : "Anfrage fehlgeschlagen."); }
    finally { setPending(false); }
  }
  return <AuthShell title="Passwort wiederherstellen" subtitle={token ? "Wähle ein neues Passwort." : "Gib die E-Mail-Adresse deines Kontos ein."}>
    <form className="space-y-4" onSubmit={submit}>
      {token ? <>
        <Label htmlFor="reset-password">Neues Passwort</Label>
        <Input id="reset-password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={password} onChange={e => setPassword(e.target.value)} />
        <Label htmlFor="reset-confirm">Passwort wiederholen</Label>
        <Input id="reset-confirm" type="password" autoComplete="new-password" required value={confirm} onChange={e => setConfirm(e.target.value)} />
      </> : <>
        <Label htmlFor="reset-email">E-Mail</Label>
        <Input id="reset-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
      </>}
      <Button type="submit" disabled={pending || Boolean(message)}>{token ? "Passwort ändern" : "Link anfordern"}</Button>
      {message && <p role="status">{message}</p>}
      {error && <p role="alert" className="text-destructive">{error}</p>}
    </form>
    <p className="mt-4"><Link href="/anmelden" className="text-primary">Zur Anmeldung</Link></p>
  </AuthShell>;
}
