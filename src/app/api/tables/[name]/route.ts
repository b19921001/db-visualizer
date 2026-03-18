import { NextRequest, NextResponse } from 'next/server';
import {
  getTableColumns,
  getTableIndexes,
  getTableForeignKeys,
  getTableStats,
  getTableData,
} from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await params;
    const searchParams = request.nextUrl.searchParams;
    const action = searchParams.get('action');

    if (action === 'columns') {
      const columns = await getTableColumns(name);
      return NextResponse.json({ columns });
    }

    if (action === 'indexes') {
      const indexes = await getTableIndexes(name);
      return NextResponse.json({ indexes });
    }

    if (action === 'foreign-keys') {
      const foreignKeys = await getTableForeignKeys(name);
      return NextResponse.json({ foreignKeys });
    }

    if (action === 'stats') {
      const stats = await getTableStats(name);
      return NextResponse.json({ stats });
    }

    if (action === 'data') {
      const page = parseInt(searchParams.get('page') || '1');
      const pageSize = parseInt(searchParams.get('pageSize') || '50');
      const sortBy = searchParams.get('sortBy') || undefined;
      const sortOrder = (searchParams.get('sortOrder') || 'asc') as 'asc' | 'desc';
      const searchColumn = searchParams.get('searchColumn') || undefined;
      const searchValue = searchParams.get('searchValue') || undefined;

      const data = await getTableData(
        name,
        page,
        pageSize,
        sortBy,
        sortOrder,
        searchColumn,
        searchValue
      );
      return NextResponse.json(data);
    }

    const [columns, indexes, foreignKeys, stats] = await Promise.all([
      getTableColumns(name),
      getTableIndexes(name),
      getTableForeignKeys(name),
      getTableStats(name),
    ]);

    return NextResponse.json({
      tableName: name,
      columns,
      indexes,
      foreignKeys,
      stats,
    });
  } catch (error) {
    console.error('Error fetching table info:', error);
    return NextResponse.json(
      { error: 'Failed to fetch table information' },
      { status: 500 }
    );
  }
}
