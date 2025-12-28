// Java 类定义
interface JavaClass {
  name: string;
  fields: JavaField[];
}

interface JavaField {
  name: string;
  type: string;
  originalKey: string;
}

// 将 key 转换为 PascalCase 类名
function toPascalCase(str: string): string {
  return str
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
    .replace(/^[a-z]/, (chr) => chr.toUpperCase())
    .replace(/[^a-zA-Z0-9]/g, '');
}

// 将 key 转换为 camelCase 字段名
function toCamelCase(str: string): string {
  const pascal = toPascalCase(str);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

// 推断 Java 类型，同时收集需要生成的类
function inferJavaType(
  value: unknown,
  key: string,
  classes: Map<string, JavaClass>
): string {
  if (value === null) {
    return 'Object';
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return 'List<Object>';
    }
    const firstItem = value[0];
    if (typeof firstItem === 'object' && firstItem !== null && !Array.isArray(firstItem)) {
      const className = toPascalCase(key) + 'Item';
      generateClassFromObject(firstItem as Record<string, unknown>, className, classes);
      return `List<${className}>`;
    }
    const itemType = inferJavaType(firstItem, key, classes);
    return `List<${itemType}>`;
  }

  if (typeof value === 'object') {
    const className = toPascalCase(key);
    generateClassFromObject(value as Record<string, unknown>, className, classes);
    return className;
  }

  switch (typeof value) {
    case 'string':
      return 'String';
    case 'number':
      return Number.isInteger(value) ? 'Integer' : 'Double';
    case 'boolean':
      return 'Boolean';
    default:
      return 'Object';
  }
}

// 从对象生成类定义
function generateClassFromObject(
  obj: Record<string, unknown>,
  className: string,
  classes: Map<string, JavaClass>
): void {
  // 避免重复生成
  if (classes.has(className)) {
    return;
  }

  // 先占位，防止循环引用
  classes.set(className, { name: className, fields: [] });

  const fields: JavaField[] = [];

  for (const [key, value] of Object.entries(obj)) {
    const fieldName = toCamelCase(key);
    const fieldType = inferJavaType(value, key, classes);
    fields.push({
      name: fieldName,
      type: fieldType,
      originalKey: key,
    });
  }

  // 更新类定义
  classes.set(className, { name: className, fields });
}

// 生成单个类的代码（简洁版）
function generateSimpleClassCode(javaClass: JavaClass): string {
  let code = `public class ${javaClass.name} {\n`;

  for (const field of javaClass.fields) {
    if (field.originalKey !== field.name) {
      code += `    @JsonProperty("${field.originalKey}")\n`;
    }
    code += `    private ${field.type} ${field.name};\n`;
  }

  code += `}\n`;
  return code;
}

// 生成单个类的代码（完整版，带 getter/setter）
function generateFullClassCode(javaClass: JavaClass): string {
  let code = `public class ${javaClass.name} {\n\n`;

  // 字段定义
  for (const field of javaClass.fields) {
    if (field.originalKey !== field.name) {
      code += `    @JsonProperty("${field.originalKey}")\n`;
    }
    code += `    private ${field.type} ${field.name};\n`;
  }
  code += '\n';

  // Getter 和 Setter
  for (const field of javaClass.fields) {
    const capitalizedName = field.name.charAt(0).toUpperCase() + field.name.slice(1);

    code += `    public ${field.type} get${capitalizedName}() {\n`;
    code += `        return ${field.name};\n`;
    code += `    }\n\n`;

    code += `    public void set${capitalizedName}(${field.type} ${field.name}) {\n`;
    code += `        this.${field.name} = ${field.name};\n`;
    code += `    }\n\n`;
  }

  code += `}\n`;
  return code;
}

// 按依赖顺序排列类（被依赖的类排在前面）
function sortClassesByDependency(
  classes: Map<string, JavaClass>,
  rootClassName: string
): JavaClass[] {
  const result: JavaClass[] = [];
  const visited = new Set<string>();

  // 获取类的依赖（字段类型中引用的其他类）
  const getDependencies = (cls: JavaClass): string[] => {
    const deps: string[] = [];
    for (const field of cls.fields) {
      // 提取类型名（处理 List<ClassName>）
      const match = field.type.match(/^(?:List<)?([A-Z][a-zA-Z0-9]*)>?$/);
      if (match && classes.has(match[1])) {
        deps.push(match[1]);
      }
    }
    return deps;
  };

  // 深度优先遍历，后序输出
  const visit = (className: string) => {
    if (visited.has(className)) return;
    visited.add(className);

    const cls = classes.get(className);
    if (!cls) return;

    // 先访问依赖
    for (const dep of getDependencies(cls)) {
      visit(dep);
    }

    result.push(cls);
  };

  // 从根类开始遍历
  visit(rootClassName);

  return result;
}

// 检查是否需要导入
function checkImports(classes: Map<string, JavaClass>): { hasList: boolean; hasJsonProperty: boolean } {
  let hasList = false;
  let hasJsonProperty = false;

  for (const cls of classes.values()) {
    for (const field of cls.fields) {
      if (field.type.startsWith('List<')) hasList = true;
      if (field.originalKey !== field.name) hasJsonProperty = true;
    }
  }

  return { hasList, hasJsonProperty };
}

// 主函数：JSON 转 Java 实体类（简洁版）
export function jsonToJavaSimple(jsonStr: string, rootClassName = 'Root'): string {
  try {
    const json = JSON.parse(jsonStr);

    if (typeof json !== 'object' || json === null || Array.isArray(json)) {
      return '// JSON 根节点必须是对象类型';
    }

    const classes = new Map<string, JavaClass>();
    generateClassFromObject(json as Record<string, unknown>, rootClassName, classes);

    // 按依赖顺序排列
    const sortedClasses = sortClassesByDependency(classes, rootClassName);

    // 生成导入语句
    let result = '';
    const { hasList, hasJsonProperty } = checkImports(classes);

    if (hasList || hasJsonProperty) {
      if (hasList) {
        result += 'import java.util.List;\n';
      }
      if (hasJsonProperty) {
        result += 'import com.fasterxml.jackson.annotation.JsonProperty;\n';
      }
      result += '\n';
    }

    // 生成所有类
    for (const cls of sortedClasses) {
      result += generateSimpleClassCode(cls);
      result += '\n';
    }

    return result.trim();
  } catch (e) {
    return `// 解析失败: ${e instanceof Error ? e.message : 'Invalid JSON'}`;
  }
}

// JSON 转 Java 实体类（完整版）
export function jsonToJava(jsonStr: string, rootClassName = 'Root'): string {
  try {
    const json = JSON.parse(jsonStr);

    if (typeof json !== 'object' || json === null || Array.isArray(json)) {
      return '// JSON 根节点必须是对象类型';
    }

    const classes = new Map<string, JavaClass>();
    generateClassFromObject(json as Record<string, unknown>, rootClassName, classes);

    const sortedClasses = sortClassesByDependency(classes, rootClassName);

    let result = '';
    const { hasList, hasJsonProperty } = checkImports(classes);

    if (hasList || hasJsonProperty) {
      if (hasList) {
        result += 'import java.util.List;\n';
      }
      if (hasJsonProperty) {
        result += 'import com.fasterxml.jackson.annotation.JsonProperty;\n';
      }
      result += '\n';
    }

    for (const cls of sortedClasses) {
      result += generateFullClassCode(cls);
      result += '\n';
    }

    return result.trim();
  } catch (e) {
    return `// 解析失败: ${e instanceof Error ? e.message : 'Invalid JSON'}`;
  }
}

// 导出文件结构
export interface JavaFile {
  fileName: string;
  className: string;
  content: string;
}

// 生成单个文件的完整内容
function generateFileContent(
  javaClass: JavaClass,
  packageName?: string
): string {
  let content = '';

  // 包名
  if (packageName) {
    content += `package ${packageName};\n\n`;
  }

  // 检查该类是否需要导入
  let hasList = false;
  let hasJsonProperty = false;
  for (const field of javaClass.fields) {
    if (field.type.startsWith('List<')) hasList = true;
    if (field.originalKey !== field.name) hasJsonProperty = true;
  }

  if (hasList || hasJsonProperty) {
    if (hasList) {
      content += 'import java.util.List;\n';
    }
    if (hasJsonProperty) {
      content += 'import com.fasterxml.jackson.annotation.JsonProperty;\n';
    }
    content += '\n';
  }

  // 类定义
  content += generateFullClassCode(javaClass);

  return content;
}

// JSON 转 Java 文件列表（用于导出）
export function jsonToJavaFiles(
  jsonStr: string,
  rootClassName = 'Root',
  packageName?: string
): JavaFile[] {
  try {
    const json = JSON.parse(jsonStr);

    if (typeof json !== 'object' || json === null || Array.isArray(json)) {
      return [];
    }

    const classes = new Map<string, JavaClass>();
    generateClassFromObject(json as Record<string, unknown>, rootClassName, classes);

    const files: JavaFile[] = [];

    for (const [className, javaClass] of classes) {
      files.push({
        fileName: `${className}.java`,
        className,
        content: generateFileContent(javaClass, packageName),
      });
    }

    return files;
  } catch {
    return [];
  }
}
