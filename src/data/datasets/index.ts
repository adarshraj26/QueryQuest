import { companyHrDataset, ecommerceDataset } from "./core-datasets";
import {
  bankingDataset,
  foodDeliveryDataset,
  ottStreamingDataset,
  socialMediaDataset,
} from "./analytics-datasets";
import {
  detectiveCyberDataset,
  detectiveFinanceDataset,
  dialectLabDataset,
} from "./detective-datasets";
import type { DatasetDefinition } from "./types";

export type { DatasetColumnMeta, DatasetDefinition, DatasetTableMeta } from "./types";

export const ALL_DATASETS: DatasetDefinition[] = [
  companyHrDataset,
  ecommerceDataset,
  bankingDataset,
  foodDeliveryDataset,
  socialMediaDataset,
  ottStreamingDataset,
  detectiveFinanceDataset,
  detectiveCyberDataset,
  dialectLabDataset,
];

export const DATASET_MAP = new Map<string, DatasetDefinition>(
  ALL_DATASETS.map((d) => [d.slug, d])
);

export function getDatasetBySlug(slug: string): DatasetDefinition {
  return DATASET_MAP.get(slug) ?? ecommerceDataset;
}
