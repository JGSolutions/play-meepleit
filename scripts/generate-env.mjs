// Reads the .env file in the project root and writes src/environments/env.generated.ts.
// Run it with: node scripts/generate-env.mjs
// npm start, npm run build and npm run watch run it for you.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = resolve(root, '.env');
const outPath = resolve(root, 'src/environments/env.generated.ts');

const values = {};

if (existsSync(envPath)) {
    for (const rawLine of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;

        const separator = line.indexOf('=');
        if (separator === -1) continue;

        const key = line.slice(0, separator).trim();
        let value = line.slice(separator + 1).trim();

        const quoted =
            (value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"));
        if (quoted && value.length >= 2) value = value.slice(1, -1);

        values[key] = value;
    }
}

const pick = (name) => values[name] ?? '';
const quote = (value) => `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

const content = `// GENERATED FILE - do not edit and do not commit.
// Created by scripts/generate-env.mjs from the .env file.
export const generatedEnv = {
    firebaseApiKey: ${quote(pick('FIREBASE_API_KEY'))},
    algoliaAppId: ${quote(pick('ALGOLIA_APP_ID'))},
    algoliaApiKey: ${quote(pick('ALGOLIA_API_KEY'))},
};
`;

writeFileSync(outPath, content);

console.log(`Wrote ${outPath}`);

const missing = ['FIREBASE_API_KEY', 'ALGOLIA_APP_ID', 'ALGOLIA_API_KEY'].filter(
    (name) => !pick(name),
);

if (!existsSync(envPath)) {
    console.log('No .env file found. Copy .env.example to .env and fill in the values.');
} else if (missing.length > 0) {
    console.log(`Missing values in .env: ${missing.join(', ')}`);
}
