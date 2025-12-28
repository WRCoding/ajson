// 复制JSONPath到剪贴板
export async function copyPathToClipboard(path: string): Promise<void> {
  await navigator.clipboard.writeText(path);
}

// 根据光标偏移量计算 JSONPath
export function getJsonPathAtOffset(jsonText: string, offset: number): string {
  if (!jsonText.trim()) return '$';

  const path: (string | number)[] = [];

  interface Context {
    type: 'object' | 'array';
    index: number;
    expectKey: boolean;
    hasKey: boolean;
  }

  const stack: Context[] = [];
  let i = 0;
  let currentKey: string | null = null;

  const skipWhitespace = () => {
    while (i < jsonText.length && /\s/.test(jsonText[i])) i++;
  };

  // 解析字符串，返回内容和结束位置
  const parseString = (): { content: string; endPos: number } => {
    i++; // 跳过开头的 "
    let str = '';
    while (i < jsonText.length) {
      const ch = jsonText[i];
      if (ch === '\\' && i + 1 < jsonText.length) {
        str += jsonText[i + 1];
        i += 2;
        continue;
      }
      if (ch === '"') {
        const endPos = i;
        i++; // 跳过结尾的 "
        return { content: str, endPos };
      }
      str += ch;
      i++;
    }
    return { content: str, endPos: i };
  };

  // 跳过值
  const skipValue = (): number => {
    skipWhitespace();
    if (i >= jsonText.length) return i;

    const ch = jsonText[i];
    if (ch === '"') {
      const result = parseString();
      return result.endPos;
    } else if (ch === '{' || ch === '[') {
      return i;
    } else {
      while (i < jsonText.length && !/[\s,\]\}]/.test(jsonText[i])) {
        i++;
      }
      return i - 1;
    }
  };

  while (i < jsonText.length) {
    skipWhitespace();
    if (i >= jsonText.length) break;

    const ch = jsonText[i];

    // 检查是否已经处理到光标位置
    if (i > offset) break;

    if (ch === '{') {
      if (currentKey !== null) {
        path.push(currentKey);
        currentKey = null;
      }
      stack.push({ type: 'object', index: 0, expectKey: true, hasKey: false });
      i++;
      continue;
    }

    if (ch === '[') {
      if (currentKey !== null) {
        path.push(currentKey);
        currentKey = null;
      }
      stack.push({ type: 'array', index: 0, expectKey: false, hasKey: false });
      path.push(0);
      i++;
      continue;
    }

    if (ch === '}') {
      const ctx = stack.pop();
      if (ctx?.type === 'object' && ctx.hasKey) {
        path.pop();
      }
      i++;
      continue;
    }

    if (ch === ']') {
      stack.pop();
      if (path.length > 0 && typeof path[path.length - 1] === 'number') {
        path.pop();
      }
      i++;
      continue;
    }

    if (ch === ',') {
      const ctx = stack[stack.length - 1];
      if (ctx) {
        if (ctx.type === 'array') {
          ctx.index++;
          if (path.length > 0 && typeof path[path.length - 1] === 'number') {
            path[path.length - 1] = ctx.index;
          }
        } else if (ctx.type === 'object') {
          if (ctx.hasKey) {
            path.pop();
            ctx.hasKey = false;
          }
          ctx.expectKey = true;
        }
      }
      currentKey = null;
      i++;
      continue;
    }

    if (ch === ':') {
      const ctx = stack[stack.length - 1];
      if (ctx?.type === 'object' && currentKey !== null) {
        path.push(currentKey);
        ctx.hasKey = true;
        ctx.expectKey = false;
        currentKey = null;
      }
      i++;
      continue;
    }

    if (ch === '"') {
      const ctx = stack[stack.length - 1];
      const stringStart = i;
      const { content, endPos } = parseString();

      // 如果光标在字符串内部
      if (offset >= stringStart && offset <= endPos) {
        if (ctx?.type === 'object' && ctx.expectKey) {
          // 光标在 key 字符串内，显示父级路径
          break;
        } else {
          // 光标在 value 字符串内，显示当前路径
          break;
        }
      }

      if (ctx?.type === 'object' && ctx.expectKey) {
        currentKey = content;
      }
      continue;
    }

    // 其他值
    const valueStart = i;
    const valueEnd = skipValue();
    if (offset >= valueStart && offset <= valueEnd) {
      break;
    }
  }

  // 构建 JSONPath 字符串
  let result = '$';
  for (const segment of path) {
    if (typeof segment === 'number') {
      result += `[${segment}]`;
    } else {
      if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(segment)) {
        result += `.${segment}`;
      } else {
        result += `["${segment}"]`;
      }
    }
  }

  return result;
}
