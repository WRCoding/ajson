import { useEffect } from 'react';
import { Header } from './components/Layout/Header';
import { TabBar } from './components/Layout/TabBar';
import { Toolbar } from './components/Layout/Toolbar';
import { StatusBar } from './components/Layout/StatusBar';
import { HistoryPanel } from './components/Layout/HistoryPanel';
import { CodePanel } from './components/Layout/CodePanel';
import { MonacoJsonEditor } from './components/Editor/MonacoJsonEditor';
import { ToastContainer } from './components/UI/Toast';
import { useUIStore } from './store/uiStore';

export default function App() {
  const { theme } = useUIStore();

  // 初始化主题
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-gray-100">
      <Header />
      <TabBar />
      <Toolbar />

      <main className="flex-1 flex overflow-hidden">
        <MonacoJsonEditor />
        <CodePanel />
        <HistoryPanel />
      </main>

      <StatusBar />
      <ToastContainer />
    </div>
  );
}
