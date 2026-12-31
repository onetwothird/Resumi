export interface GenerateInput {
  prompt: string;
  /** JSON Schema. When set, the reply is JSON matching it. */
  schema?: Record<string, unknown>;
  pdf?: Buffer;
}
