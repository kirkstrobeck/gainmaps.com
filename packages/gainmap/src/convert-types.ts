export type OutputPlan = { readonly input: string; readonly output: string | null; readonly stdout: boolean };

export type ConvertOptions = {
  readonly boost?: number;
  readonly headroom?: number;
  readonly quality?: number;
  readonly hdrModel?: "highlight" | "window";
  readonly matte?: "white" | "checkerboard";
  readonly dryRun: boolean;
  readonly force: boolean;
  readonly maxSize?: number;
  readonly quiet: boolean;
  readonly verbose: boolean;
  readonly continueOnError: boolean;
  readonly jobs: number;
};

export type ConvertResult = {
  readonly input: string;
  readonly output: string | null;
  readonly skipped: boolean;
  readonly bytesOut: number;
  readonly note: string;
};
