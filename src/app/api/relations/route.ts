import { NextResponse } from 'next/server';
import { getAllTableForeignKeys } from '@/lib/db';

export async function GET() {
  try {
    const foreignKeys = await getAllTableForeignKeys();
    return NextResponse.json({ foreignKeys });
  } catch (error) {
    console.error('Error fetching relations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch table relations' },
      { status: 500 }
    );
  }
}
