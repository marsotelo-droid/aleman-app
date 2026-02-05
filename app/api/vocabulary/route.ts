import { NextResponse } from 'next/server';
import { getVocabulary } from '@/lib/notion';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const vocabulary = await getVocabulary();
    return NextResponse.json(vocabulary);
  } catch (error) {
    console.error('Error fetching vocabulary:', error);
    return NextResponse.json(
      { error: 'Failed to fetch vocabulary' },
      { status: 500 }
    );
  }
}
