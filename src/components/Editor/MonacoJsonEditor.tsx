import { useCallback, useEffect, useRef } from 'react';
import Editor, { OnMount, OnChange } from '@monaco-editor/react';
import type { editor } from 'monaco-editor';
import { useJsonStore } from '@/store/jsonStore';
import { useUIStore } from '@/store/uiStore';
import { getJsonPathAtOffset } from '@/utils/json/path';

export function MonacoJsonEditor() {
  const { tabs, activeTabId, updateTabContent, updateTabTitle } = useJsonStore();
  const { theme, setCurrentPath, setMonacoEditor } = useUIStore();
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const isInternalUpdate = useRef(false);

  // 获取当前活动标签页
  const activeTab = tabs.find((t) => t.id === activeTabId);
  const content = activeTab?.content ?? '{\n  \n}';

  // 当标签页切换时，更新编辑器内容
  useEffect(() => {
    if (editorRef.current && !isInternalUpdate.current) {
      const currentValue = editorRef.current.getValue();
      if (currentValue !== content) {
        editorRef.current.setValue(content);
      }
    }
    isInternalUpdate.current = false;
  }, [activeTabId, content]);

  // 编辑器挂载
  const handleEditorMount: OnMount = useCallback((editor, monaco) => {
    editorRef.current = editor;
    setMonacoEditor(editor);

    // 配置 JSON 语言特性
    monaco.languages.json.jsonDefaults.setDiagnosticsOptions({
      validate: true,
      allowComments: false,
      schemas: [],
      enableSchemaRequest: false,
    });

    // 添加格式化快捷键 Shift+Alt+F
    editor.addAction({
      id: 'format-json',
      label: '格式化JSON',
      keybindings: [monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyF],
      run: () => {
        editor.getAction('editor.action.formatDocument')?.run();
      },
    });

    // 监听光标位置变化，更新 JSONPath
    editor.onDidChangeCursorPosition((e) => {
      const model = editor.getModel();
      if (!model) return;

      const offset = model.getOffsetAt(e.position);
      const text = model.getValue();
      const path = getJsonPathAtOffset(text, offset);
      setCurrentPath(path);
    });

    // 聚焦编辑器
    editor.focus();
  }, [setCurrentPath, setMonacoEditor]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      setMonacoEditor(null);
    };
  }, [setMonacoEditor]);

  // 内容变化（用户输入）
  const handleChange: OnChange = useCallback((value) => {
    if (value === undefined || !activeTabId) return;

    isInternalUpdate.current = true;
    updateTabContent(activeTabId, value);

    // 尝试解析并更新标题
    try {
      JSON.parse(value);
      // 有效 JSON，尝试生成更好的标题
      const parsed = JSON.parse(value);
      if (typeof parsed === 'object' && parsed !== null) {
        const keys = Object.keys(parsed);
        if (keys.length > 0) {
          const preview = keys.slice(0, 2).join(', ');
          const title = keys.length > 2 ? `{${preview}, ...}` : `{${preview}}`;
          updateTabTitle(activeTabId, title);
        } else if (Array.isArray(parsed)) {
          updateTabTitle(activeTabId, `Array[${parsed.length}]`);
        }
      }
    } catch {
      // 无效 JSON，保持原标题
    }
  }, [activeTabId, updateTabContent, updateTabTitle]);

  if (!activeTab) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400">
        没有打开的标签页
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Editor
        key={activeTabId}
        height="100%"
        defaultLanguage="json"
        defaultValue={content}
        theme={theme === 'dark' ? 'vs-dark' : 'light'}
        onChange={handleChange}
        onMount={handleEditorMount}
        options={{
          fontSize: 14,
          fontFamily: "'JetBrains Mono', 'Fira Code', Monaco, Consolas, monospace",
          lineNumbers: 'on',
          minimap: { enabled: true },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on',
          folding: true,
          foldingStrategy: 'indentation',
          formatOnPaste: true,
          formatOnType: false,
          autoClosingBrackets: 'always',
          autoClosingQuotes: 'always',
          autoClosingOvertype: 'always',
          autoSurround: 'languageDefined',
          matchBrackets: 'always',
          renderLineHighlight: 'all',
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          smoothScrolling: true,
          padding: { top: 16, bottom: 16 },
          bracketPairColorization: { enabled: true },
          guides: {
            bracketPairs: true,
            indentation: true,
          },
        }}
      />
    </div>
  );
}
