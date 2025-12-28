// JSON压缩（移除所有空白）
export function compress(json: string): string {
  try {
    const parsed = JSON.parse(json);
    return JSON.stringify(parsed);
  } catch {
    throw new Error('Invalid JSON');
  }
}

// JSON格式化（美化）
export function format(json: string, indent: number = 2): string {
  try {
    const parsed = JSON.parse(json);
    return JSON.stringify(parsed, null, indent);
  } catch {
    throw new Error('Invalid JSON');
  }
}

// 获取JSON大小（字节）
export function getSize(json: string): number {
  return new Blob([json]).size;
}

// 格式化文件大小
export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
