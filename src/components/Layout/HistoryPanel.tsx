import { useCallback } from 'react';
import { X, Trash2, Clock } from 'lucide-react';
import { useJsonStore } from '@/store/jsonStore';
import { useUIStore } from '@/store/uiStore';

export function HistoryPanel() {
  const { recentHistory, loadFromHistory, removeFromHistory, clearHistory } = useJsonStore();
  const { showHistory, setShowHistory } = useUIStore();

  const handleClose = useCallback(() => {
    setShowHistory(false);
  }, [setShowHistory]);

  const handleLoad = useCallback(
    (id: string) => {
      loadFromHistory(id);
      setShowHistory(false);
    },
    [loadFromHistory, setShowHistory]
  );

  const handleRemove = useCallback(
    (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      removeFromHistory(id);
    },
    [removeFromHistory]
  );

  const handleClearAll = useCallback(() => {
    if (confirm('确定要清空所有历史记录吗？')) {
      clearHistory();
    }
  }, [clearHistory]);

  if (!showHistory) return null;

  return (
    <div className="w-72 border-l border-gray-200 dark:border-dark-border bg-white dark:bg-dark-editor flex flex-col">
      {/* 头部 */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-dark-border">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
          <Clock size={16} />
          <span>历史记录</span>
          <span className="text-xs text-gray-400">({recentHistory.length}/10)</span>
        </div>
        <div className="flex items-center gap-1">
          {recentHistory.length > 0 && (
            <button
              onClick={handleClearAll}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
              title="清空历史"
            >
              <Trash2 size={14} />
            </button>
          )}
          <button
            onClick={handleClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
            title="关闭"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* 历史列表 */}
      <div className="flex-1 overflow-y-auto">
        {recentHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm">
            <Clock size={32} className="mb-2 opacity-50" />
            <span>暂无历史记录</span>
            <span className="text-xs mt-1">关闭标签页时自动保存</span>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {recentHistory.map((item) => (
              <div
                key={item.id}
                onClick={() => handleLoad(item.id)}
                className="group p-3 rounded-lg cursor-pointer bg-gray-50 dark:bg-gray-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {formatTime(item.savedAt)}
                    </div>
                    <div className="text-xs text-gray-400 mt-1 font-mono truncate">
                      {getPreview(item.content)}
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleRemove(e, item.id)}
                    className="flex-shrink-0 p-1 text-gray-400 opacity-0 group-hover:opacity-100 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-all"
                    title="删除"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// 格式化时间
function formatTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  if (diff < 60000) {
    return '刚刚';
  } else if (diff < 3600000) {
    return `${Math.floor(diff / 60000)} 分钟前`;
  } else if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)} 小时前`;
  } else {
    const date = new Date(timestamp);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
}

// 获取内容预览
function getPreview(content: string): string {
  const trimmed = content.trim().replace(/\s+/g, ' ');
  return trimmed.length > 50 ? trimmed.slice(0, 50) + '...' : trimmed;
}
