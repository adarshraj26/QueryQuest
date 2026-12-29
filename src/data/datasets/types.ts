export interface DatasetColumnMeta {
  name: string;
  type: string;
  isPrimaryKey?: boolean;
  foreignKey?: { table: string; column: string };
}

export interface DatasetTableMeta {
  name: string;
  description: string;
  columns: DatasetColumnMeta[];
}

export interface DatasetDefinition {
  slug: string;
  name: string;
  category: "Learning" | "Analytics" | "Detective" | "Interview";
  description: string;
  pgSchemaSql: string;
  pgSeedSql: string;
  mysqlSchemaSql: string;
  mysqlSeedSql: string;
  tables: DatasetTableMeta[];
}
