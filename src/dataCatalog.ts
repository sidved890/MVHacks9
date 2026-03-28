export type SarLabel = 0 | 1;

export type SarChip = {
  id: string;
  src: string;
  fileName: string;
  label: SarLabel;
  labelName: "No oil" | "Oil feature";
  regionCode: string;
  chipIndex: number;
  x: number;
  y: number;
};

export type RegionStat = {
  code: string;
  total: number;
  oilCount: number;
  noOilCount: number;
  oilRatio: number;
};

export type OilSpillRecord = {
  id: number;
  target: SarLabel;
  features: number[];
  featureSum: number;
  featureMean: number;
  featurePeak: number;
};

const classZeroModules = import.meta.glob(
  "../sar_oilspill_data/data/S1SAR_UnBalanced_400by400_Class_0/0/*.jpg",
  { eager: true, import: "default" },
) as Record<string, string>;

const classOneModules = import.meta.glob(
  "../sar_oilspill_data/data/S1SAR_UnBalanced_400by400_Class_1/1/*.jpg",
  { eager: true, import: "default" },
) as Record<string, string>;

import oilSpillCsvRaw from "../oil_spill.csv?raw";

function parseImageEntry(
  filePath: string,
  imageUrl: string,
  label: SarLabel,
): SarChip {
  const fileName = filePath.split("/").pop() ?? "";
  const regionCodeMatch = fileName.match(/_([A-Za-z]{3})_cls_[01]\.jpg$/);
  const chipMatch = fileName.match(/^(\d+)_(\d+)_(\d+)_img_/);

  return {
    id: fileName.replace(".jpg", ""),
    src: imageUrl,
    fileName,
    label,
    labelName: label === 1 ? "Oil feature" : "No oil",
    regionCode: regionCodeMatch?.[1] ?? "UNK",
    chipIndex: Number(chipMatch?.[1] ?? "0"),
    x: Number(chipMatch?.[2] ?? "0"),
    y: Number(chipMatch?.[3] ?? "0"),
  };
}

function buildCatalog(): SarChip[] {
  const classZero = Object.entries(classZeroModules).map(([path, moduleUrl]) =>
    parseImageEntry(path, moduleUrl, 0),
  );
  const classOne = Object.entries(classOneModules).map(([path, moduleUrl]) =>
    parseImageEntry(path, moduleUrl, 1),
  );

  return [...classZero, ...classOne].sort((left, right) =>
    left.fileName.localeCompare(right.fileName),
  );
}

function buildRegionStats(catalog: SarChip[]): RegionStat[] {
  const byRegion = new Map<string, RegionStat>();

  for (const chip of catalog) {
    const current =
      byRegion.get(chip.regionCode) ??
      {
        code: chip.regionCode,
        total: 0,
        oilCount: 0,
        noOilCount: 0,
        oilRatio: 0,
      };

    current.total += 1;

    if (chip.label === 1) {
      current.oilCount += 1;
    } else {
      current.noOilCount += 1;
    }

    byRegion.set(chip.regionCode, current);
  }

  return [...byRegion.values()]
    .map((entry) => ({
      ...entry,
      oilRatio: entry.total === 0 ? 0 : entry.oilCount / entry.total,
    }))
    .sort((left, right) => right.total - left.total);
}

function buildOilSpillRecords(csvRaw: string): OilSpillRecord[] {
  const [headerLine, ...lines] = csvRaw.trim().split(/\r?\n/);
  const headers = headerLine.split(",");
  const targetIndex = headers.indexOf("target");
  const featureHeaders = headers.filter((header) => header !== "target");

  return lines
    .filter(Boolean)
    .map((line, index) => {
      const values = line.split(",");
      const features = featureHeaders.map((_, featureIndex) =>
        Number(values[featureIndex] ?? "0"),
      );
      const target = Number(values[targetIndex] ?? "0") as SarLabel;
      const featureSum = features.reduce((sum, value) => sum + value, 0);
      const featurePeak = features.reduce(
        (peak, value) => (value > peak ? value : peak),
        Number.NEGATIVE_INFINITY,
      );

      return {
        id: index + 1,
        target,
        features,
        featureSum,
        featureMean: featureSum / features.length,
        featurePeak,
      };
    });
}

export const sarCatalog = buildCatalog();
export const regionStats = buildRegionStats(sarCatalog);
export const oilSpillRecords = buildOilSpillRecords(oilSpillCsvRaw);

export const datasetSummary = {
  totalImages: sarCatalog.length,
  classZeroCount: sarCatalog.filter((item) => item.label === 0).length,
  classOneCount: sarCatalog.filter((item) => item.label === 1).length,
  regionCodes: regionStats.map((item) => item.code),
  topRegions: regionStats.slice(0, 6),
  csvRows: oilSpillRecords.length,
  csvOilCount: oilSpillRecords.filter((item) => item.target === 1).length,
  csvNoOilCount: oilSpillRecords.filter((item) => item.target === 0).length,
};

export const heroMosaic = [
  ...sarCatalog.filter((item) => item.label === 1).slice(0, 5),
  ...sarCatalog.filter((item) => item.label === 0).slice(0, 5),
];
