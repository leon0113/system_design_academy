import { parseGlossary } from '@/lib/glossary';
import glossaryMarkdown from '../../docs/GLOSSARY.md?raw';

/** Glossary entries from docs/GLOSSARY.md, the single source of each term's Bangla wording. */
export const glossary = parseGlossary(glossaryMarkdown);
