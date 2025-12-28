import { create } from 'zustand';
import type { Toast } from '@/types';
import type { editor } from 'monaco-editor';

interface CodePanelState {
  type: 'structure' | 'java' | null;
}

interface UIStore {
  // 主题
  theme: 'light' | 'dark';
  toggleTheme: () => void;

  // Monaco 编辑器引用
  monacoEditor: editor.IStandaloneCodeEditor | null;
  setMonacoEditor: (editor: editor.IStandaloneCodeEditor | null) => void;

  // 当前光标位置的 JSONPath
  currentPath: string;
  setCurrentPath: (path: string) => void;

  // 历史记录面板
  showHistory: boolean;
  setShowHistory: (show: boolean) => void;

  // 代码面板（结构预览 / Java 转换）
  codePanel: CodePanelState;
  setCodePanel: (state: CodePanelState) => void;

  // Toast通知
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

let toastIdCounter = 0;

export const useUIStore = create<UIStore>((set, get) => ({
  theme: (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    ? 'dark'
    : 'light',

  toggleTheme: () => {
    const newTheme = get().theme === 'light' ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
    set({ theme: newTheme });
  },

  monacoEditor: null,
  setMonacoEditor: (editor) => set({ monacoEditor: editor }),

  currentPath: '$',
  setCurrentPath: (path) => set({ currentPath: path }),

  showHistory: false,
  setShowHistory: (show) => set({ showHistory: show }),

  codePanel: { type: null },
  setCodePanel: (state) => set({ codePanel: state }),

  toasts: [],

  addToast: (toast) => {
    const id = `toast_${++toastIdCounter}`;
    const newToast = { ...toast, id };

    set((state) => ({
      toasts: [...state.toasts, newToast],
    }));

    // 自动移除
    const duration = toast.duration ?? 3000;
    if (duration > 0) {
      setTimeout(() => {
        get().removeToast(id);
      }, duration);
    }
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));

// 初始化主题
if (typeof window !== 'undefined') {
  const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.toggle('dark', isDark);
}
