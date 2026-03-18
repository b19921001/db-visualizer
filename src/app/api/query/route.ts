import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, validateReadOnlyQuery } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sql, limit = 1000 } = body;

    if (!sql || typeof sql !== 'string') {
      return NextResponse.json(
        { error: 'SQL query is required' },
        { status: 400 }
      );
    }

    if (!validateReadOnlyQuery(sql)) {
      return NextResponse.json(
        { error: 'Only SELECT queries are allowed' },
        { status: 403 }
      );
    }

    const result = await executeQuery(sql, limit);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error executing query:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: `Query execution failed: ${errorMessage}` },
      { status: 500 }
    );
  }
}
