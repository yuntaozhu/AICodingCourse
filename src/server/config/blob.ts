export function getBlobReadWriteToken(): string | undefined {
  return process.env.AICODING_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN;
}
