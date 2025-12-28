// JSON 结构节点
export interface StructureNode {
  key: string;
  type: string;
  children?: StructureNode[];
  isArray?: boolean;
  arrayItemType?: string;
}

// 提取 JSON 结构
export function extractStructure(json: unknown, key = 'root'): StructureNode {
  if (json === null) {
    return { key, type: 'null' };
  }

  if (Array.isArray(json)) {
    const node: StructureNode = { key, type: 'array', isArray: true };
    if (json.length > 0) {
      // 取第一个元素分析数组项类型
      const firstItem = json[0];
      if (typeof firstItem === 'object' && firstItem !== null) {
        node.children = [extractStructure(firstItem, '[item]')];
        node.arrayItemType = 'object';
      } else {
        node.arrayItemType = typeof firstItem;
      }
    } else {
      node.arrayItemType = 'unknown';
    }
    return node;
  }

  if (typeof json === 'object') {
    const children: StructureNode[] = [];
    for (const [k, v] of Object.entries(json)) {
      children.push(extractStructure(v, k));
    }
    return { key, type: 'object', children };
  }

  return { key, type: typeof json };
}

// 格式化结构为树形字符串
export function formatStructure(node: StructureNode, indent = 0): string {
  const prefix = '  '.repeat(indent);
  let result = '';

  if (node.type === 'object' && node.children) {
    result += `${prefix}${node.key}: {\n`;
    for (const child of node.children) {
      result += formatStructure(child, indent + 1);
    }
    result += `${prefix}}\n`;
  } else if (node.type === 'array') {
    if (node.children && node.children.length > 0) {
      result += `${prefix}${node.key}: [\n`;
      result += formatStructure(node.children[0], indent + 1);
      result += `${prefix}]\n`;
    } else {
      result += `${prefix}${node.key}: [${node.arrayItemType}]\n`;
    }
  } else {
    result += `${prefix}${node.key}: ${node.type}\n`;
  }

  return result;
}

// 生成结构概览
export function generateStructureOverview(jsonStr: string): string {
  try {
    const json = JSON.parse(jsonStr);
    const structure = extractStructure(json);
    return formatStructure(structure);
  } catch (e) {
    return `解析失败: ${e instanceof Error ? e.message : 'Invalid JSON'}`;
  }
}
