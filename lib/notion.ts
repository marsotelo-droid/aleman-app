import { Client } from '@notionhq/client';

const notion = new Client({
  auth: process.env.NOTION_TOKEN,
});

export interface Word {
  id: string;
  wort: string;
  artikel: 'der' | 'die' | 'das';
  plural: string;
  espanol: string;
  beispiel: string;
  kategorie: string;
}

export interface GrammarRule {
  id: string;
  regel: string;
  erklarung: string;
  beispiele: string;
  woche: number;
}

export async function getVocabulary(): Promise<Word[]> {
  const response = await notion.databases.query({
    database_id: process.env.NOTION_VOCABULARY_DB!,
  });

  return response.results.map((page: any) => ({
    id: page.id,
    wort: page.properties.Wort?.title?.[0]?.plain_text || '',
    artikel: page.properties.Artikel?.select?.name?.toLowerCase() || 'der',
    plural: page.properties.Plural?.rich_text?.[0]?.plain_text || '',
    espanol: page.properties.Español?.rich_text?.[0]?.plain_text || '',
    beispiel: page.properties.Beispiel?.rich_text?.[0]?.plain_text || '',
    kategorie: page.properties.Kategorie?.select?.name || '',
  }));
}

export async function getGrammarRules(): Promise<GrammarRule[]> {
  const response = await notion.databases.query({
    database_id: process.env.NOTION_GRAMMAR_DB!,
  });

  return response.results.map((page: any) => ({
    id: page.id,
    regel: page.properties.Regel?.title?.[0]?.plain_text || '',
    erklarung: page.properties.Erklärung?.rich_text?.[0]?.plain_text || '',
    beispiele: page.properties.Beispiele?.rich_text?.[0]?.plain_text || '',
    woche: page.properties.Woche?.number || 1,
  }));
}

export async function addWord(word: Omit<Word, 'id'>): Promise<void> {
  await notion.pages.create({
    parent: { database_id: process.env.NOTION_VOCABULARY_DB! },
    properties: {
      Wort: { title: [{ text: { content: word.wort } }] },
      Artikel: { select: { name: word.artikel } },
      Plural: { rich_text: [{ text: { content: word.plural } }] },
      Español: { rich_text: [{ text: { content: word.espanol } }] },
      Beispiel: { rich_text: [{ text: { content: word.beispiel } }] },
      Kategorie: { select: { name: word.kategorie } },
    },
  });
}
