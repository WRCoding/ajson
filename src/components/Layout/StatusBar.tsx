import { useCallback } from 'react';
import { Copy } from 'lucide-react';
import { useJsonStore } from '@/store/jsonStore';
import { useUIStore } from '@/store/uiStore';
import { formatSize, getSize } from '@/utils/json/compress';

export function StatusBar() {
  const { tabs, activeTabId } = useJsonStore();
  const { currentPath, addToast } = useUIStore();

  const activeTab = tabs.find((t) => t.id === activeTabId);
  const rawJson = activeTab?.content ?? '';
  const size = rawJson ? getSize(rawJson) : 0;

  // 复制 JSONPath
  const handleCopyPath = useCallback(async () => {
    if (currentPath) {
      await navigator.clipboard.writeText(currentPath);
      addToast({ type: 'success', message: 'JSONPath 已复制' });
    }
  }, [currentPath, addToast]);

  return (
    <footer className="h-8 border-t border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-bg flex items-center px-4 text-xs text-gray-500 dark:text-gray-400">
      <div className="flex items-center gap-4">
        {rawJson && (
          <span>大小: {formatSize(size)}</span>
        )}
      </div>

      <div className="flex-1" />

      {currentPath && (
        <div className="flex items-center gap-2 font-mono">
          <span className="text-gray-400">Path:</span>
          <span className="text-blue-600 dark:text-blue-400">
            {currentPath}
          </span>
          <button
            onClick={handleCopyPath}
            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
            title="复制 JSONPath"
          >
            <Copy size={12} />
          </button>
        </div>
      )}
    </footer>
  );
}
