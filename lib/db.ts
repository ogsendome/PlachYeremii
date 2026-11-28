// SQLite persistence via Node's built-in node:sqlite. SERVER ONLY.
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { seed } from "./seed";

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "mentora.db");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, role TEXT NOT NULL, name TEXT NOT NULL, color TEXT, is_demo INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS classes (id TEXT PRIMARY KEY, teacher_id TEXT, name TEXT, subject TEXT, join_code TEXT UNIQUE, created_at INTEGER);
CREATE TABLE IF NOT EXISTS enrollments (class_id TEXT, student_id TEXT, joined_at INTEGER, PRIMARY KEY (class_id, student_id));
CREATE TABLE IF NOT EXISTS skills (id TEXT, class_id TEXT, name TEXT, description TEXT, col INTEGER, row INTEGER, ord INTEGER, PRIMARY KEY (id, class_id));
CREATE TABLE IF NOT EXISTS skill_edges (class_id TEXT, from_id TEXT, to_id TEXT);
CREATE TABLE IF NOT EXISTS misconceptions (tag TEXT PRIMARY KEY, skill_id TEXT, label TEXT, description TEXT);
CREATE TABLE IF NOT EXISTS materials (id TEXT PRIMARY KEY, owner_id TEXT, class_id TEXT, title TEXT, kind TEXT, status TEXT, text TEXT, pages INTEGER, summary TEXT, skills_json TEXT, created_at INTEGER);
CREATE TABLE IF NOT EXISTS chunks (id TEXT PRIMARY KEY, material_id TEXT, idx INTEGER, page INTEGER, heading TEXT, content TEXT, embedding TEXT);
CREATE TABLE IF NOT EXISTS assignments (id TEXT PRIMARY KEY, class_id TEXT, title TEXT, skill_id TEXT, summary TEXT, prompt_md TEXT, starter TEXT, tests_json TEXT, solution TEXT, solution_notes TEXT, policy TEXT, due_at INTEGER, created_at INTEGER);
CREATE TABLE IF NOT EXISTS assignment_progress (student_id TEXT, assignment_id TEXT, code TEXT, status TEXT, attempts INTEGER DEFAULT 0, hint_level INTEGER DEFAULT 0, last_hint_at INTEGER, passed INTEGER DEFAULT 0, total INTEGER DEFAULT 0, started_at INTEGER, completed_at INTEGER, PRIMARY KEY (student_id, assignment_id));
CREATE TABLE IF NOT EXISTS item_sets (id TEXT PRIMARY KEY, class_id TEXT, owner_id TEXT, title TEXT, kind TEXT, skill_id TEXT, assigned INTEGER DEFAULT 0, source TEXT, meta_json TEXT, created_at INTEGER);
CREATE TABLE IF NOT EXISTS items (id TEXT PRIMARY KEY, class_id TEXT, owner_id TEXT, set_id TEXT, skill_id TEXT, type TEXT, prompt TEXT, answer TEXT, options_json TEXT, explanation TEXT, difficulty INTEGER, bloom TEXT, approved INTEGER DEFAULT 1, source TEXT, created_at INTEGER);
CREATE TABLE IF NOT EXISTS attempts (id TEXT PRIMARY KEY, student_id TEXT, kind TEXT, assignment_id TEXT, item_id TEXT, skill_id TEXT, correct INTEGER, hint_level INTEGER DEFAULT 0, confidence INTEGER, misconception TEXT, duration_s INTEGER, answer TEXT, created_at INTEGER);
CREATE TABLE IF NOT EXISTS mastery (student_id TEXT, skill_id TEXT, p REAL, n INTEGER DEFAULT 0, updated_at INTEGER, PRIMARY KEY (student_id, skill_id));
CREATE TABLE IF NOT EXISTS reviews (student_id TEXT, item_id TEXT, card_json TEXT, due_at INTEGER, reps INTEGER DEFAULT 0, lapses INTEGER DEFAULT 0, PRIMARY KEY (student_id, item_id));
CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, student_id TEXT, type TEXT, skill_id TEXT, started_at INTEGER, seconds INTEGER);
CREATE TABLE IF NOT EXISTS chats (id TEXT PRIMARY KEY, student_id TEXT, title TEXT, mode TEXT, assignment_id TEXT, created_at INTEGER, updated_at INTEGER);
CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, chat_id TEXT, role TEXT, content TEXT, meta_json TEXT, created_at INTEGER);
CREATE TABLE IF NOT EXISTS help_requests (id TEXT PRIMARY KEY, student_id TEXT, assignment_id TEXT, skill_id TEXT, message TEXT, status TEXT, created_at INTEGER);
CREATE TABLE IF NOT EXISTS exit_tickets (id TEXT PRIMARY KEY, student_id TEXT, assignment_id TEXT, learned TEXT, confusing TEXT, created_at INTEGER);
CREATE TABLE IF NOT EXISTS test_results (student_id TEXT, skill_id TEXT, kind TEXT, score REAL, created_at INTEGER);
CREATE TABLE IF NOT EXISTS presentations (id TEXT PRIMARY KEY, owner_id TEXT, class_id TEXT, title TEXT, skill_id TEXT, slides_json TEXT, created_at INTEGER);
CREATE TABLE IF NOT EXISTS roadmaps (student_id TEXT PRIMARY KEY, goal TEXT, target_date TEXT, plan_json TEXT, updated_at INTEGER);
CREATE TABLE IF NOT EXISTS concept_maps (id TEXT PRIMARY KEY, owner_id TEXT, title TEXT, map_json TEXT, created_at INTEGER);
CREATE INDEX IF NOT EXISTS idx_attempts_student ON attempts(student_id, created_at);
CREATE INDEX IF NOT EXISTS idx_attempts_skill ON attempts(skill_id);
CREATE INDEX IF NOT EXISTS idx_messages_chat ON messages(chat_id, created_at);
CREATE INDEX IF NOT EXISTS idx_chunks_material ON chunks(material_id);
`;

type G = typeof globalThis & { __mentoraDb?: DatabaseSync };

export function db(): DatabaseSync {
  const g = globalThis as G;
  if (g.__mentoraDb) return g.__mentoraDb;
  fs.mkdirSync(DB_DIR, { recursive: true });
  const fresh = !fs.existsSync(DB_FILE);
  const d = new DatabaseSync(DB_FILE);
  d.exec("PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;");
  d.exec(SCHEMA);
  g.__mentoraDb = d;
  const hasUsers = (d.prepare("SELECT COUNT(*) AS c FROM users").get() as any).c > 0;
  if (fresh || !hasUsers) seed(d);
  return d;
}

export function resetDb() {
  const g = globalThis as G;
  if (g.__mentoraDb) {
    g.__mentoraDb.close();
    g.__mentoraDb = undefined;
  }
  for (const f of [DB_FILE, DB_FILE + "-wal", DB_FILE + "-shm"]) {
    try {
      fs.unlinkSync(f);
    } catch {}
  }
  return db();
}

type P = (string | number | null | bigint | Uint8Array)[];
const norm = (params: unknown[]): P => params.map((v) => (v === undefined ? null : typeof v === "boolean" ? (v ? 1 : 0) : v)) as P;

export function all<T = any>(sql: string, ...params: unknown[]): T[] {
  return (db().prepare(sql).all(...norm(params)) as object[]).map((r) => ({ ...r })) as T[];
}
export function get<T = any>(sql: string, ...params: unknown[]): T | undefined {
  const r = db().prepare(sql).get(...norm(params)) as object | undefined;
  return (r ? { ...r } : undefined) as T | undefined;
}
export function run(sql: string, ...params: unknown[]) {
  return db().prepare(sql).run(...norm(params));
}
export function tx<T>(fn: () => T): T {
  const d = db();
  d.exec("BEGIN");
  try {
    const r = fn();
    d.exec("COMMIT");
    return r;
  } catch (e) {
    d.exec("ROLLBACK");
    throw e;
  }
}

export function uid(prefix = "") {
  return prefix + crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}

export function j<T = any>(s: string | null | undefined, fallback: T): T {
  if (!s) return fallback;
  try {
    return JSON.parse(s) as T;
  } catch {
    return fallback;
  }
}
