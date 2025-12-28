import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 标签页数据结构
export interface Tab {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

// 历史记录项
export interface HistoryItem {
  id: string;
  title: string;
  content: string;
  savedAt: number;
}

interface JsonStore {
  // 标签页
  tabs: Tab[];
  activeTabId: string | null;

  // 最近使用的 JSON（最多10个）
  recentHistory: HistoryItem[];

  // 标签页操作
  createTab: (content?: string, title?: string) => string;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  updateTabContent: (id: string, content: string) => void;
  updateTabTitle: (id: string, title: string) => void;

  // 获取当前标签页
  getActiveTab: () => Tab | null;

  // 历史记录操作
  saveToHistory: (tab: Tab) => void;
  loadFromHistory: (id: string) => void;
  removeFromHistory: (id: string) => void;
  clearHistory: () => void;
}

// 生成唯一ID
function generateId(): string {
  return `tab_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// 从 JSON 内容生成标题
function generateTitle(content: string): string {
  if (!content.trim()) return '新建';

  try {
    const parsed = JSON.parse(content);
    if (typeof parsed === 'object' && parsed !== null) {
      const keys = Object.keys(parsed);
      if (keys.length > 0) {
        const preview = keys.slice(0, 2).join(', ');
        return keys.length > 2 ? `{${preview}, ...}` : `{${preview}}`;
      }
      if (Array.isArray(parsed)) {
        return `Array[${parsed.length}]`;
      }
    }
    return '新建';
  } catch {
    return '新建';
  }
}

// 最大历史记录数
const MAX_HISTORY = 10;

export const useJsonStore = create<JsonStore>()(
  persist(
    (set, get) => ({
      tabs: [],
      activeTabId: null,
      recentHistory: [],

      createTab: (content = '{\n  \n}', title?: string) => {
        const id = generateId();
        const now = Date.now();
        const newTab: Tab = {
          id,
          title: title || generateTitle(content),
          content,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          tabs: [...state.tabs, newTab],
          activeTabId: id,
        }));

        return id;
      },

      closeTab: (id: string) => {
        const state = get();
        const tabIndex = state.tabs.findIndex((t) => t.id === id);
        if (tabIndex === -1) return;

        // 保存到历史记录
        const closingTab = state.tabs[tabIndex];
        if (closingTab.content.trim() && closingTab.content !== '{\n  \n}') {
          get().saveToHistory(closingTab);
        }

        const newTabs = state.tabs.filter((t) => t.id !== id);

        // 如果关闭的是当前标签，切换到相邻标签
        let newActiveId = state.activeTabId;
        if (state.activeTabId === id) {
          if (newTabs.length > 0) {
            const newIndex = Math.min(tabIndex, newTabs.length - 1);
            newActiveId = newTabs[newIndex].id;
          } else {
            newActiveId = null;
          }
        }

        set({
          tabs: newTabs,
          activeTabId: newActiveId,
        });

        // 如果没有标签了，自动创建一个
        if (newTabs.length === 0) {
          get().createTab();
        }
      },

      setActiveTab: (id: string) => {
        set({ activeTabId: id });
      },

      updateTabContent: (id: string, content: string) => {
        set((state) => ({
          tabs: state.tabs.map((tab) =>
            tab.id === id
              ? { ...tab, content, updatedAt: Date.now() }
              : tab
          ),
        }));
      },

      updateTabTitle: (id: string, title: string) => {
        set((state) => ({
          tabs: state.tabs.map((tab) =>
            tab.id === id ? { ...tab, title } : tab
          ),
        }));
      },

      getActiveTab: () => {
        const state = get();
        return state.tabs.find((t) => t.id === state.activeTabId) || null;
      },

      saveToHistory: (tab: Tab) => {
        set((state) => {
          // 检查是否已存在相同内容
          const existingIndex = state.recentHistory.findIndex(
            (h) => h.content === tab.content
          );

          let newHistory = [...state.recentHistory];

          if (existingIndex !== -1) {
            // 已存在，移到最前面
            newHistory.splice(existingIndex, 1);
          }

          // 添加到最前面
          newHistory.unshift({
            id: generateId(),
            title: tab.title || generateTitle(tab.content),
            content: tab.content,
            savedAt: Date.now(),
          });

          // 限制数量
          if (newHistory.length > MAX_HISTORY) {
            newHistory = newHistory.slice(0, MAX_HISTORY);
          }

          return { recentHistory: newHistory };
        });
      },

      loadFromHistory: (id: string) => {
        const state = get();
        const historyItem = state.recentHistory.find((h) => h.id === id);
        if (!historyItem) return;

        // 创建新标签页
        get().createTab(historyItem.content, historyItem.title);
      },

      removeFromHistory: (id: string) => {
        set((state) => ({
          recentHistory: state.recentHistory.filter((h) => h.id !== id),
        }));
      },

      clearHistory: () => {
        set({ recentHistory: [] });
      },
    }),
    {
      name: 'ajson-storage',
      partialize: (state) => ({
        tabs: state.tabs,
        activeTabId: state.activeTabId,
        recentHistory: state.recentHistory,
      }),
    }
  )
);

// 初始化：确保至少有一个标签页
const initStore = () => {
  const state = useJsonStore.getState();
  if (state.tabs.length === 0) {
    state.createTab();
  }
};

// 延迟初始化，等待 persist 恢复数据
if (typeof window !== 'undefined') {
  setTimeout(initStore, 0);
}
