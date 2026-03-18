import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'gest_realtime',
  user: process.env.DB_USER || 'gest',
  password: process.env.DB_PASS || 'gest123',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export interface TableInfo {
  table_name: string;
  table_type: string;
}

export interface ColumnInfo {
  column_name: string;
  data_type: string;
  is_nullable: string;
  column_default: string | null;
  character_maximum_length: number | null;
}

export interface IndexInfo {
  indexname: string;
  indexdef: string;
}

export interface ForeignKeyInfo {
  constraint_name: string;
  column_name: string;
  foreign_table_name: string;
  foreign_column_name: string;
}

export interface TableStats {
  row_count: number;
  table_size: string;
}

export async function getTables(): Promise<TableInfo[]> {
  const client = await pool.connect();
  try {
    const result = await client.query(`
      SELECT table_name, table_type 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    return result.rows;
  } finally {
    client.release();
  }
}

export async function getTableColumns(tableName: string): Promise<ColumnInfo[]> {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `
      SELECT column_name, data_type, is_nullable, column_default, character_maximum_length
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = $1
      ORDER BY ordinal_position
      `,
      [tableName]
    );
    return result.rows;
  } finally {
    client.release();
  }
}

export async function getTableIndexes(tableName: string): Promise<IndexInfo[]> {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `
      SELECT indexname, indexdef
      FROM pg_indexes
      WHERE schemaname = 'public' AND tablename = $1
      `,
      [tableName]
    );
    return result.rows;
  } finally {
    client.release();
  }
}

export async function getTableForeignKeys(tableName: string): Promise<ForeignKeyInfo[]> {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `
      SELECT
        tc.constraint_name,
        kcu.column_name,
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name
      FROM information_schema.table_constraints AS tc
      JOIN information_schema.key_column_usage AS kcu
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      JOIN information_schema.constraint_column_usage AS ccu
        ON ccu.constraint_name = tc.constraint_name
        AND ccu.table_schema = tc.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_name = $1
        AND tc.table_schema = 'public'
      `,
      [tableName]
    );
    return result.rows;
  } finally {
    client.release();
  }
}

export async function getTableStats(tableName: string): Promise<TableStats> {
  const client = await pool.connect();
  try {
    const countResult = await client.query(`SELECT COUNT(*) FROM ${tableName}`);
    const sizeResult = await client.query(
      `SELECT pg_size_pretty(pg_total_relation_size($1)) as table_size`,
      [tableName]
    );
    return {
      row_count: parseInt(countResult.rows[0].count),
      table_size: sizeResult.rows[0].table_size,
    };
  } finally {
    client.release();
  }
}

export function validateReadOnlyQuery(sql: string): boolean {
  const normalizedSql = sql.trim().toLowerCase();
  const forbiddenKeywords = ['insert', 'update', 'delete', 'drop', 'alter', 'create', 'truncate', 'grant', 'revoke'];
  
  for (const keyword of forbiddenKeywords) {
    const regex = new RegExp(`\\b${keyword}\\b`, 'i');
    if (regex.test(normalizedSql)) {
      return false;
    }
  }
  
  if (!normalizedSql.startsWith('select') && !normalizedSql.startsWith('explain') && !normalizedSql.startsWith('with')) {
    return false;
  }
  
  return true;
}

export async function executeQuery(sql: string, limit = 1000) {
  const client = await pool.connect();
  try {
    const limitedSql = sql.includes('LIMIT') ? sql : `${sql} LIMIT ${limit}`;
    const result = await client.query(limitedSql);
    return {
      rows: result.rows,
      rowCount: result.rowCount,
      fields: result.fields.map((f: { name: string; dataTypeID: number }) => ({ name: f.name, dataTypeID: f.dataTypeID })),
    };
  } finally {
    client.release();
  }
}

export async function getTableData(
  tableName: string,
  page = 1,
  pageSize = 50,
  sortBy?: string,
  sortOrder: 'asc' | 'desc' = 'asc',
  searchColumn?: string,
  searchValue?: string
) {
  const client = await pool.connect();
  try {
    let whereClause = '';
    const params: (string | number)[] = [];
    
    if (searchColumn && searchValue) {
      whereClause = `WHERE ${searchColumn}::text ILIKE $1`;
      params.push(`%${searchValue}%`);
    }
    
    const offset = (page - 1) * pageSize;
    const orderClause = sortBy ? `ORDER BY ${sortBy} ${sortOrder.toUpperCase()}` : '';
    
    const countQuery = `SELECT COUNT(*) FROM ${tableName} ${whereClause}`;
    const countResult = await client.query(countQuery, params);
    const totalCount = parseInt(countResult.rows[0].count);
    
    const dataQuery = `SELECT * FROM ${tableName} ${whereClause} ${orderClause} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(pageSize, offset);
    
    const dataResult = await client.query(dataQuery, params);
    
    return {
      rows: dataResult.rows,
      totalCount,
      totalPages: Math.ceil(totalCount / pageSize),
      currentPage: page,
    };
  } finally {
    client.release();
  }
}

export async function getAllTableForeignKeys(): Promise<Array<{
  table_name: string;
  column_name: string;
  foreign_table_name: string;
  foreign_column_name: string;
}>> {
  const client = await pool.connect();
  try {
    const result = await client.query(`
      SELECT
        tc.table_name,
        kcu.column_name,
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name
      FROM information_schema.table_constraints AS tc
      JOIN information_schema.key_column_usage AS kcu
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      JOIN information_schema.constraint_column_usage AS ccu
        ON ccu.constraint_name = tc.constraint_name
        AND ccu.table_schema = tc.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_schema = 'public'
    `);
    return result.rows;
  } finally {
    client.release();
  }
}

export { pool };
