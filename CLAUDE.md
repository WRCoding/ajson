# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
npm run dev      # Start development server (Vite)
npm run build    # TypeScript compile + Vite build
npm run preview  # Preview production build
```

## Architecture Overview

AJSON is a high-performance JSON editor/viewer built with React 19 + TypeScript + Zustand.

### Core Data Flow

```
JSON Input → flatten.ts → Map<string, FlatNode> → visibleIds[] → Virtual Scroll Render
                              ↓
                     jsonStore (Zustand)
                              ↓
                     History (undo/redo)
```

### State Management (Zustand)

**jsonStore.ts** - JSON data state:
- `nodes: Map<string, FlatNode>` - Flattened tree stored in Map for O(1) access
- `visibleIds: string[]` - Computed visible nodes for virtual scrolling
- `history: HistoryEntry[]` - 50-step undo/redo support
- Key operations: `loadJson`, `toggleNode`, `updateValue`, `addField`, `deleteNode`, `renameKey`

**uiStore.ts** - UI state:
- Theme, selection, hover, search, context menu, modals, toasts

### Key Data Structure

**FlatNode** (types/index.ts):
```typescript
{
  id: string           // Unique node ID
  path: string         // JSONPath ($.users[0].name)
  key: string          // Key name or array index
  value: unknown       // Actual value
  type: JsonValueType  // 'object'|'array'|'string'|'number'|'boolean'|'null'
  depth: number        // Nesting level
  parentId: string | null
  childrenIds: string[]
  expanded: boolean
  childCount: number
}
```

### Important Patterns

1. **Immutable Updates**: All store mutations create new Map/object copies for undo/redo support
2. **Flattened Storage**: Nested JSON is flattened to Map for efficient node lookup and updates
3. **Separated Visibility**: `nodes` holds full tree, `visibleIds` holds expanded view for rendering
4. **Web Worker**: Heavy JSON parsing runs in worker (workers/jsonParser.worker.ts)

### Key Utilities

- `utils/json/flatten.ts` - `flattenJson()`, `rebuildJson()`, `computeVisibleNodes()`
- `utils/json/path.ts` - JSONPath query, `getJsonPathAtOffset()` for cursor position
- `utils/json/compress.ts` - Format/compress JSON
- `utils/json/escape.ts` - Escape/unescape JSON strings

## Path Alias

Use `@/` to import from src directory (configured in tsconfig.json and vite.config.ts).
