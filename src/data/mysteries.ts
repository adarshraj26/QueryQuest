import type { ChallengeDifficulty, ChallengeEngineSupport } from "./challenges/types";

export interface MysteryClueDef {
  orderIndex: number;
  title: string;
  description: string;
  matchKeywords: string[];
  clueText: string;
  isStarter?: boolean;
}

export interface MysterySuspect {
  name: string;
  role: string;
  note: string;
}

export interface MysteryCaseDef {
  slug: string;
  caseNumber: number;
  title: string;
  subtitle: string;
  difficulty: ChallengeDifficulty;
  minRank: string;
  datasetSlug: string;
  supportedEngines: ChallengeEngineSupport;
  storyIntroMd: string;
  briefingMd: string;
  objectives: string[];
  suspects: MysterySuspect[];
  finalQuestionPrompt: string;
  expectedCulprit: string;
  expectedEvidenceKey: string;
  hints: [string, string, string];
  solutionExplanation: string;
  xpReward: number;
  estimatedMinutes: number;
  clues: MysteryClueDef[];
}

export const DETECTIVE_RANKS = [
  { minSolved: 0, rank: "Rookie Detective" },
  { minSolved: 1, rank: "Junior Investigator" },
  { minSolved: 2, rank: "Senior Detective" },
  { minSolved: 4, rank: "Lead Analyst" },
  { minSolved: 5, rank: "SQL Master Detective" },
];

export function getDetectiveRank(solvedCount: number): string {
  let current = DETECTIVE_RANKS[0].rank;
  for (const r of DETECTIVE_RANKS) {
    if (solvedCount >= r.minSolved) current = r.rank;
  }
  return current;
}

export const ALL_MYSTERY_CASES: MysteryCaseDef[] = [
  {
    slug: "case-001-the-missing-million",
    caseNumber: 1,
    title: "Case 001: The Missing Million",
    subtitle: "Nearly $1M drained via late-night emergency wire transfers",
    difficulty: "MEDIUM",
    minRank: "Rookie Detective",
    datasetSlug: "detective_finance",
    supportedEngines: "BOTH",
    storyIntroMd:
      "At 08:30 AM Monday, Apex Corp's CFO discovered $1,000,000 missing from the corporate treasury (`TRES-001`). Four urgent weekend wire transfers bypassed standard multi-signature controls.",
    briefingMd:
      "Inspect `transactions`, `accounts`, `approval_logs`, `vendor_registry`, and `staff_directory`. Identify which two external shell accounts received the funds, which tax ID links them, and who approved every override.",
    objectives: [
      "Identify suspicious late-night treasury transactions (~$250k each).",
      "Trace destination accounts and vendor tax IDs.",
      "Find the approver who triggered `override_flag = true`.",
      "Submit the culprit's full name to close the case.",
    ],
    suspects: [
      { name: "Arthur Pendelton", role: "CFO", note: "Clearance Level 5, signs biweekly payroll" },
      { name: "Diana Sterling", role: "Treasury Controller", note: "Approves normal cloud & freight invoices" },
      { name: "Victor Vance", role: "VP Procurement", note: "Procurement executive with level-4 override access" },
      { name: "Claire Bennett", role: "Junior Accountant", note: "Clearance Level 2, read-only ledger access" },
    ],
    finalQuestionPrompt: "Who orchestrated and approved the $1,000,000 emergency shell-vendor wires? (Full Name)",
    expectedCulprit: "Victor Vance",
    expectedEvidenceKey: "TAX-000-DUP",
    hints: [
      "Start by querying `transactions` ordered by `tx_timestamp` or filtering `amount > 200000`.",
      "Join `approval_logs` and `staff_directory` on `transaction_id` and `approver_id` to inspect `override_flag`.",
      "Check `vendor_registry` for shared `tax_id` values (`GROUP BY tax_id HAVING COUNT(*) > 1`) and `contact_person`.",
    ],
    solutionExplanation:
      "Transactions 103–106 sent $248,000, $249,500, $250,000, and $252,500 ($1,000,000 total) to newly created accounts SHLL-882 and SHLL-883. Both shell vendors share duplicate tax ID `TAX-000-DUP`, list Victor Vance as contact person, and were approved with `override_flag = true` by Victor Vance.",
    xpReward: 100,
    estimatedMinutes: 20,
    clues: [
      {
        orderIndex: 1,
        title: "Case Opening Brief",
        description: "Treasury ledger snapshot opened.",
        matchKeywords: [],
        clueText: "Treasury account TRES-001 (id=1) shows unexplained weekend activity between Feb 14 and Feb 17.",
        isStarter: true,
      },
      {
        orderIndex: 2,
        title: "Split Wire Pattern Discovered",
        description: "Queried high-value or overnight transactions.",
        matchKeywords: ["transactions", "amount"],
        clueText: "Four midnight transfers (#103–#106) each stayed around $250k to evade $255k automated board alerts.",
      },
      {
        orderIndex: 3,
        title: "Override Trail & Shell Vendors",
        description: "Inspected approval_logs or vendor_registry.",
        matchKeywords: ["approval_logs", "vendor_registry", "override_flag", "tax_id"],
        clueText: "All four wires carry `override_flag = true` by approver #3, matching duplicate `TAX-000-DUP` vendors!",
      },
    ],
  },
  {
    slug: "case-002-phantom-couriers",
    caseNumber: 2,
    title: "Case 002: Phantom Couriers",
    subtitle: "Ghost deliveries draining regional courier payouts",
    difficulty: "EASY",
    minRank: "Rookie Detective",
    datasetSlug: "detective_cyber",
    supportedEngines: "BOTH",
    storyIntroMd:
      "Finance flagged a spike in weekly courier payouts that doesn't match actual GPS delivery telemetry.",
    briefingMd:
      "Audit `courier_payouts` to compare `claimed_trips` against `verified_gps_trips` and spot shared payout bank accounts.",
    objectives: [
      "Compare claimed trips vs GPS-verified trips in `courier_payouts`.",
      "Find bank accounts receiving payouts for multiple courier profiles.",
      "Submit the shared fraudulent bank account ID (`ACCT-...`).",
    ],
    suspects: [
      { name: "ACCT-4401", role: "Rico Mendes", note: "42 claimed / 42 GPS verified" },
      { name: "ACCT-9990", role: "Phantom Rider A & B", note: "345 claimed vs 20 GPS verified" },
      { name: "ACCT-4488", role: "Tanya Kim", note: "58 claimed / 57 GPS verified" },
    ],
    finalQuestionPrompt: "Enter the shared fraudulent bank account code (`ACCT-...`):",
    expectedCulprit: "ACCT-9990",
    expectedEvidenceKey: "ACCT-9990",
    hints: [
      "Inspect all rows in `courier_payouts`.",
      "Compute `claimed_trips - verified_gps_trips` to spot massive discrepancies.",
      "Group by `bank_account` using `HAVING COUNT(*) > 1`.",
    ],
    solutionExplanation:
      "`Phantom Rider A` (180 claimed vs 11 GPS) and `Phantom Rider B` (165 claimed vs 9 GPS) both route payouts ($7,570 total) into `ACCT-9990`.",
    xpReward: 100,
    estimatedMinutes: 15,
    clues: [
      {
        orderIndex: 1,
        title: "Payout Audit Triggered",
        description: "Courier ledger unlocked.",
        matchKeywords: [],
        clueText: "Legitimate riders typically keep claimed trips within 1-2 of verified GPS trips.",
        isStarter: true,
      },
      {
        orderIndex: 2,
        title: "GPS Telemetry Discrepancy",
        description: "Queried courier_payouts.",
        matchKeywords: ["courier_payouts", "verified_gps_trips", "bank_account"],
        clueText: "Two courier accounts show >93% unverified ghost trips funnelled to the same bank account.",
      },
    ],
  },
  {
    slug: "case-003-midnight-warehouse",
    caseNumber: 3,
    title: "Case 003: Midnight Warehouse",
    subtitle: "26 H100 GPU compute nodes vanished from cold storage",
    difficulty: "EASY",
    minRank: "Junior Investigator",
    datasetSlug: "detective_cyber",
    supportedEngines: "BOTH",
    storyIntroMd:
      "Inventory reconciliation discovered 26 high-value `GPU-H100-NODE` servers missing from Vault B.",
    briefingMd:
      "Join `warehouse_scans` with `employees` via `badge_id` to identify who scanned out negative inventory (`units_delta < 0`) after midnight.",
    objectives: [
      "Query `warehouse_scans` for negative `units_delta`.",
      "Join `employees` on `badge_id`.",
      "Name the responsible employee.",
    ],
    suspects: [
      { name: "Elena Vance", role: "Engineering", note: "Badge BDG-101" },
      { name: "Marcus Reed", role: "Infrastructure", note: "Badge BDG-204" },
      { name: "Devon Cole", role: "Warehouse Ops", note: "Badge BDG-309" },
      { name: "Sonia Alvarez", role: "Security", note: "Badge BDG-412" },
    ],
    finalQuestionPrompt: "Which employee scanned out the missing GPU nodes? (Full Name)",
    expectedCulprit: "Devon Cole",
    expectedEvidenceKey: "BDG-309",
    hints: [
      "Filter `warehouse_scans` where `units_delta < 0`.",
      "Match `warehouse_scans.badge_id = employees.badge_id`.",
      "Check who owns badge `BDG-309`.",
    ],
    solutionExplanation:
      "Badge `BDG-309` logged -14 and -12 units of `GPU-H100-NODE` at 01:40 and 01:55 AM, belonging to Warehouse Ops staff member **Devon Cole**.",
    xpReward: 100,
    estimatedMinutes: 15,
    clues: [
      {
        orderIndex: 1,
        title: "Vault B Inventory Alert",
        description: "Badge scanner logs available.",
        matchKeywords: [],
        clueText: "Outbound stock movements record negative `units_delta` values.",
        isStarter: true,
      },
      {
        orderIndex: 2,
        title: "Badge Match Found",
        description: "Joined warehouse_scans and employees.",
        matchKeywords: ["warehouse_scans", "badge_id", "employees"],
        clueText: "Badge BDG-309 removed 26 GPU nodes across two 1 AM scans.",
      },
    ],
  },
  {
    slug: "case-004-zero-day-data-leak",
    caseNumber: 4,
    title: "Case 004: The Zero-Day Data Leak",
    subtitle: "98 MB customer database dump exfiltrated from an external exit node",
    difficulty: "MEDIUM",
    minRank: "Junior Investigator",
    datasetSlug: "detective_cyber",
    supportedEngines: "BOTH",
    storyIntroMd:
      "Threat intel alerted SOC that customer data appeared on a darknet forum following an unusual off-hours VPN export.",
    briefingMd:
      "Analyze `login_events` joined with `employees` to detect non-corporate IPs (`country = 'Unknown'` or non-`10.0.*`) paired with massive `bytes_exported`.",
    objectives: [
      "Inspect `login_events` for non-USA or external IP logins.",
      "Rank events by `bytes_exported DESC`.",
      "Identify the employee whose credentials leaked 98 MB.",
    ],
    suspects: [
      { name: "Elena Vance", role: "Engineering", note: "12 KB internal" },
      { name: "Marcus Reed", role: "Infrastructure", note: "Mixed internal & unknown activity" },
      { name: "Sonia Alvarez", role: "Security", note: "5 KB internal" },
      { name: "Julian Mercer", role: "Payroll Admin", note: "Internal 10.0.5.33 exports" },
    ],
    finalQuestionPrompt: "Whose account executed the 98 MB Unknown-country exfiltration? (Full Name)",
    expectedCulprit: "Marcus Reed",
    expectedEvidenceKey: "185.220.101.9",
    hints: [
      "Query `login_events` ordered by `bytes_exported DESC`.",
      "Look at `country` and `ip_address` (corporate VPN starts with `10.0.`).",
      "Join `employees` on `employee_id`.",
    ],
    solutionExplanation:
      "At `2026-03-02 02:14:00`, **Marcus Reed**'s account logged in from Tor exit IP `185.220.101.9` (`country = 'Unknown'`) and exported 98,000,000 bytes.",
    xpReward: 100,
    estimatedMinutes: 18,
    clues: [
      {
        orderIndex: 1,
        title: "SOC Exfiltration Ticket",
        description: "VPN export telemetry loaded.",
        matchKeywords: [],
        clueText: "Internal office IPs always start with `10.0.` and resolve to `USA`.",
        isStarter: true,
      },
      {
        orderIndex: 2,
        title: "Foreign Exit Node Identified",
        description: "Inspected login_events IP or bytes_exported.",
        matchKeywords: ["login_events", "bytes_exported", "ip_address", "country"],
        clueText: "IP `185.220.101.9` (`Unknown`) transferred 98,000,000 bytes at 02:14 AM.",
      },
    ],
  },
  {
    slug: "case-005-shadow-procurement",
    caseNumber: 5,
    title: "Case 005: Shadow Procurement Ring",
    subtitle: "Uncover hidden shell vendors created on the same day",
    difficulty: "HARD",
    minRank: "Senior Detective",
    datasetSlug: "detective_finance",
    supportedEngines: "BOTH",
    storyIntroMd:
      "Internal audit suspects newly onboarded suppliers are actually shell companies tied together by duplicate registration metadata.",
    briefingMd:
      "Join `accounts`, `vendor_registry`, and `transactions` to uncover accounts opened in 2026 that share identical tax IDs and sum their total inflows.",
    objectives: [
      "Find accounts in `accounts` opened in 2026 (`opened_date >= '2026-01-01'`).",
      "Group `vendor_registry` by `tax_id` to find collisions.",
      "Submit the shared duplicate Tax ID (`TAX-...`).",
    ],
    suspects: [
      { name: "TAX-99102", role: "CloudScale Systems", note: "Opened 2021" },
      { name: "TAX-44120", role: "Nordic Logistics", note: "Opened 2022" },
      { name: "TAX-000-DUP", role: "Meridian Advisory & Vesper Consulting", note: "Opened 2026-02-01" },
    ],
    finalQuestionPrompt: "Enter the duplicate Tax ID shared by the two 2026 shell vendors (`TAX-...`):",
    expectedCulprit: "TAX-000-DUP",
    expectedEvidenceKey: "TAX-000-DUP",
    hints: [
      "Filter `accounts` where `opened_date >= '2026-01-01'`.",
      "Join `vendor_registry` on `account_id`.",
      "Check which `tax_id` appears more than once.",
    ],
    solutionExplanation:
      "`Meridian Advisory LLC` and `Vesper Consulting Group` were both opened on `2026-02-01` using duplicate tax ID `TAX-000-DUP`.",
    xpReward: 100,
    estimatedMinutes: 20,
    clues: [
      {
        orderIndex: 1,
        title: "Vendor Onboarding Audit",
        description: "Registry cross-check initialized.",
        matchKeywords: [],
        clueText: "Legitimate corporate vendors always carry unique registered tax IDs.",
        isStarter: true,
      },
      {
        orderIndex: 2,
        title: "Collision Detected",
        description: "Queried vendor_registry or accounts.",
        matchKeywords: ["vendor_registry", "tax_id", "opened_date"],
        clueText: "Two vendors created on 2026-02-01 share the exact same Tax ID.",
      },
    ],
  },
  {
    slug: "case-006-payroll-exfiltration",
    caseNumber: 6,
    title: "Case 006: The Executive Payroll Heist",
    subtitle: "Suspicious employee exporting 64 MB of internal HR files before midnight",
    difficulty: "HARD",
    minRank: "Senior Detective",
    datasetSlug: "detective_cyber",
    supportedEngines: "BOTH",
    storyIntroMd:
      "Even from an internal office IP, exporting over 50 MB of sensitive employee compensation tables just before midnight violates compliance policy.",
    briefingMd:
      "Write a query aggregating `bytes_exported` per employee from `login_events` where `country = 'USA'`, and find which internal employee exported > 50,000,000 bytes in total.",
    objectives: [
      "Filter `login_events` where `country = 'USA'`.",
      "Aggregate `SUM(bytes_exported)` per employee.",
      "Identify the Payroll Admin insider.",
    ],
    suspects: [
      { name: "Elena Vance", role: "Engineering", note: "12 KB total" },
      { name: "Marcus Reed", role: "Infrastructure", note: "48 KB USA / 98 MB Unknown" },
      { name: "Sonia Alvarez", role: "Security", note: "5 KB total" },
      { name: "Julian Mercer", role: "Payroll Admin", note: "66.2 MB from 10.0.5.33" },
    ],
    finalQuestionPrompt: "Which employee exported over 50 MB from an internal USA IP? (Full Name)",
    expectedCulprit: "Julian Mercer",
    expectedEvidenceKey: "10.0.5.33",
    hints: [
      "Join `employees` and `login_events`.",
      "Filter `WHERE country = 'USA'` and group by employee.",
      "Use `HAVING SUM(bytes_exported) > 50000000`.",
    ],
    solutionExplanation:
      "**Julian Mercer** (Payroll Admin, IP `10.0.5.33`) exported 2.2 MB + 64 MB = 66.2 MB from an internal USA IP, including a 23:55 dump.",
    xpReward: 100,
    estimatedMinutes: 20,
    clues: [
      {
        orderIndex: 1,
        title: "Insider Threat Brief",
        description: "Filtering out external Tor traffic.",
        matchKeywords: [],
        clueText: "Focus strictly on `country = 'USA'` logins with abnormally large data exports.",
        isStarter: true,
      },
      {
        orderIndex: 2,
        title: "Midnight Internal Dump",
        description: "Aggregated bytes_exported for USA logins.",
        matchKeywords: ["login_events", "bytes_exported", "USA"],
        clueText: "Employee #5 exported 66,200,000 bytes across two evening/midnight sessions.",
      },
    ],
  },
];
