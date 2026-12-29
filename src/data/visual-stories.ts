import type { PipelineTraceResult } from "@/lib/sql-engine/animator";
import { ADVANCED_VISUAL_STORIES } from "./visual-stories-advanced";
import { EXTRA_VISUAL_STORIES } from "./visual-stories-extra";

export type VisualAppKind =
  | "products"
  | "employees"
  | "orders"
  | "roster"
  | "leaderboard"
  | "generic";

export interface VisualRow {
  /** Stable unique ID across steps so Framer Motion physically animates row reordering! */
  id: string;
  cells: Record<string, string | number | null>;
}

export interface VisualStoryStep {
  id: string;
  /** Short title shown in the bottom timeline stepper */
  label: string;
  /** Full heading shown in the right narrative card */
  heading: string;
  /** Uppercase badge on right narrative card */
  phase: "CONCEPT" | "SHUFFLE" | "ORDER" | "FILTER" | "JOIN" | "GROUP" | "WINDOW" | "LIMIT" | "RESULT";
  /** Clean narrative paragraphs; wrap inline SQL tokens in backticks */
  paragraphs: string[];
  /** SQL query corresponding to this step */
  sql: string;
  /** Columns visible in the Query Result card & right-hand Result Set */
  resultColumns: string[];
  /** Ordered result rows for this step (matched by stable row `id`!) */
  resultRows: VisualRow[];
  /** Optional database rows override (e.g., to dim/mark filtered or unmatched rows) */
  dbDimIds?: string[];
  /** Optional annotation chip floating above the Query Result card */
  resultAnnotation?: string;
  /** Optional UI sort pill text inside the APP mockup */
  appSortLabel?: string;
  /** Optional subtitle inside the APP mockup header */
  appSubtitle?: string;
  /** Row ID focused by default when entering this step */
  defaultFocusId?: string;
  /** Whether app cards should show a subtle green checkmark flow badge */
  flowBadgeText?: string;
  /** Optional visual legend label for the active border color */
  accentLegend?: string;
}

export interface VisualStory {
  id: string;
  moduleLabel: string;
  title: string;
  dbTableName: string;
  dbSecondaryTableName?: string;
  dbColumns: string[];
  dbRows: VisualRow[];
  dbSecondaryColumns?: string[];
  dbSecondaryRows?: VisualRow[];
  appKind: VisualAppKind;
  appUrl: string;
  appTitle: string;
  steps: VisualStoryStep[];
  /** Lesson slugs that automatically match this curated story */
  matchLessonSlugs: string[];
}

const PRODUCTS_DB: VisualRow[] = [
  { id: "p1", cells: { id: 1, name: "Lamp", category: "Lighting", price: 40, rating: 4.6 } },
  { id: "p2", cells: { id: 2, name: "Desk", category: "Furniture", price: 120, rating: 4.8 } },
  { id: "p3", cells: { id: 3, name: "Chair", category: "Furniture", price: 75, rating: 4.1 } },
  { id: "p4", cells: { id: 4, name: "Mug", category: "Kitchen", price: 12, rating: 4.9 } },
  { id: "p5", cells: { id: 5, name: "Rug", category: "Decor", price: 60, rating: 3.9 } },
  { id: "p6", cells: { id: 6, name: "Shelf", category: "Furniture", price: 90, rating: 4.3 } },
];

const EMPLOYEES_DB: VisualRow[] = [
  { id: "e1", cells: { id: 1, name: "Maya Patel", dept: "Engineering", salary: 145000, status: "Active", dept_id: 10 } },
  { id: "e2", cells: { id: 2, name: "Liam Chen", dept: "Design", salary: 112000, status: "Active", dept_id: 20 } },
  { id: "e3", cells: { id: 3, name: "Sofia Ruiz", dept: "Engineering", salary: 162000, status: "Active", dept_id: 10 } },
  { id: "e4", cells: { id: 4, name: "Noah Kim", dept: "Support", salary: 78000, status: "Leave", dept_id: 30 } },
  { id: "e5", cells: { id: 5, name: "Aria Brooks", dept: "Sales", salary: 96000, status: "Active", dept_id: null } },
  { id: "e6", cells: { id: 6, name: "Ethan Hale", dept: "Design", salary: 124000, status: "Active", dept_id: 20 } },
];

const DEPARTMENTS_DB: VisualRow[] = [
  { id: "d1", cells: { id: 10, name: "Engineering", floor: "4F" } },
  { id: "d2", cells: { id: 20, name: "Design", floor: "3F" } },
  { id: "d3", cells: { id: 30, name: "Support", floor: "2F" } },
];

const ORDERS_DB: VisualRow[] = [
  { id: "o1", cells: { id: 101, segment: "Enterprise", item: "Annual Plan", amount: 1200 } },
  { id: "o2", cells: { id: 102, segment: "Startup", item: "Team Plan", amount: 300 } },
  { id: "o3", cells: { id: 103, segment: "Enterprise", item: "Add-on Seats", amount: 650 } },
  { id: "o4", cells: { id: 104, segment: "Solo", item: "Pro Monthly", amount: 45 } },
  { id: "o5", cells: { id: 105, segment: "Startup", item: "API Pack", amount: 450 } },
  { id: "o6", cells: { id: 106, segment: "Enterprise", item: "SSO Module", amount: 900 } },
];

export const CURATED_VISUAL_STORIES: VisualStory[] = [
  {
    id: "order-by-limit",
    moduleLabel: "01 Tables & Queries",
    title: "ORDER BY & LIMIT",
    dbTableName: "products",
    dbColumns: ["id", "name", "category", "price", "rating"],
    dbRows: PRODUCTS_DB,
    appKind: "products",
    appUrl: "questshop.app/products",
    appTitle: "Products",
    matchLessonSlugs: [
      "order-by",
      "limit-and-offset",
      "limit-offset",
    ],
    steps: [
      {
        id: "no-order",
        label: "Rows have no promised order",
        heading: "Rows have no promised order",
        phase: "CONCEPT",
        paragraphs: [
          "The storefront asks for each product's name, price, and rating, and renders them in whichever order the database returns them.",
          "Without `ORDER BY`, row order is never guaranteed. It often resembles insertion order at first, but updates, vacuums, or parallel scans can scramble it.",
        ],
        sql: `SELECT name, price, rating\nFROM products;`,
        resultColumns: ["name", "price", "rating"],
        resultRows: PRODUCTS_DB,
        resultAnnotation: "order not guaranteed",
        appSortLabel: "Sort: none",
        appSubtitle: "Showing 6 of 6",
        flowBadgeText: "6 rows → 6 cards",
        defaultFocusId: "p3",
      },
      {
        id: "shuffled",
        label: "Same query, different order",
        heading: "Same query, different order",
        phase: "SHUFFLE",
        paragraphs: [
          "Because we didn't include `ORDER BY`, PostgreSQL and MySQL are legally allowed to hand back the exact same 6 rows in a completely different sequence.",
          "Hover any row below — notice its database record ID never changed, only its position in the result stream!",
        ],
        sql: `SELECT name, price, rating\nFROM products;`,
        resultColumns: ["name", "price", "rating"],
        resultRows: [
          PRODUCTS_DB[4],
          PRODUCTS_DB[1],
          PRODUCTS_DB[5],
          PRODUCTS_DB[0],
          PRODUCTS_DB[3],
          PRODUCTS_DB[2],
        ],
        resultAnnotation: "unpredictable order",
        appSortLabel: "Sort: random scan",
        appSubtitle: "Showing 6 of 6",
        flowBadgeText: "6 rows → 6 cards",
        defaultFocusId: "p3",
      },
      {
        id: "order-asc",
        label: "ORDER BY sorts the result",
        heading: "ORDER BY sorts the result",
        phase: "ORDER",
        paragraphs: [
          "Adding `ORDER BY price` (which defaults to `ASC`, lowest to highest) guarantees every user sees the same deterministic lineup.",
          "Watch the pills physically glide into ascending price order from Mug ($12) all the way to Desk ($120).",
        ],
        sql: `SELECT name, price, rating\nFROM products\nORDER BY price ASC;`,
        resultColumns: ["name", "price", "rating"],
        resultRows: [
          PRODUCTS_DB[3], // 12
          PRODUCTS_DB[0], // 40
          PRODUCTS_DB[4], // 60
          PRODUCTS_DB[2], // 75
          PRODUCTS_DB[5], // 90
          PRODUCTS_DB[1], // 120
        ],
        resultAnnotation: "sorted lowest → highest",
        appSortLabel: "Sort: Price ↑",
        appSubtitle: "Showing 6 of 6",
        flowBadgeText: "6 rows → 6 cards",
        defaultFocusId: "p4",
      },
      {
        id: "order-desc",
        label: "DESC flips the direction",
        heading: "DESC flips the direction",
        phase: "ORDER",
        paragraphs: [
          "Appending `DESC` reverses the sort so highest-value items lead the page — ideal for \"Most Expensive\" or \"Top Rated\" views.",
          "Here Desk ($120) rises to the very top while Mug ($12) glides down to row 6.",
        ],
        sql: `SELECT name, price, rating\nFROM products\nORDER BY price DESC;`,
        resultColumns: ["name", "price", "rating"],
        resultRows: [
          PRODUCTS_DB[1], // 120
          PRODUCTS_DB[5], // 90
          PRODUCTS_DB[2], // 75
          PRODUCTS_DB[4], // 60
          PRODUCTS_DB[0], // 40
          PRODUCTS_DB[3], // 12
        ],
        resultAnnotation: "sorted highest → lowest",
        appSortLabel: "Sort: Price ↓",
        appSubtitle: "Showing 6 of 6",
        flowBadgeText: "6 rows → 6 cards",
        defaultFocusId: "p2",
      },
      {
        id: "limit-3",
        label: "LIMIT keeps the top 3",
        heading: "LIMIT keeps only the top rows",
        phase: "LIMIT",
        paragraphs: [
          "Now that rows are sorted deterministically, `LIMIT 3` slices off everything after the third result.",
          "Notice only the top 3 records illuminate in the `products` table while the other 3 stay dimmed out!",
        ],
        sql: `SELECT name, price, rating\nFROM products\nORDER BY price DESC\nLIMIT 3;`,
        resultColumns: ["name", "price", "rating"],
        resultRows: [
          PRODUCTS_DB[1], // 120
          PRODUCTS_DB[5], // 90
          PRODUCTS_DB[2], // 75
        ],
        dbDimIds: ["p1", "p4", "p5"],
        resultAnnotation: "top 3 kept",
        appSortLabel: "Sort: Price ↓ (Top 3)",
        appSubtitle: "Showing 3 of 6",
        flowBadgeText: "3 rows → 3 cards",
        defaultFocusId: "p6",
      },
      {
        id: "offset-page-2",
        label: "OFFSET skips to page 2",
        heading: "OFFSET skips ahead for pagination",
        phase: "LIMIT",
        paragraphs: [
          "Combine `LIMIT 3` with `OFFSET 3` to skip the first page and fetch items 4 through 6 cleanly.",
          "Both PostgreSQL and MySQL support `LIMIT count OFFSET skip` for page-by-page UI loading.",
        ],
        sql: `SELECT name, price, rating\nFROM products\nORDER BY price DESC\nLIMIT 3 OFFSET 3;`,
        resultColumns: ["name", "price", "rating"],
        resultRows: [
          PRODUCTS_DB[4], // 60
          PRODUCTS_DB[0], // 40
          PRODUCTS_DB[3], // 12
        ],
        dbDimIds: ["p2", "p6", "p3"],
        resultAnnotation: "page 2 (rows 4–6)",
        appSortLabel: "Page 2 · Price ↓",
        appSubtitle: "Showing 3 of 6",
        flowBadgeText: "3 rows → 3 cards",
        defaultFocusId: "p5",
      },
      {
        id: "rating-recap",
        label: "Top-rated spotlight",
        heading: "Sort by any metric your app needs",
        phase: "RESULT",
        paragraphs: [
          "Want a \"Staff Favorites\" carousel instead? Simply swap the `ORDER BY` column to `rating DESC` and keep `LIMIT 3`.",
          "Now Mug (★ 4.9), Desk (★ 4.8), and Lamp (★ 4.6) power your live homepage widget.",
        ],
        sql: `SELECT name, price, rating\nFROM products\nORDER BY rating DESC\nLIMIT 3;`,
        resultColumns: ["name", "price", "rating"],
        resultRows: [
          PRODUCTS_DB[3], // 4.9
          PRODUCTS_DB[1], // 4.8
          PRODUCTS_DB[0], // 4.6
        ],
        dbDimIds: ["p3", "p5", "p6"],
        resultAnnotation: "top 3 by rating",
        appSortLabel: "Sort: Rating ★ ↓",
        appSubtitle: "Featured 3 of 6",
        flowBadgeText: "3 rows → 3 cards",
        defaultFocusId: "p4",
      },
    ],
  },
  {
    id: "where-filtering",
    moduleLabel: "01 Tables & Queries",
    title: "WHERE Filtering & Conditions",
    dbTableName: "employees",
    dbColumns: ["id", "name", "dept", "salary", "status"],
    dbRows: EMPLOYEES_DB,
    appKind: "employees",
    appUrl: "people.app/directory",
    appTitle: "Team Directory",
    matchLessonSlugs: [
      "where-clause",
      "where",
      "and-or-not",
      "in-between",
      "like-pattern",
      "like-ilike",
      "null-values",
    ],
    steps: [
      {
        id: "all-employees",
        label: "Start with every employee",
        heading: "Every row enters the WHERE gate",
        phase: "CONCEPT",
        paragraphs: [
          "Before any filtering happens, the database reads all 6 rows from `employees` into the pipeline.",
          "Every employee currently flows straight through to the Team Directory UI.",
        ],
        sql: `SELECT name, dept, salary\nFROM employees;`,
        resultColumns: ["name", "dept", "salary"],
        resultRows: EMPLOYEES_DB,
        resultAnnotation: "no filter applied",
        appSortLabel: "Filter: All",
        appSubtitle: "6 members",
        flowBadgeText: "6 rows → 6 cards",
        defaultFocusId: "e1",
      },
      {
        id: "filter-active",
        label: "WHERE status = 'Active'",
        heading: "Remove rows that fail the condition",
        phase: "FILTER",
        paragraphs: [
          "Adding `WHERE status = 'Active'` tests each row one by one. Noah Kim (on Leave) fails the check and drops out immediately.",
          "Dimmed rows remain safely inside the database table — `SELECT` only hides them from the result!",
        ],
        sql: `SELECT name, dept, salary\nFROM employees\nWHERE status = 'Active';`,
        resultColumns: ["name", "dept", "salary"],
        resultRows: EMPLOYEES_DB.filter((r) => r.cells.status === "Active"),
        dbDimIds: ["e4"],
        resultAnnotation: "1 row filtered out",
        appSortLabel: "Filter: Active",
        appSubtitle: "5 active members",
        flowBadgeText: "5 rows → 5 cards",
        defaultFocusId: "e3",
      },
      {
        id: "filter-and",
        label: "Combine rules with AND",
        heading: "AND narrows results strictly",
        phase: "FILTER",
        paragraphs: [
          "`AND` requires **both** tests to be true. Here only active employees earning `salary >= 120000` survive.",
          "Notice Liam Chen ($112k) and Aria Brooks ($96k) drop away, leaving 3 senior teammates.",
        ],
        sql: `SELECT name, dept, salary\nFROM employees\nWHERE status = 'Active'\n  AND salary >= 120000;`,
        resultColumns: ["name", "dept", "salary"],
        resultRows: EMPLOYEES_DB.filter(
          (r) => r.cells.status === "Active" && Number(r.cells.salary) >= 120000
        ),
        dbDimIds: ["e2", "e4", "e5"],
        resultAnnotation: "both tests must pass",
        appSortLabel: "Active + $120k+",
        appSubtitle: "3 senior members",
        flowBadgeText: "3 rows → 3 cards",
        defaultFocusId: "e6",
      },
      {
        id: "filter-or",
        label: "Widen results with OR",
        heading: "OR keeps rows matching either test",
        phase: "FILTER",
        paragraphs: [
          "`OR` widens the gate: any row in `Engineering` **or** `Design` passes through into the UI.",
          "Watch 4 employees glow brightly across the database, result pills, and directory cards.",
        ],
        sql: `SELECT name, dept, salary\nFROM employees\nWHERE dept = 'Engineering'\n   OR dept = 'Design';`,
        resultColumns: ["name", "dept", "salary"],
        resultRows: EMPLOYEES_DB.filter(
          (r) => r.cells.dept === "Engineering" || r.cells.dept === "Design"
        ),
        dbDimIds: ["e4", "e5"],
        resultAnnotation: "either test passes",
        appSortLabel: "Eng OR Design",
        appSubtitle: "4 matching members",
        flowBadgeText: "4 rows → 4 cards",
        defaultFocusId: "e2",
      },
      {
        id: "filter-null",
        label: "Catch missing values (IS NULL)",
        heading: "Find missing links with IS NULL",
        phase: "RESULT",
        paragraphs: [
          "Never write `dept_id = NULL` — `NULL` means \"unknown\". Use `IS NULL` to safely catch rows missing a department assignment.",
          "Only Aria Brooks matches, alerting HR to assign her department ID.",
        ],
        sql: `SELECT name, dept, salary\nFROM employees\nWHERE dept_id IS NULL;`,
        resultColumns: ["name", "dept", "salary"],
        resultRows: EMPLOYEES_DB.filter((r) => r.cells.dept_id === null),
        dbDimIds: ["e1", "e2", "e3", "e4", "e6"],
        resultAnnotation: "missing dept_id caught",
        appSortLabel: "Unassigned Only",
        appSubtitle: "1 alert",
        flowBadgeText: "1 row → 1 card",
        defaultFocusId: "e5",
      },
    ],
  },
  {
    id: "group-by-having",
    moduleLabel: "02 Aggregation",
    title: "GROUP BY & HAVING",
    dbTableName: "orders",
    dbColumns: ["id", "segment", "item", "amount"],
    dbRows: ORDERS_DB,
    appKind: "orders",
    appUrl: "metrics.app/revenue",
    appTitle: "Revenue Summary",
    matchLessonSlugs: [
      "group-by",
      "having",
      "count",
      "sum",
      "avg",
      "min-max",
      "distinct-aggregates",
    ],
    steps: [
      {
        id: "raw-orders",
        label: "6 raw order rows",
        heading: "Individual orders before grouping",
        phase: "CONCEPT",
        paragraphs: [
          "The finance dashboard does not want 6 separate receipts — it wants total revenue **per customer segment**.",
          "First, every order enters the query individually before SQL folds identical segments together.",
        ],
        sql: `SELECT segment, amount\nFROM orders;`,
        resultColumns: ["segment", "amount"],
        resultRows: ORDERS_DB,
        resultAnnotation: "raw ungrouped rows",
        appSortLabel: "View: Receipts",
        appSubtitle: "6 transactions",
        flowBadgeText: "6 rows → 6 cards",
        defaultFocusId: "o1",
      },
      {
        id: "collapse-groups",
        label: "GROUP BY folds segments",
        heading: "GROUP BY collapses matching rows",
        phase: "GROUP",
        paragraphs: [
          "`GROUP BY segment` gathers all Enterprise orders together, all Startup orders together, and Solo on its own.",
          "`COUNT(*)` counts each bucket while `SUM(amount)` adds up the money inside it!",
        ],
        sql: `SELECT segment,\n       COUNT(*) AS orders,\n       SUM(amount) AS revenue\nFROM orders\nGROUP BY segment;`,
        resultColumns: ["segment", "orders", "revenue"],
        resultRows: [
          { id: "g-ent", cells: { segment: "Enterprise", orders: 3, revenue: 2750 } },
          { id: "g-sta", cells: { segment: "Startup", orders: 2, revenue: 750 } },
          { id: "g-sol", cells: { segment: "Solo", orders: 1, revenue: 45 } },
        ],
        resultAnnotation: "6 rows folded → 3 buckets",
        appSortLabel: "View: Segments",
        appSubtitle: "3 buckets",
        flowBadgeText: "3 groups → 3 cards",
        defaultFocusId: "g-ent",
      },
      {
        id: "having-filter",
        label: "HAVING drops small groups",
        heading: "HAVING filters after aggregation",
        phase: "FILTER",
        paragraphs: [
          "`WHERE` cannot check `SUM(amount)` because totals don't exist yet! `HAVING` runs **after** `GROUP BY` to drop the tiny Solo bucket ($45).",
        ],
        sql: `SELECT segment,\n       COUNT(*) AS orders,\n       SUM(amount) AS revenue\nFROM orders\nGROUP BY segment\nHAVING SUM(amount) >= 500;`,
        resultColumns: ["segment", "orders", "revenue"],
        resultRows: [
          { id: "g-ent", cells: { segment: "Enterprise", orders: 3, revenue: 2750 } },
          { id: "g-sta", cells: { segment: "Startup", orders: 2, revenue: 750 } },
        ],
        dbDimIds: ["o4"],
        resultAnnotation: "Solo ($45) dropped",
        appSortLabel: "HAVING ≥ $500",
        appSubtitle: "2 high-value tiers",
        flowBadgeText: "2 groups → 2 cards",
        defaultFocusId: "g-sta",
      },
      {
        id: "order-winners",
        label: "Rank winners with ORDER BY",
        heading: "Sort buckets by total revenue",
        phase: "RESULT",
        paragraphs: [
          "Finish with `ORDER BY revenue DESC` so Enterprise ($2,750) always renders first on the executive dashboard.",
        ],
        sql: `SELECT segment,\n       COUNT(*) AS orders,\n       SUM(amount) AS revenue\nFROM orders\nGROUP BY segment\nHAVING SUM(amount) >= 500\nORDER BY revenue DESC;`,
        resultColumns: ["segment", "orders", "revenue"],
        resultRows: [
          { id: "g-ent", cells: { segment: "Enterprise", orders: 3, revenue: 2750 } },
          { id: "g-sta", cells: { segment: "Startup", orders: 2, revenue: 750 } },
        ],
        dbDimIds: ["o4"],
        resultAnnotation: "final ranked totals",
        appSortLabel: "Revenue ↓",
        appSubtitle: "Top 2 tiers",
        flowBadgeText: "2 groups → 2 cards",
        defaultFocusId: "g-ent",
      },
    ],
  },
  {
    id: "inner-left-join",
    moduleLabel: "03 Joins",
    title: "INNER vs LEFT JOIN",
    dbTableName: "employees",
    dbSecondaryTableName: "departments",
    dbColumns: ["id", "name", "dept_id"],
    dbRows: EMPLOYEES_DB.map((e) => ({
      id: e.id,
      cells: { id: e.cells.id, name: e.cells.name, dept_id: e.cells.dept_id },
    })),
    dbSecondaryColumns: ["id", "name", "floor"],
    dbSecondaryRows: DEPARTMENTS_DB,
    appKind: "roster",
    appUrl: "org.app/roster",
    appTitle: "Office Roster",
    matchLessonSlugs: [
      "inner-join",
      "left-join",
      "right-join",
      "full-outer-join",
      "cross-join",
      "self-join",
      "primary-keys",
      "foreign-keys",
      "multiple-joins",
    ],
    steps: [
      {
        id: "join-tables",
        label: "Two linked tables",
        heading: "Foreign keys connect separate tables",
        phase: "CONCEPT",
        paragraphs: [
          "`employees` stores `dept_id` (10, 20, 30, or `NULL`), while `departments` holds the department name and office floor.",
          "Notice Aria Brooks has `dept_id = NULL` — she has no matching department row!",
        ],
        sql: `SELECT e.name, e.dept_id\nFROM employees e;`,
        resultColumns: ["name", "dept_id"],
        resultRows: EMPLOYEES_DB.map((e) => ({
          id: e.id,
          cells: { name: e.cells.name, dept_id: e.cells.dept_id },
        })),
        resultAnnotation: "before joining",
        appSortLabel: "No join yet",
        appSubtitle: "Missing floor info",
        flowBadgeText: "6 rows → 6 cards",
        defaultFocusId: "e5",
      },
      {
        id: "inner-join",
        label: "INNER JOIN drops unmatched",
        heading: "INNER JOIN keeps only matched pairs",
        phase: "JOIN",
        paragraphs: [
          "Matching `e.dept_id = d.id` enriches each employee with their real department name and floor (`4F`, `3F`, `2F`).",
          "Because Aria Brooks has `NULL`, she has no partner in `departments` and is **silently dropped** by `INNER JOIN`.",
        ],
        sql: `SELECT e.name, d.name AS dept, d.floor\nFROM employees e\nINNER JOIN departments d\n  ON e.dept_id = d.id;`,
        resultColumns: ["name", "dept", "floor"],
        resultRows: EMPLOYEES_DB.filter((e) => e.cells.dept_id !== null).map((e) => ({
          id: e.id,
          cells: {
            name: e.cells.name,
            dept: e.cells.dept,
            floor: e.cells.dept_id === 10 ? "4F" : e.cells.dept_id === 20 ? "3F" : "2F",
          },
        })),
        dbDimIds: ["e5"],
        resultAnnotation: "Aria dropped (no match)",
        appSortLabel: "INNER JOIN",
        appSubtitle: "5 matched staff",
        flowBadgeText: "5 pairs → 5 cards",
        defaultFocusId: "e1",
      },
      {
        id: "left-join",
        label: "LEFT JOIN keeps everyone",
        heading: "LEFT JOIN preserves unmatched rows",
        phase: "RESULT",
        paragraphs: [
          "Switch `INNER` to `LEFT` and **every** employee from the left table stays in the result.",
          "Where no department matches, SQL fills the missing columns cleanly with `NULL` so nobody vanishes from your HR roster!",
        ],
        sql: `SELECT e.name, d.name AS dept, d.floor\nFROM employees e\nLEFT JOIN departments d\n  ON e.dept_id = d.id;`,
        resultColumns: ["name", "dept", "floor"],
        resultRows: EMPLOYEES_DB.map((e) => ({
          id: e.id,
          cells: {
            name: e.cells.name,
            dept: e.cells.dept_id === null ? null : e.cells.dept,
            floor:
              e.cells.dept_id === 10
                ? "4F"
                : e.cells.dept_id === 20
                ? "3F"
                : e.cells.dept_id === 30
                ? "2F"
                : null,
          },
        })),
        resultAnnotation: "all 6 kept (NULL padded)",
        appSortLabel: "LEFT JOIN",
        appSubtitle: "6 total staff",
        flowBadgeText: "6 rows → 6 cards",
        defaultFocusId: "e5",
      },
    ],
  },
  {
    id: "window-rank",
    moduleLabel: "05 Window Functions",
    title: "OVER & PARTITION BY",
    dbTableName: "employees",
    dbColumns: ["id", "name", "dept", "salary"],
    dbRows: EMPLOYEES_DB,
    appKind: "leaderboard",
    appUrl: "hr.app/ranks",
    appTitle: "Department Ranks",
    matchLessonSlugs: [
      "over-clause",
      "partition-by",
      "order-by-windows",
      "row-number",
      "rank",
      "dense-rank",
      "lag",
      "lead",
      "running-totals",
      "moving-averages",
    ],
    steps: [
      {
        id: "unranked",
        label: "Start unranked",
        heading: "Keep every individual row visible",
        phase: "CONCEPT",
        paragraphs: [
          "Unlike `GROUP BY`, window functions never squish rows together — every employee keeps their own card in the app.",
        ],
        sql: `SELECT name, dept, salary\nFROM employees;`,
        resultColumns: ["name", "dept", "salary"],
        resultRows: EMPLOYEES_DB,
        resultAnnotation: "no window yet",
        appSortLabel: "Unranked",
        appSubtitle: "6 members",
        flowBadgeText: "6 rows → 6 cards",
        defaultFocusId: "e3",
      },
      {
        id: "partition-rank",
        label: "Rank inside each dept",
        heading: "PARTITION BY resets numbering per team",
        phase: "WINDOW",
        paragraphs: [
          "`ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC)` creates a mini leaderboard **inside** every department.",
          "Notice Sofia is `#1` in Engineering while Ethan is `#1` in Design — numbering restarts for each group!",
        ],
        sql: `SELECT name, dept, salary,\n       ROW_NUMBER() OVER (\n         PARTITION BY dept\n         ORDER BY salary DESC\n       ) AS dept_rank\nFROM employees;`,
        resultColumns: ["name", "dept", "salary", "dept_rank"],
        resultRows: [
          { id: "e3", cells: { name: "Sofia Ruiz", dept: "Engineering", salary: 162000, dept_rank: 1 } },
          { id: "e1", cells: { name: "Maya Patel", dept: "Engineering", salary: 145000, dept_rank: 2 } },
          { id: "e6", cells: { name: "Ethan Hale", dept: "Design", salary: 124000, dept_rank: 1 } },
          { id: "e2", cells: { name: "Liam Chen", dept: "Design", salary: 112000, dept_rank: 2 } },
          { id: "e5", cells: { name: "Aria Brooks", dept: "Sales", salary: 96000, dept_rank: 1 } },
          { id: "e4", cells: { name: "Noah Kim", dept: "Support", salary: 78000, dept_rank: 1 } },
        ],
        resultAnnotation: "ranked inside each dept",
        appSortLabel: "Partitioned #1…#N",
        appSubtitle: "Per-team leaders",
        flowBadgeText: "6 rows → 6 ranked cards",
        defaultFocusId: "e3",
      },
      {
        id: "top-per-dept",
        label: "Keep only #1 per team",
        heading: "Pick the top earner in every department",
        phase: "RESULT",
        paragraphs: [
          "Wrap the window query in a CTE and filter `WHERE dept_rank = 1` to spotlight the #1 person from each team.",
        ],
        sql: `WITH ranked AS (\n  SELECT name, dept, salary,\n         ROW_NUMBER() OVER (\n           PARTITION BY dept\n           ORDER BY salary DESC\n         ) AS dept_rank\n  FROM employees\n)\nSELECT name, dept, salary, dept_rank\nFROM ranked\nWHERE dept_rank = 1;`,
        resultColumns: ["name", "dept", "salary", "dept_rank"],
        resultRows: [
          { id: "e3", cells: { name: "Sofia Ruiz", dept: "Engineering", salary: 162000, dept_rank: 1 } },
          { id: "e6", cells: { name: "Ethan Hale", dept: "Design", salary: 124000, dept_rank: 1 } },
          { id: "e5", cells: { name: "Aria Brooks", dept: "Sales", salary: 96000, dept_rank: 1 } },
          { id: "e4", cells: { name: "Noah Kim", dept: "Support", salary: 78000, dept_rank: 1 } },
        ],
        dbDimIds: ["e1", "e2"],
        resultAnnotation: "dept_rank = 1 only",
        appSortLabel: "Leaders Only",
        appSubtitle: "4 department leads",
        flowBadgeText: "4 leads → 4 cards",
        defaultFocusId: "e6",
      },
    ],
  },
  {
    id: "select-distinct",
    moduleLabel: "01 SQL Fundamentals",
    title: "SELECT DISTINCT",
    dbTableName: "products",
    dbColumns: ["id", "name", "category", "price"],
    dbRows: PRODUCTS_DB.map((p) => ({
      id: p.id,
      cells: {
        id: p.cells.id,
        name: p.cells.name,
        category: p.cells.category,
        price: p.cells.price,
      },
    })),
    appKind: "generic",
    appUrl: "questshop.app/categories",
    appTitle: "Category Filter Menu",
    matchLessonSlugs: ["select-distinct", "distinct"],
    steps: [
      {
        id: "dup-raw",
        label: "Duplicates appear without DISTINCT",
        heading: "SELECT category repeats values",
        phase: "CONCEPT",
        paragraphs: [
          "Look at the `category` column in `products`: **Furniture** appears **3 times** (Desk, Chair, Shelf).",
          "Without `DISTINCT`, SQL returns all 6 rows — so your app's filter dropdown would show `Furniture` three times in a row!",
        ],
        sql: `SELECT category\nFROM products;`,
        resultColumns: ["category"],
        resultRows: PRODUCTS_DB.map((p) => ({
          id: p.id,
          cells: { category: p.cells.category },
        })),
        resultAnnotation: "Furniture repeats 3×!",
        appSortLabel: "Duplicates: ON",
        appSubtitle: "6 menu items (messy!)",
        flowBadgeText: "6 rows → 6 items (3 dupes)",
        defaultFocusId: "p2",
      },
      {
        id: "dup-highlight",
        label: "Spot duplicate rows",
        heading: "Keep the first occurrence, drop repeats",
        phase: "FILTER",
        paragraphs: [
          "`DISTINCT` scans the selected column values and keeps only the **first** copy of each unique category.",
          "Notice Chair (`id = 3`) and Shelf (`id = 6`) are dimmed out because `Furniture` was already seen on Desk (`id = 2`).",
        ],
        sql: `SELECT DISTINCT category\nFROM products;`,
        resultColumns: ["category"],
        resultRows: [
          { id: "p1", cells: { category: "Lighting" } },
          { id: "p2", cells: { category: "Furniture" } },
          { id: "p4", cells: { category: "Kitchen" } },
          { id: "p5", cells: { category: "Decor" } },
        ],
        dbDimIds: ["p3", "p6"],
        resultAnnotation: "2 duplicates removed",
        appSortLabel: "DISTINCT active",
        appSubtitle: "4 unique categories",
        flowBadgeText: "6 rows → 4 unique",
        defaultFocusId: "p2",
      },
      {
        id: "dup-sorted",
        label: "Sort unique values cleanly",
        heading: "Pair DISTINCT with ORDER BY",
        phase: "ORDER",
        paragraphs: [
          "`DISTINCT` removes duplicates, but it does **not** alphabetize them. Add `ORDER BY category` so your dropdown always shows `Decor`, `Furniture`, `Kitchen`, `Lighting` cleanly!",
        ],
        sql: `SELECT DISTINCT category\nFROM products\nORDER BY category ASC;`,
        resultColumns: ["category"],
        resultRows: [
          { id: "p5", cells: { category: "Decor" } },
          { id: "p2", cells: { category: "Furniture" } },
          { id: "p4", cells: { category: "Kitchen" } },
          { id: "p1", cells: { category: "Lighting" } },
        ],
        dbDimIds: ["p3", "p6"],
        resultAnnotation: "unique & alphabetical",
        appSortLabel: "DISTINCT + A–Z",
        appSubtitle: "Clean filter menu",
        flowBadgeText: "4 unique → sorted menu",
        defaultFocusId: "p5",
      },
      {
        id: "dup-count",
        label: "Count unique values",
        heading: "COUNT(DISTINCT category) = 4",
        phase: "RESULT",
        paragraphs: [
          "To count how many **unique** categories exist (instead of counting all 6 rows), wrap `DISTINCT` right inside `COUNT(...)`.",
          "Great for KPI cards like \"4 product categories\" or \"120 unique customers\".",
        ],
        sql: `SELECT COUNT(DISTINCT category) AS unique_categories\nFROM products;`,
        resultColumns: ["unique_categories"],
        resultRows: [
          { id: "kpi-1", cells: { unique_categories: 4 } },
        ],
        dbDimIds: ["p3", "p6"],
        resultAnnotation: "4 unique categories",
        appSortLabel: "KPI Summary",
        appSubtitle: "1 summary card",
        flowBadgeText: "6 rows → 1 KPI",
        defaultFocusId: "kpi-1",
      },
    ],
  },
  {
    id: "select-columns",
    moduleLabel: "01 SQL Fundamentals",
    title: "SELECT Columns & Aliases",
    dbTableName: "products",
    dbColumns: ["id", "name", "category", "price", "rating"],
    dbRows: PRODUCTS_DB,
    appKind: "products",
    appUrl: "questshop.app/catalog",
    appTitle: "Product Cards",
    matchLessonSlugs: [
      "select-columns",
      "select-basics",
    ],
    steps: [
      {
        id: "select-star",
        label: "SELECT * returns every column",
        heading: "Start by seeing the full table",
        phase: "CONCEPT",
        paragraphs: [
          "`SELECT *` asks the database for **all columns** of every row in `products` — great for exploring, though real apps pick only the columns they need.",
        ],
        sql: `SELECT *\nFROM products;`,
        resultColumns: ["id", "name", "category", "price", "rating"],
        resultRows: PRODUCTS_DB,
        resultAnnotation: "all 5 columns",
        appSortLabel: "SELECT *",
        appSubtitle: "Full payload",
        flowBadgeText: "6 rows · 5 cols",
        defaultFocusId: "p1",
      },
      {
        id: "select-picked",
        label: "Pick only needed columns",
        heading: "Project only name & price",
        phase: "FILTER",
        paragraphs: [
          "Listing `SELECT name, price` drops `id`, `category`, and `rating` from the output — keeping responses smaller, faster, and cleaner for your app!",
        ],
        sql: `SELECT name, price\nFROM products;`,
        resultColumns: ["name", "price"],
        resultRows: PRODUCTS_DB.map((p) => ({
          id: p.id,
          cells: { name: p.cells.name, price: p.cells.price },
        })),
        resultAnnotation: "only 2 columns kept",
        appSortLabel: "name, price",
        appSubtitle: "Lean response",
        flowBadgeText: "6 rows · 2 cols",
        defaultFocusId: "p2",
      },
      {
        id: "select-alias",
        label: "Rename columns with AS",
        heading: "Give columns readable names",
        phase: "RESULT",
        paragraphs: [
          "Use `AS` to give any column a friendlier header — like `name AS product_title` and `price AS usd_price` — without altering the table itself!",
        ],
        sql: `SELECT\n  name AS product_title,\n  price AS usd_price\nFROM products;`,
        resultColumns: ["product_title", "usd_price"],
        resultRows: PRODUCTS_DB.map((p) => ({
          id: p.id,
          cells: { product_title: p.cells.name, usd_price: p.cells.price },
        })),
        resultAnnotation: "renamed via AS",
        appSortLabel: "Aliased Headers",
        appSubtitle: "Clean UI labels",
        flowBadgeText: "6 rows → renamed",
        defaultFocusId: "p3",
      },
    ],
  },
  {
    id: "subqueries",
    moduleLabel: "04 Advanced Queries",
    title: "Subqueries",
    dbTableName: "employees",
    dbColumns: ["id", "name", "dept", "salary"],
    dbRows: EMPLOYEES_DB,
    appKind: "employees",
    appUrl: "people.app/above-avg",
    appTitle: "Above-Average Earners",
    matchLessonSlugs: ["subqueries", "correlated-subqueries", "exists", "not-exists", "any-all"],
    steps: [
      {
        id: "subq-inner",
        label: "Inner query computes AVG",
        heading: "Step 1: Compute the inner benchmark",
        phase: "CONCEPT",
        paragraphs: [
          "The inner query `(SELECT AVG(salary) FROM employees)` runs first and returns a single number: **$119,500**.",
        ],
        sql: `SELECT AVG(salary) FROM employees;\n-- returns 119500`,
        resultColumns: ["name", "dept", "salary"],
        resultRows: EMPLOYEES_DB,
        resultAnnotation: "avg = $119,500",
        appSortLabel: "Benchmark: $119.5k",
        appSubtitle: "All 6 employees",
        flowBadgeText: "6 rows scanned",
        defaultFocusId: "e3",
      },
      {
        id: "subq-outer",
        label: "Outer query filters against it",
        heading: "Keep rows beating the inner result",
        phase: "FILTER",
        paragraphs: [
          "Now the outer `WHERE salary > (SELECT AVG(salary) FROM employees)` keeps only employees above **$119,500**!",
        ],
        sql: `SELECT name, dept, salary\nFROM employees\nWHERE salary > (\n  SELECT AVG(salary) FROM employees\n);`,
        resultColumns: ["name", "dept", "salary"],
        resultRows: EMPLOYEES_DB.filter((e) => Number(e.cells.salary) > 119500),
        dbDimIds: ["e2", "e4", "e5"],
        resultAnnotation: "3 above $119.5k",
        appSortLabel: "> Company Avg",
        appSubtitle: "3 top earners",
        flowBadgeText: "6 rows → 3 cards",
        defaultFocusId: "e1",
      },
    ],
  },
  {
    id: "ctes",
    moduleLabel: "04 Advanced Queries",
    title: "Common Table Expressions",
    dbTableName: "orders",
    dbColumns: ["id", "segment", "item", "amount"],
    dbRows: ORDERS_DB,
    appKind: "orders",
    appUrl: "metrics.app/vip",
    appTitle: "VIP Segments",
    matchLessonSlugs: ["common-table-expressions", "cte", "recursive-ctes"],
    steps: [
      {
        id: "cte-build",
        label: "Name a step with WITH",
        heading: "Build a readable temporary table",
        phase: "GROUP",
        paragraphs: [
          "`WITH segment_totals AS (...)` calculates totals per segment and names that result cleanly so the main query reads like English.",
        ],
        sql: `WITH segment_totals AS (\n  SELECT segment, SUM(amount) AS revenue\n  FROM orders\n  GROUP BY segment\n)\nSELECT * FROM segment_totals;`,
        resultColumns: ["segment", "revenue"],
        resultRows: [
          { id: "g-ent", cells: { segment: "Enterprise", revenue: 2750 } },
          { id: "g-sta", cells: { segment: "Startup", revenue: 750 } },
          { id: "g-sol", cells: { segment: "Solo", revenue: 45 } },
        ],
        resultAnnotation: "named CTE: segment_totals",
        appSortLabel: "CTE Step 1",
        appSubtitle: "3 named rows",
        flowBadgeText: "3 rows in CTE",
        defaultFocusId: "g-ent",
      },
      {
        id: "cte-query",
        label: "Query the CTE cleanly",
        heading: "Filter & sort the named CTE",
        phase: "RESULT",
        paragraphs: [
          "The final `SELECT` reads directly from `segment_totals` and filters `WHERE revenue >= 500` — zero deeply nested parentheses!",
        ],
        sql: `WITH segment_totals AS (\n  SELECT segment, SUM(amount) AS revenue\n  FROM orders\n  GROUP BY segment\n)\nSELECT segment, revenue\nFROM segment_totals\nWHERE revenue >= 500\nORDER BY revenue DESC;`,
        resultColumns: ["segment", "revenue"],
        resultRows: [
          { id: "g-ent", cells: { segment: "Enterprise", revenue: 2750 } },
          { id: "g-sta", cells: { segment: "Startup", revenue: 750 } },
        ],
        dbDimIds: ["o4"],
        resultAnnotation: "filtered from CTE",
        appSortLabel: "VIP ≥ $500",
        appSubtitle: "2 segments",
        flowBadgeText: "3 rows → 2 cards",
        defaultFocusId: "g-sta",
      },
    ],
  },
  {
    id: "case-when",
    moduleLabel: "04 Advanced Queries",
    title: "CASE WHEN Labels",
    dbTableName: "products",
    dbColumns: ["id", "name", "category", "price"],
    dbRows: PRODUCTS_DB.map((p) => ({
      id: p.id,
      cells: { id: p.cells.id, name: p.cells.name, category: p.cells.category, price: p.cells.price },
    })),
    appKind: "products",
    appUrl: "questshop.app/tiers",
    appTitle: "Price Tier Badges",
    matchLessonSlugs: ["case-when", "conditional-expressions"],
    steps: [
      {
        id: "case-raw",
        label: "Raw numeric prices",
        heading: "Numbers alone lack business labels",
        phase: "CONCEPT",
        paragraphs: [
          "Storefront badges need words like `Budget`, `Mid`, or `Premium` instead of raw prices.",
        ],
        sql: `SELECT name, price FROM products;`,
        resultColumns: ["name", "price"],
        resultRows: PRODUCTS_DB.map((p) => ({ id: p.id, cells: { name: p.cells.name, price: p.cells.price } })),
        resultAnnotation: "raw numbers",
        appSortLabel: "Unlabeled",
        appSubtitle: "6 products",
        flowBadgeText: "6 rows",
        defaultFocusId: "p2",
      },
      {
        id: "case-tag",
        label: "Tag rows with CASE WHEN",
        heading: "If/Else logic right inside SELECT",
        phase: "RESULT",
        paragraphs: [
          "`CASE WHEN price >= 90 THEN 'Premium' WHEN price >= 40 THEN 'Mid' ELSE 'Budget' END` checks each row top-to-bottom and assigns the first matching badge!",
        ],
        sql: `SELECT name, price,\n  CASE\n    WHEN price >= 90 THEN 'Premium'\n    WHEN price >= 40 THEN 'Mid'\n    ELSE 'Budget'\n  END AS tier\nFROM products;`,
        resultColumns: ["name", "price", "tier"],
        resultRows: PRODUCTS_DB.map((p) => {
          const price = Number(p.cells.price);
          return {
            id: p.id,
            cells: {
              name: p.cells.name,
              price,
              tier: price >= 90 ? "Premium" : price >= 40 ? "Mid" : "Budget",
            },
          };
        }),
        resultAnnotation: "tagged per rule",
        appSortLabel: "Tiered Badges",
        appSubtitle: "Budget / Mid / Premium",
        flowBadgeText: "6 rows → tagged",
        defaultFocusId: "p2",
      },
    ],
  },
  {
    id: "self-join",
    moduleLabel: "03 Joins",
    title: "SELF JOIN",
    dbTableName: "employees",
    dbColumns: ["id", "name", "dept", "status"],
    dbRows: [
      { id: "s1", cells: { id: 1, name: "Sofia Ruiz", dept: "Engineering", status: "Manager" } },
      { id: "s2", cells: { id: 2, name: "Maya Patel", dept: "Engineering", status: "Lead (→ Sofia)" } },
      { id: "s3", cells: { id: 3, name: "Liam Chen", dept: "Design", status: "Manager" } },
      { id: "s4", cells: { id: 4, name: "Ethan Hale", dept: "Design", status: "Lead (→ Liam)" } },
    ],
    appKind: "employees",
    appUrl: "org.app/reporting",
    appTitle: "Reporting Chain",
    matchLessonSlugs: ["self-join"],
    steps: [
      {
        id: "self-1",
        label: "Same table joined twice",
        heading: "Alias employees as e and m",
        phase: "JOIN",
        paragraphs: [
          "To pair every employee with their manager inside the **same** table, join `employees e` to `employees m` on `e.manager_id = m.id`.",
        ],
        sql: `SELECT e.name AS employee,\n       m.name AS manager\nFROM employees e\nLEFT JOIN employees m\n  ON e.manager_id = m.id;`,
        resultColumns: ["employee", "manager"],
        resultRows: [
          { id: "s1", cells: { employee: "Sofia Ruiz", manager: null } },
          { id: "s2", cells: { employee: "Maya Patel", manager: "Sofia Ruiz" } },
          { id: "s3", cells: { employee: "Liam Chen", manager: null } },
          { id: "s4", cells: { employee: "Ethan Hale", manager: "Liam Chen" } },
        ],
        resultAnnotation: "table joined to itself",
        appSortLabel: "Org Tree",
        appSubtitle: "4 reporting links",
        flowBadgeText: "4 rows → tree",
        defaultFocusId: "s2",
      },
    ],
  },
  {
    id: "lag-lead",
    moduleLabel: "05 Window Functions",
    title: "LAG & LEAD Trends",
    dbTableName: "monthly_sales",
    dbColumns: ["id", "name", "amount"],
    dbRows: [
      { id: "m1", cells: { id: 1, name: "Jan", amount: 12000 } },
      { id: "m2", cells: { id: 2, name: "Feb", amount: 15000 } },
      { id: "m3", cells: { id: 3, name: "Mar", amount: 13500 } },
      { id: "m4", cells: { id: 4, name: "Apr", amount: 19000 } },
    ],
    appKind: "orders",
    appUrl: "bi.app/growth",
    appTitle: "Month-Over-Month",
    matchLessonSlugs: ["lag", "lead"],
    steps: [
      {
        id: "lag-step",
        label: "Peek back with LAG()",
        heading: "Compare each month to last month",
        phase: "WINDOW",
        paragraphs: [
          "`LAG(amount) OVER (ORDER BY id)` grabs the previous row's revenue so you can compute MoM growth without any self-join!",
        ],
        sql: `SELECT month, amount,\n  LAG(amount) OVER (ORDER BY id) AS prev_month,\n  amount - LAG(amount) OVER (ORDER BY id) AS delta\nFROM monthly_sales;`,
        resultColumns: ["month", "amount", "prev_month", "delta"],
        resultRows: [
          { id: "m1", cells: { month: "Jan", amount: 12000, prev_month: null, delta: null } },
          { id: "m2", cells: { month: "Feb", amount: 15000, prev_month: 12000, delta: 3000 } },
          { id: "m3", cells: { month: "Mar", amount: 13500, prev_month: 15000, delta: -1500 } },
          { id: "m4", cells: { month: "Apr", amount: 19000, prev_month: 13500, delta: 5500 } },
        ],
        resultAnnotation: "previous row pulled down",
        appSortLabel: "LAG() active",
        appSubtitle: "MoM delta live",
        flowBadgeText: "4 months → trends",
        defaultFocusId: "m4",
      },
    ],
  },
  {
    id: "running-totals",
    moduleLabel: "05 Window Functions",
    title: "Running Totals",
    dbTableName: "monthly_sales",
    dbColumns: ["id", "name", "amount"],
    dbRows: [
      { id: "m1", cells: { id: 1, name: "Jan", amount: 12000 } },
      { id: "m2", cells: { id: 2, name: "Feb", amount: 15000 } },
      { id: "m3", cells: { id: 3, name: "Mar", amount: 13500 } },
      { id: "m4", cells: { id: 4, name: "Apr", amount: 19000 } },
    ],
    appKind: "orders",
    appUrl: "bi.app/cumulative",
    appTitle: "Cumulative Revenue",
    matchLessonSlugs: ["running-totals", "moving-averages"],
    steps: [
      {
        id: "run-sum",
        label: "Accumulate row by row",
        heading: "SUM() OVER (ORDER BY ...) adds up live",
        phase: "WINDOW",
        paragraphs: [
          "Every row keeps its own monthly revenue **plus** the growing year-to-date sum from row 1 down to the current row.",
        ],
        sql: `SELECT month, amount,\n  SUM(amount) OVER (ORDER BY id) AS running_total\nFROM monthly_sales;`,
        resultColumns: ["month", "amount", "running_total"],
        resultRows: [
          { id: "m1", cells: { month: "Jan", amount: 12000, running_total: 12000 } },
          { id: "m2", cells: { month: "Feb", amount: 15000, running_total: 27000 } },
          { id: "m3", cells: { month: "Mar", amount: 13500, running_total: 40500 } },
          { id: "m4", cells: { month: "Apr", amount: 19000, running_total: 59500 } },
        ],
        resultAnnotation: "cumulative sum grows",
        appSortLabel: "Running Total",
        appSubtitle: "$59,500 YTD",
        flowBadgeText: "4 rows → YTD curve",
        defaultFocusId: "m4",
      },
    ],
  },
  {
    id: "transactions",
    moduleLabel: "07 Database Management",
    title: "Transactions (COMMIT / ROLLBACK)",
    dbTableName: "accounts",
    dbColumns: ["id", "name", "amount"],
    dbRows: [
      { id: "a1", cells: { id: 1, name: "Alice", amount: 500 } },
      { id: "a2", cells: { id: 2, name: "Bob", amount: 300 } },
    ],
    appKind: "generic",
    appUrl: "bank.app/transfer",
    appTitle: "Atomic Transfer",
    matchLessonSlugs: ["transactions", "commit-rollback", "commit-and-rollback"],
    steps: [
      {
        id: "tx-begin",
        label: "BEGIN safe transfer",
        heading: "Both updates happen inside one transaction",
        phase: "CONCEPT",
        paragraphs: [
          "`BEGIN;` starts an atomic sandbox: deduct `$100` from Alice and add `$100` to Bob.",
        ],
        sql: `BEGIN;\nUPDATE accounts SET amount = amount - 100 WHERE name = 'Alice';\nUPDATE accounts SET amount = amount + 100 WHERE name = 'Bob';`,
        resultColumns: ["name", "amount"],
        resultRows: [
          { id: "a1", cells: { name: "Alice", amount: 400 } },
          { id: "a2", cells: { name: "Bob", amount: 400 } },
        ],
        resultAnnotation: "pending commit",
        appSortLabel: "In Transaction",
        appSubtitle: "Total still $800",
        flowBadgeText: "Pending changes",
        defaultFocusId: "a1",
      },
      {
        id: "tx-rollback",
        label: "ROLLBACK undoes safely",
        heading: "If step 2 fails, ROLLBACK saves everything",
        phase: "FILTER",
        paragraphs: [
          "If the server crashes mid-transfer, `ROLLBACK;` restores both balances right back to `$500` and `$300` so no money ever vanishes!",
        ],
        sql: `ROLLBACK;\n-- Alice returns to 500, Bob returns to 300`,
        resultColumns: ["name", "amount"],
        resultRows: [
          { id: "a1", cells: { name: "Alice", amount: 500 } },
          { id: "a2", cells: { name: "Bob", amount: 300 } },
        ],
        resultAnnotation: "safely reverted",
        appSortLabel: "ROLLBACK done",
        appSubtitle: "Zero data loss",
        flowBadgeText: "Original state kept",
        defaultFocusId: "a1",
      },
      {
        id: "tx-commit",
        label: "COMMIT saves permanently",
        heading: "Both succeeded — COMMIT locks it in",
        phase: "RESULT",
        paragraphs: [
          "When both updates succeed, `COMMIT;` writes Alice (`$400`) and Bob (`$400`) permanently to disk together!",
        ],
        sql: `COMMIT;\n-- Alice = 400, Bob = 400 saved permanently`,
        resultColumns: ["name", "amount"],
        resultRows: [
          { id: "a1", cells: { name: "Alice", amount: 400 } },
          { id: "a2", cells: { name: "Bob", amount: 400 } },
        ],
        resultAnnotation: "saved permanently",
        appSortLabel: "COMMITTED ✓",
        appSubtitle: "Atomic transfer complete",
        flowBadgeText: "Saved to disk",
        defaultFocusId: "a2",
      },
    ],
  },
  {
    id: "what-is-sql",
    moduleLabel: "01 SQL Fundamentals",
    title: "What is SQL?",
    dbTableName: "products",
    dbColumns: ["id", "name", "category", "price", "rating"],
    dbRows: PRODUCTS_DB,
    appKind: "products",
    appUrl: "questshop.app/shop",
    appTitle: "Your Shopping App",
    matchLessonSlugs: ["what-is-sql"],
    steps: [
      {
        id: "sql-memory",
        label: "Apps store data in databases",
        heading: "1. Where does app data live?",
        phase: "CONCEPT",
        paragraphs: [
          "Every app — Amazon, Instagram, your bank — needs a safe place to remember millions of items, users, and orders. That memory is called a **Database**.",
          "Think of the `products` table on the left like a super-powered Excel spreadsheet stored on a server.",
        ],
        sql: `-- Every app asks the database for data:\n-- Human: "Show me what is inside products"\nSELECT * FROM products;`,
        resultColumns: ["name", "price", "rating"],
        resultRows: PRODUCTS_DB,
        resultAnnotation: "6 stored items",
        appSortLabel: "Database = Memory",
        appSubtitle: "Data lives in tables",
        flowBadgeText: "App reads from DB",
        defaultFocusId: "p1",
      },
      {
        id: "sql-language",
        label: "SQL is the language you speak",
        heading: "2. English → SQL translation",
        phase: "CONCEPT",
        paragraphs: [
          "Databases don't understand English — they understand **SQL** (**Structured Query Language**).",
          "Good news: SQL reads almost like English! `SELECT` = **show me**, `FROM` = **out of this table**, `WHERE` = **matching this rule**.",
        ],
        sql: `-- English: "Show Furniture cheaper than $80"\nSELECT name, price\nFROM products\nWHERE category = 'Furniture'\n  AND price < 80;`,
        resultColumns: ["name", "price"],
        resultRows: [PRODUCTS_DB[2]],
        dbDimIds: ["p1", "p2", "p4", "p5", "p6"],
        resultAnnotation: "only Chair matches!",
        appSortLabel: "English → SQL",
        appSubtitle: "1 exact answer",
        flowBadgeText: "6 rows → 1 answer",
        defaultFocusId: "p3",
      },
      {
        id: "sql-declarative",
        label: "Tell SQL WHAT, not HOW",
        heading: "3. Declarative: ask, don't loop!",
        phase: "FILTER",
        paragraphs: [
          "In Python or JavaScript you'd write a `for` loop to scan every item. In SQL you simply **declare what you want** (`WHERE rating >= 4.7`), and the database figures out the fastest way automatically!",
        ],
        sql: `SELECT name, rating\nFROM products\nWHERE rating >= 4.7\nORDER BY rating DESC;`,
        resultColumns: ["name", "rating"],
        resultRows: [PRODUCTS_DB[3], PRODUCTS_DB[1]],
        dbDimIds: ["p1", "p3", "p5", "p6"],
        resultAnnotation: "DB finds fast path",
        appSortLabel: "Declarative Power",
        appSubtitle: "Top-rated picks",
        flowBadgeText: "No loops needed!",
        defaultFocusId: "p4",
      },
      {
        id: "sql-everywhere",
        label: "Same SQL powers real apps",
        heading: "4. One language, everywhere",
        phase: "RESULT",
        paragraphs: [
          "Once you learn SQL, the exact same core language works on **PostgreSQL**, **MySQL**, SQLite, BigQuery, Snowflake, and SQL Server — powering analytics dashboards, AI pipelines, and backend APIs.",
          "Scroll right below to read the full plain-English beginner guide, or click **Editor & Guide** to run your very first real SQL query!",
        ],
        sql: `-- Works in PostgreSQL AND MySQL!\nSELECT name, category, price, rating\nFROM products\nORDER BY price DESC\nLIMIT 3;`,
        resultColumns: ["name", "price", "rating"],
        resultRows: [PRODUCTS_DB[1], PRODUCTS_DB[5], PRODUCTS_DB[2]],
        dbDimIds: ["p1", "p4", "p5"],
        resultAnnotation: "ready to write SQL!",
        appSortLabel: "PG + MySQL Ready",
        appSubtitle: "Top 3 displayed",
        flowBadgeText: "You got this! →",
        defaultFocusId: "p2",
      },
    ],
  },
  {
    id: "databases-and-tables",
    moduleLabel: "01 SQL Fundamentals",
    title: "Databases & Relational Tables",
    dbTableName: "employees",
    dbSecondaryTableName: "departments",
    dbColumns: ["id", "name", "dept_id"],
    dbRows: EMPLOYEES_DB.map((e) => ({
      id: e.id,
      cells: { id: e.cells.id, name: e.cells.name, dept_id: e.cells.dept_id },
    })),
    dbSecondaryColumns: ["id", "name", "floor"],
    dbSecondaryRows: DEPARTMENTS_DB,
    appKind: "roster",
    appUrl: "org.app/schema",
    appTitle: "Relational Tables",
    matchLessonSlugs: ["databases-and-relational-tables", "relational-tables"],
    steps: [
      {
        id: "rel-rows-cols",
        label: "Rows = Records, Columns = Fields",
        heading: "Tables organize data like grids",
        phase: "CONCEPT",
        paragraphs: [
          "Every horizontal **row** is one entity (e.g., Maya Patel). Every vertical **column** is one attribute (`id`, `name`, `dept_id`).",
          "The **`id`** column is the **Primary Key** — a unique badge number so no two rows can ever be confused.",
        ],
        sql: `SELECT id, name, dept_id\nFROM employees;`,
        resultColumns: ["id", "name", "dept_id"],
        resultRows: EMPLOYEES_DB.map((e) => ({
          id: e.id,
          cells: { id: e.cells.id, name: e.cells.name, dept_id: e.cells.dept_id },
        })),
        resultAnnotation: "id = Primary Key",
        appSortLabel: "Rows & Columns",
        appSubtitle: "6 employee records",
        flowBadgeText: "Unique ID per row",
        defaultFocusId: "e1",
      },
      {
        id: "rel-fk-link",
        label: "Foreign Keys link tables together",
        heading: "Why split data into multiple tables?",
        phase: "JOIN",
        paragraphs: [
          "Instead of repeating `'Engineering · Floor 4F'` on 500 employee rows, we store it **once** in `departments` and save only its ID (`dept_id = 10`) in `employees`.",
          "That link is called a **Foreign Key** — it keeps data clean, tiny, and impossible to contradict!",
        ],
        sql: `SELECT e.name, d.name AS dept, d.floor\nFROM employees e\nLEFT JOIN departments d ON e.dept_id = d.id;`,
        resultColumns: ["name", "dept", "floor"],
        resultRows: EMPLOYEES_DB.map((e) => ({
          id: e.id,
          cells: {
            name: e.cells.name,
            dept: e.cells.dept_id === null ? null : e.cells.dept,
            floor: e.cells.dept_id === 10 ? "4F" : e.cells.dept_id === 20 ? "3F" : e.cells.dept_id === 30 ? "2F" : null,
          },
        })),
        resultAnnotation: "dept_id → departments.id",
        appSortLabel: "FK Linked",
        appSubtitle: "Zero duplication",
        flowBadgeText: "2 tables linked",
        defaultFocusId: "e1",
      },
    ],
  },
  ...ADVANCED_VISUAL_STORIES,
  ...EXTRA_VISUAL_STORIES,
];

export function findVisualStoryForLesson(lessonSlug: string): VisualStory | null {
  const lower = lessonSlug.toLowerCase();
  const exact = CURATED_VISUAL_STORIES.find((s) =>
    s.matchLessonSlugs.some((slug) => lower === slug)
  );
  if (exact) return exact;
  return (
    CURATED_VISUAL_STORIES.find((s) =>
      s.matchLessonSlugs.some((slug) => lower.includes(slug))
    ) ?? null
  );
}

/** Converts any live PGlite/MySQL PipelineTraceResult into a VisualStory for the drafting canvas! */
export function buildStoryFromTrace(
  title: string,
  moduleLabel: string,
  trace: PipelineTraceResult,
  sql: string
): VisualStory | null {
  if (!trace.visualizable || trace.stages.length === 0) return null;

  const firstStage = trace.stages[0];
  const maxRows = 10;
  const dbCols = firstStage.columns.slice(0, 5);
  const dbRows: VisualRow[] = firstStage.rows.slice(0, maxRows).map((r, i) => {
    const cells: Record<string, string | number | null> = {};
    for (const c of dbCols) {
      const val = r.data[c];
      cells[c] =
        val === null || val === undefined
          ? null
          : typeof val === "number"
          ? val
          : String(val);
    }
    return {
      id: String(r.data.id ?? `r-${i}`),
      cells,
    };
  });

  const phaseMap: Record<string, VisualStoryStep["phase"]> = {
    FROM: "CONCEPT",
    JOIN: "JOIN",
    WHERE: "FILTER",
    "GROUP BY": "GROUP",
    HAVING: "FILTER",
    WINDOW: "WINDOW",
    SELECT: "RESULT",
    DISTINCT: "RESULT",
    "ORDER BY": "ORDER",
    LIMIT: "LIMIT",
  };

  const steps: VisualStoryStep[] = trace.stages.map((st) => {
    const cols = st.columns.slice(0, 4);
    const keptRows = st.rows.filter((r) => r.status !== "filtered").slice(0, maxRows);
    const dimIds = st.rows
      .filter((r) => r.status === "filtered")
      .map((r, i) => String(r.data.id ?? `r-${i}`));

    const mappedResult: VisualRow[] = keptRows.map((r, i) => {
      const cells: Record<string, string | number | null> = {};
      for (const c of cols) {
        const val = r.data[c];
        cells[c] =
          val === null || val === undefined
            ? null
            : typeof val === "number"
            ? val
            : String(val);
      }
      return {
        id: String(r.data.id ?? `r-${i}`),
        cells,
      };
    });

    return {
      id: `stage-${st.stepNumber}-${st.stage}`,
      label: st.title.length > 26 ? `${st.stage}: ${st.title.slice(0, 20)}…` : `${st.stage}`,
      heading: st.title,
      phase: phaseMap[st.stage] ?? "CONCEPT",
      paragraphs: [st.explanation],
      sql: st.sqlHighlight || sql,
      resultColumns: cols,
      resultRows: mappedResult,
      dbDimIds: dimIds,
      resultAnnotation: `${st.stats.inputCount} → ${st.stats.outputCount} rows`,
      appSortLabel: `Stage ${st.stepNumber}: ${st.stage}`,
      appSubtitle: `${st.stats.outputCount} rows live`,
      flowBadgeText: `${mappedResult.length} rows → ${mappedResult.length} cards`,
      defaultFocusId: mappedResult[0]?.id,
    };
  });

  return {
    id: `live-trace-${title}`,
    moduleLabel,
    title,
    dbTableName: firstStage.sqlHighlight.replace(/^FROM\s+/i, "").split(/\s+/)[0] || "source",
    dbColumns: dbCols,
    dbRows,
    appKind: "generic",
    appUrl: "queryquest.app/live",
    appTitle: "Live App View",
    steps,
    matchLessonSlugs: [],
  };
}
