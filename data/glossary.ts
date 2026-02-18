import curriculum from '../curriculum.json';

export interface GlossaryItem {
  term: string;
  definition: string;
}

export const glossary: GlossaryItem[] = (curriculum as any).glossary ?? [];
