import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const PROFILE_PATH = '.aitoolkit/profile.json';
export const DOMAINS = [
  'requirements',
  'design',
  'architecture',
  'implementation',
  'testing',
  'security',
  'data',
  'api',
  'review',
  'delivery',
];
export const LEVELS = ['auto', 'beginner', 'intermediate', 'advanced'];
export const EXPLAIN_LEVELS = ['auto', 'concise', 'brief', 'walkthrough'];

export function defaultProfile() {
  return {
    default: 'auto',
    experience: Object.fromEntries(DOMAINS.map((domain) => [domain, 'auto'])),
    explain: 'auto',
    language: 'en',
  };
}

export function validateProfile(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('profile must be a JSON object');
  }
  const profile = defaultProfile();
  profile.default = raw.default ?? profile.default;
  profile.explain = raw.explain ?? profile.explain;
  profile.language = raw.language ?? profile.language;
  if (raw.experience && typeof raw.experience === 'object') {
    for (const [domain, level] of Object.entries(raw.experience)) {
      if (!DOMAINS.includes(domain)) throw new Error(`unknown domain: ${domain}`);
      profile.experience[domain] = level;
    }
  }
  if (!LEVELS.includes(profile.default)) {
    throw new Error(`invalid default level: ${profile.default}`);
  }
  for (const domain of DOMAINS) {
    if (!LEVELS.includes(profile.experience[domain])) {
      throw new Error(`invalid level for ${domain}: ${profile.experience[domain]}`);
    }
  }
  if (!EXPLAIN_LEVELS.includes(profile.explain)) {
    throw new Error(`invalid explain level: ${profile.explain}`);
  }
  if (typeof profile.language !== 'string' || profile.language.trim() === '') {
    throw new Error('language must be a non-empty string');
  }
  return profile;
}

export async function loadProfile(root = process.cwd()) {
  const file = path.join(root, PROFILE_PATH);
  if (!existsSync(file)) return defaultProfile();
  let raw;
  try {
    raw = JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    throw new Error(`${PROFILE_PATH} is not valid JSON: ${error.message}`);
  }
  return validateProfile(raw);
}

export async function saveProfile(root, profile) {
  const validated = validateProfile(profile);
  const file = path.join(root, PROFILE_PATH);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(validated, null, 2)}\n`, 'utf8');
  return validated;
}

export async function setExperience(root, domain, level) {
  if (!DOMAINS.includes(domain)) throw new Error(`unknown domain: ${domain}`);
  if (!LEVELS.includes(level)) throw new Error(`invalid level: ${level}`);
  const profile = await loadProfile(root);
  profile.experience[domain] = level;
  return saveProfile(root, profile);
}

export async function setExplain(root, level) {
  if (!EXPLAIN_LEVELS.includes(level)) throw new Error(`invalid explain level: ${level}`);
  const profile = await loadProfile(root);
  profile.explain = level;
  return saveProfile(root, profile);
}

export async function setLanguage(root, language) {
  if (typeof language !== 'string' || language.trim() === '') {
    throw new Error('language must be a non-empty string');
  }
  const profile = await loadProfile(root);
  profile.language = language.trim();
  return saveProfile(root, profile);
}

export function explainFor(profile, domain, { conceptNew = false } = {}) {
  if (profile.explain !== 'auto') return profile.explain;
  const level = profile.experience[domain] ?? profile.default;
  if (level === 'beginner') return conceptNew ? 'walkthrough' : 'brief';
  if (level === 'intermediate') return 'brief';
  return 'concise';
}

export function renderProfile(profile) {
  const lines = [
    `default: ${profile.default}`,
    `explain: ${profile.explain}`,
    `language: ${profile.language}`,
    '',
  ];
  for (const domain of DOMAINS) {
    lines.push(`${domain.padEnd(14)} ${profile.experience[domain]}`);
  }
  return `${lines.join('\n')}\n`;
}
