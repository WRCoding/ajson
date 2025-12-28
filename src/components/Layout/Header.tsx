import { Sun, Moon, Github } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';

export function Header() {
  const { theme, toggleTheme } = useUIStore();

  return (
    <header className="h-14 border-b border-gray-200 dark:border-dark-border bg-white dark:bg-dark-bg flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-sm">{'{}'}</span>
        </div>
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
          AJSON
        </h1>
        <span className="text-xs text-gray-400 dark:text-gray-500 hidden sm:inline">
          高性能JSON工具
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          title={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
        >
          {theme === 'light' ? (
            <Moon size={20} className="text-gray-600" />
          ) : (
            <Sun size={20} className="text-gray-400" />
          )}
        </button>

        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          title="GitHub"
        >
          <Github size={20} className="text-gray-600 dark:text-gray-400" />
        </a>
      </div>
    </header>
  );
}
