export type Variant = 'rounded' | 'sharp' | 'solid' | 'duotone';
/** `tone` is the default opacity of a second-tone shape; `filled` marks a solid shape in a line style. */
export interface PathData { d: string; tone?: number; filled?: number; stroke?: number; evenOdd?: number }
export interface PartData { id: string; paths: PathData[] }
export interface IconData { name: string; mirror: boolean; variants: Record<Variant, PartData[]> }
export interface TrackData {
  part: string;
  property: string;
  pivot: number[];
  ease: string;
  curve: number[];
  keyframes: { at: number; value: number }[];
}
export interface MotionData {
  duration: number;
  parts: TrackData[];
  overrides: Record<string, Record<string, { paths: string[]; clip?: string }>>;
}
