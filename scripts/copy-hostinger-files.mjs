import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
const api = resolve(dist, 'api');

mkdirSync(api, { recursive: true });
cpSync(resolve(root, '.htaccess'), resolve(dist, '.htaccess'));
cpSync(resolve(root, 'api', 'ai-reasoning.php'), resolve(api, 'ai-reasoning.php'));
cpSync(resolve(root, 'api', 'generate-story-dilemma.php'), resolve(api, 'generate-story-dilemma.php'));
cpSync(resolve(root, 'api', 'personality-dossier-careers.php'), resolve(api, 'personality-dossier-careers.php'));
cpSync(resolve(root, 'api', 'ai-coach-agentic.php'), resolve(api, 'ai-coach-agentic.php'));
cpSync(resolve(root, 'api', 'sims-director.php'), resolve(api, 'sims-director.php'));
cpSync(resolve(root, 'api', 'gemini-key.php'), resolve(api, 'gemini-key.php'));

if (!existsSync(resolve(dist, 'assets', 'Characters', 'starlight.png'))) {
  throw new Error('Character assets were not copied into dist/assets/Characters');
}
if (!existsSync(resolve(dist, 'assets', 'image', 'Poster_intro.png'))) {
  throw new Error('Intro poster was not copied into dist/assets');
}

console.log('Hostinger files copied to dist/.htaccess and dist/api/');
