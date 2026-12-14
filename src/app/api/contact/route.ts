import { NextResponse, type NextRequest } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { contactSchema, rateLimited } from '@/lib/server/contact';

export const runtime = 'nodejs';
const MAX_BYTES = 16 * 1024;

function json(status: number, body: object) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(req: NextRequest) {
  // 1. Même origine uniquement (protection CSRF)
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (!origin || !host || new URL(origin).host !== host) return json(403, { ok: false, error: 'origin' });

  // 2. Type et taille du contenu
  if (!req.headers.get('content-type')?.includes('application/json')) return json(415, { ok: false, error: 'type' });
  const raw = await req.text();
  if (raw.length > MAX_BYTES) return json(413, { ok: false, error: 'size' });

  // 3. Limitation de débit par adresse IP (hachée, jamais stockée en clair)
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'local';
  const ipHash = crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16);
  if (rateLimited(ipHash)) return json(429, { ok: false, error: 'rate' });

  // 4. Validation et nettoyage
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return json(400, { ok: false, error: 'json' }); }
  const parsed = contactSchema.safeParse(data);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? 'form');
      if (!fields[k]) fields[k] = ['tooShort', 'tooLong', 'invalidEmail', 'required'].includes(issue.message) ? issue.message : 'required';
    }
    // Champ piège rempli ou envoi instantané : réponse neutre, rien n'est enregistré.
    if (fields.website) return json(202, { ok: true });
    return json(422, { ok: false, error: 'validation', fields });
  }
  const msg = parsed.data;
  if (Date.now() - msg.ts < 3000) return json(202, { ok: true });

  const record = {
    id: crypto.randomUUID(),
    receivedAt: new Date().toISOString(),
    locale: msg.locale,
    name: msg.name,
    email: msg.email,
    organisation: msg.organisation,
    subject: msg.subject,
    message: msg.message,
    ipHash,
  };

  // 5. Acheminement : webhook sécurisé si configuré, sinon file locale hors du dossier public.
  try {
    const hook = process.env.CONTACT_WEBHOOK_URL;
    if (hook) {
      const body = JSON.stringify(record);
      const sig = process.env.CONTACT_WEBHOOK_SECRET ? crypto.createHmac('sha256', process.env.CONTACT_WEBHOOK_SECRET).update(body).digest('hex') : undefined;
      const res = await fetch(hook, { method: 'POST', headers: { 'content-type': 'application/json', ...(sig ? { 'x-signature-sha256': sig } : {}) }, body, signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(`webhook ${res.status}`);
    } else {
      const dir = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.CONTACT_STORE_DIR || 'var/contact');
      await fs.mkdir(dir, { recursive: true, mode: 0o700 });
      await fs.appendFile(path.join(dir, `${record.receivedAt.slice(0, 7)}.jsonl`), `${JSON.stringify(record)}\n`, { mode: 0o600 });
    }
  } catch (err) {
    console.error('[contact] acheminement impossible', err instanceof Error ? err.message : err);
    return json(503, { ok: false, error: 'delivery' });
  }
  return json(201, { ok: true, id: record.id });
}

export function GET() {
  return json(405, { ok: false });
}
