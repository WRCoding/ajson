import { useCallback, useMemo, useState } from 'react';
import { X, Copy, FileCode, TreePine, Download } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { useJsonStore } from '@/store/jsonStore';
import { useUIStore } from '@/store/uiStore';
import { generateStructureOverview } from '@/utils/json/structure';
import { jsonToJavaSimple, jsonToJavaFiles } from '@/utils/json/toJava';

export function CodePanel() {
  const { tabs, activeTabId } = useJsonStore();
  const { codePanel, setCodePanel, addToast } = useUIStore();
  const [packageName, setPackageName] = useState('com.example.model');

  const activeTab = tabs.find((t) => t.id === activeTabId);
  const rawJson = activeTab?.content ?? '';

  // 生成内容
  const content = useMemo(() => {
    if (!codePanel.type || !rawJson.trim()) return '';

    try {
      JSON.parse(rawJson);
    } catch {
      return '// JSON 格式无效，请先修正错误';
    }

    switch (codePanel.type) {
      case 'structure':
        return generateStructureOverview(rawJson);
      case 'java':
        return jsonToJavaSimple(rawJson);
      default:
        return '';
    }
  }, [codePanel.type, rawJson]);

  const handleClose = useCallback(() => {
    setCodePanel({ type: null });
  }, [setCodePanel]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(content);
      addToast({ type: 'success', message: '已复制到剪贴板' });
    } catch {
      addToast({ type: 'error', message: '复制失败' });
    }
  }, [content, addToast]);

  // 导出 Java 文件
  const handleExport = useCallback(async () => {
    try {
      const files = jsonToJavaFiles(rawJson, 'Root', packageName || undefined);

      if (files.length === 0) {
        addToast({ type: 'error', message: '没有可导出的文件' });
        return;
      }

      const zip = new JSZip();

      // 创建包目录结构
      const packagePath = packageName ? packageName.replace(/\./g, '/') : '';

      for (const file of files) {
        const filePath = packagePath ? `${packagePath}/${file.fileName}` : file.fileName;
        zip.file(filePath, file.content);
      }

      const blob = await zip.generateAsync({ type: 'blob' });
      saveAs(blob, 'java-entities.zip');

      addToast({ type: 'success', message: `已导出 ${files.length} 个文件` });
    } catch (e) {
      addToast({ type: 'error', message: '导出失败' });
    }
  }, [rawJson, packageName, addToast]);

  if (!codePanel.type) return null;

  const title = codePanel.type === 'structure' ? 'JSON 结构' : 'Java 实体类';
  const Icon = codePanel.type === 'structure' ? TreePine : FileCode;

  return (
    <div className="w-96 border-l border-gray-200 dark:border-dark-border bg-white dark:bg-dark-editor flex flex-col">
      {/* 头部 */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-dark-border">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
          <Icon size={16} />
          <span>{title}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleCopy}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
            title="复制"
          >
            <Copy size={14} />
          </button>
          <button
            onClick={handleClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
            title="关闭"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Java 导出选项 */}
      {codePanel.type === 'java' && (
        <div className="px-4 py-3 border-b border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-gray-800">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={packageName}
              onChange={(e) => setPackageName(e.target.value)}
              placeholder="包名 (可选)"
              className="flex-1 px-2 py-1.5 text-sm border border-gray-200 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleExport}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded transition-colors"
            >
              <Download size={14} />
              <span>导出</span>
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            每个类将导出为独立的 .java 文件，打包成 zip 下载
          </p>
        </div>
      )}

      {/* 内容区域 */}
      <div className="flex-1 overflow-auto p-4">
        <pre className="text-sm font-mono text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
          {content}
        </pre>
      </div>
    </div>
  );
}
