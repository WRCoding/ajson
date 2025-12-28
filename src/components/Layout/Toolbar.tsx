import { useCallback } from 'react';
import {
  AlignLeft,
  Minimize2,
  Copy,
  Undo2,
  Redo2,
  ChevronsUpDown,
  ChevronsDownUp,
  Trash2,
  TreePine,
  FileCode,
} from 'lucide-react';
import { useJsonStore } from '@/store/jsonStore';
import { useUIStore } from '@/store/uiStore';
import { format, compress } from '@/utils/json/compress';

export function Toolbar() {
  const { tabs, activeTabId, updateTabContent } = useJsonStore();
  const { addToast, monacoEditor, codePanel, setCodePanel, setShowHistory } = useUIStore();

  // 获取当前活动标签页内容
  const activeTab = tabs.find((t) => t.id === activeTabId);
  const rawJson = activeTab?.content ?? '';

  // 格式化
  const handleFormat = useCallback(() => {
    if (!activeTabId) return;
    try {
      const formatted = format(rawJson);
      updateTabContent(activeTabId, formatted);
      if (monacoEditor) {
        monacoEditor.setValue(formatted);
      }
      addToast({ type: 'success', message: '格式化成功' });
    } catch {
      addToast({ type: 'error', message: '格式化失败: 无效的JSON' });
    }
  }, [rawJson, activeTabId, updateTabContent, monacoEditor, addToast]);

  // 压缩
  const handleCompress = useCallback(() => {
    if (!activeTabId) return;
    try {
      const compressed = compress(rawJson);
      updateTabContent(activeTabId, compressed);
      if (monacoEditor) {
        monacoEditor.setValue(compressed);
      }
      addToast({ type: 'success', message: '压缩成功' });
    } catch {
      addToast({ type: 'error', message: '压缩失败: 无效的JSON' });
    }
  }, [rawJson, activeTabId, updateTabContent, monacoEditor, addToast]);

  // 复制
  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(rawJson);
      addToast({ type: 'success', message: '已复制到剪贴板' });
    } catch {
      addToast({ type: 'error', message: '复制失败' });
    }
  }, [rawJson, addToast]);

  // 清空当前标签
  const handleClear = useCallback(() => {
    if (!activeTabId) return;
    updateTabContent(activeTabId, '{\n  \n}');
    if (monacoEditor) {
      monacoEditor.setValue('{\n  \n}');
    }
    addToast({ type: 'info', message: '已清空' });
  }, [activeTabId, updateTabContent, monacoEditor, addToast]);

  // 全部展开
  const handleExpandAll = useCallback(() => {
    if (monacoEditor) {
      monacoEditor.getAction('editor.unfoldAll')?.run();
      addToast({ type: 'success', message: '已全部展开' });
    }
  }, [monacoEditor, addToast]);

  // 全部折叠
  const handleCollapseAll = useCallback(() => {
    if (monacoEditor) {
      monacoEditor.getAction('editor.foldAll')?.run();
      addToast({ type: 'success', message: '已全部折叠' });
    }
  }, [monacoEditor, addToast]);

  // 撤销
  const handleUndo = useCallback(() => {
    if (monacoEditor) {
      monacoEditor.trigger('keyboard', 'undo', null);
    }
  }, [monacoEditor]);

  // 重做
  const handleRedo = useCallback(() => {
    if (monacoEditor) {
      monacoEditor.trigger('keyboard', 'redo', null);
    }
  }, [monacoEditor]);

  // 结构预览
  const handleStructure = useCallback(() => {
    setShowHistory(false);
    setCodePanel({ type: codePanel.type === 'structure' ? null : 'structure' });
  }, [codePanel.type, setCodePanel, setShowHistory]);

  // Java 转换
  const handleToJava = useCallback(() => {
    setShowHistory(false);
    setCodePanel({ type: codePanel.type === 'java' ? null : 'java' });
  }, [codePanel.type, setCodePanel, setShowHistory]);

  return (
    <div className="h-12 border-b border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-bg flex items-center px-4 gap-1">
      {/* 操作按钮组 */}
      <div className="flex items-center gap-1">
        <ToolButton
          icon={<AlignLeft size={16} />}
          label="格式化"
          onClick={handleFormat}
        />
        <ToolButton
          icon={<Minimize2 size={16} />}
          label="压缩"
          onClick={handleCompress}
        />
        <ToolButton
          icon={<Copy size={16} />}
          label="复制"
          onClick={handleCopy}
        />
      </div>

      <div className="w-px h-6 bg-gray-200 dark:bg-dark-border mx-2" />

      {/* 展开/折叠 */}
      <div className="flex items-center gap-1">
        <ToolButton
          icon={<ChevronsUpDown size={16} />}
          label="全部展开"
          onClick={handleExpandAll}
          disabled={!monacoEditor}
        />
        <ToolButton
          icon={<ChevronsDownUp size={16} />}
          label="全部折叠"
          onClick={handleCollapseAll}
          disabled={!monacoEditor}
        />
      </div>

      <div className="w-px h-6 bg-gray-200 dark:bg-dark-border mx-2" />

      {/* 结构 / 转换 */}
      <div className="flex items-center gap-1">
        <ToolButton
          icon={<TreePine size={16} />}
          label="结构"
          onClick={handleStructure}
          active={codePanel.type === 'structure'}
        />
        <ToolButton
          icon={<FileCode size={16} />}
          label="转Java"
          onClick={handleToJava}
          active={codePanel.type === 'java'}
        />
      </div>

      <div className="w-px h-6 bg-gray-200 dark:bg-dark-border mx-2" />

      {/* 撤销/重做 */}
      <div className="flex items-center gap-1">
        <ToolButton
          icon={<Undo2 size={16} />}
          label="撤销"
          onClick={handleUndo}
          disabled={!monacoEditor}
        />
        <ToolButton
          icon={<Redo2 size={16} />}
          label="重做"
          onClick={handleRedo}
          disabled={!monacoEditor}
        />
      </div>

      <div className="w-px h-6 bg-gray-200 dark:bg-dark-border mx-2" />

      {/* 清空 */}
      <ToolButton
        icon={<Trash2 size={16} />}
        label="清空"
        onClick={handleClear}
      />

      {/* 右侧提示 */}
      <div className="flex-1" />
      <span className="text-xs text-gray-400">Ctrl+F 搜索</span>
    </div>
  );
}

interface ToolButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
}

function ToolButton({ icon, label, onClick, disabled, active }: ToolButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm transition-colors
        ${
          disabled
            ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
            : active
            ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
        }
      `}
      title={label}
    >
      {icon}
      <span className="hidden lg:inline">{label}</span>
    </button>
  );
}
