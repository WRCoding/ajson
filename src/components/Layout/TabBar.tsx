import { useCallback } from 'react';
import { X, Plus, History } from 'lucide-react';
import { useJsonStore, Tab } from '@/store/jsonStore';
import { useUIStore } from '@/store/uiStore';

export function TabBar() {
  const { tabs, activeTabId, createTab, closeTab, setActiveTab } = useJsonStore();
  const { showHistory, setShowHistory } = useUIStore();

  const handleNewTab = useCallback(() => {
    createTab();
  }, [createTab]);

  const handleCloseTab = useCallback(
    (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      closeTab(id);
    },
    [closeTab]
  );

  const handleToggleHistory = useCallback(() => {
    setShowHistory(!showHistory);
  }, [showHistory, setShowHistory]);

  return (
    <div className="h-10 bg-gray-100 dark:bg-dark-bg border-b border-gray-200 dark:border-dark-border flex items-center">
      {/* 标签页列表 */}
      <div className="flex-1 flex items-center overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <TabItem
            key={tab.id}
            tab={tab}
            isActive={tab.id === activeTabId}
            onSelect={() => setActiveTab(tab.id)}
            onClose={(e) => handleCloseTab(e, tab.id)}
          />
        ))}

        {/* 新建标签按钮 */}
        <button
          onClick={handleNewTab}
          className="flex-shrink-0 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          title="新建标签页"
        >
          <Plus size={16} />
        </button>
      </div>

      {/* 历史记录按钮 */}
      <button
        onClick={handleToggleHistory}
        className={`
          flex-shrink-0 px-3 py-2 text-sm flex items-center gap-1.5 transition-colors border-l border-gray-200 dark:border-dark-border
          ${showHistory
            ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
            : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700'
          }
        `}
        title="历史记录"
      >
        <History size={16} />
        <span className="hidden sm:inline">历史</span>
      </button>
    </div>
  );
}

interface TabItemProps {
  tab: Tab;
  isActive: boolean;
  onSelect: () => void;
  onClose: (e: React.MouseEvent) => void;
}

function TabItem({ tab, isActive, onSelect, onClose }: TabItemProps) {
  return (
    <div
      onClick={onSelect}
      className={`
        group flex items-center gap-2 px-3 py-2 cursor-pointer border-r border-gray-200 dark:border-dark-border
        min-w-[100px] max-w-[180px] transition-colors
        ${
          isActive
            ? 'bg-white dark:bg-dark-editor text-gray-900 dark:text-gray-100'
            : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
        }
      `}
    >
      <span className="flex-1 truncate text-sm" title={tab.title}>
        {tab.title}
      </span>
      <button
        onClick={onClose}
        className={`
          flex-shrink-0 p-0.5 rounded transition-colors
          ${
            isActive
              ? 'text-gray-400 hover:text-gray-600 hover:bg-gray-200 dark:hover:text-gray-300 dark:hover:bg-gray-600'
              : 'text-gray-400 opacity-0 group-hover:opacity-100 hover:text-gray-600 hover:bg-gray-200 dark:hover:text-gray-300 dark:hover:bg-gray-600'
          }
        `}
        title="关闭标签页"
      >
        <X size={14} />
      </button>
    </div>
  );
}
