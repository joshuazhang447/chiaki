export type Point = [number, number];

export interface RegionOptions {
  centre: Point;
  span: number;
  ratio: number;
  shown: string[];
  within?: string[];
  labels: { name: string; at: string | Point; dot?: string }[];
  curved?: boolean;
}

export function silhouette(
  code: string,
  size?: number,
  tolerance?: number,
): { width: number; height: number; path: string };

export function region(options: RegionOptions): {
  width: number;
  height: number;
  others: string;
  shown: string;
  dots: Point[];
  labels: { name: string; x: number; y: number }[];
};

export function world(groupOf: (code: string) => string | undefined): {
  width: number;
  height: number;
  dots: { group: string; x: number; y: number }[];
  groups: { group: string; path: string }[];
};
