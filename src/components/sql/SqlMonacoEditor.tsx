"use client";

import * as React from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import type { SqlEngine, TableSchemaInfo } from "@/lib/sql-engine/types";
import { useTheme } from "@/components/theme/ThemeProvider";
import type { ThemeDefinition } from "@/lib/themes";

interface SqlMonacoEditorProps {
  value: string;
  onChange: (value: string) => void;
  engine: SqlEngine;
  tables?: TableSchemaInfo[];
  height?: string;
  fontSize?: number;
  readOnly?: boolean;
  onRun?: () => void;
  onSave?: () => void;
  onFormat?: () => void;
  errorMessage?: string | null;
  highlightedLines?: number[];
}

export function SqlMonacoEditor({
  value,
  onChange,
  engine,
  tables = [],
  height = "100%",
  fontSize = 14,
  readOnly = false,
  onRun,
  onSave,
  onFormat,
  errorMessage,
  highlightedLines = [],
}: SqlMonacoEditorProps) {
  const { theme } = useTheme();
  const editorRef = React.useRef<Parameters<OnMount>[0] | null>(null);
  const monacoRef = React.useRef<Parameters<OnMount>[1] | null>(null);
  const completionDisposableRef = React.useRef<{ dispose: () => void } | null>(null);
  const decorationIdsRef = React.useRef<string[]>([]);

  const applyMonacoTheme = React.useCallback(
    (monaco: Parameters<OnMount>[1], activeTheme: ThemeDefinition) => {
      monaco.editor.defineTheme("queryquest-active", {
        base: activeTheme.mode === "light" ? "vs" : "vs-dark",
        inherit: true,
        rules: [
          { token: "keyword", foreground: activeTheme.monaco.keyword, fontStyle: "bold" },
          { token: "string", foreground: activeTheme.monaco.string },
          { token: "number", foreground: activeTheme.monaco.number },
          { token: "comment", foreground: activeTheme.monaco.comment, fontStyle: "italic" },
        ],
        colors: {
          "editor.background": activeTheme.colors.bgEditor,
          "editor.foreground": `#${activeTheme.monaco.foreground}`,
          "editor.lineHighlightBackground": activeTheme.monaco.lineHighlight,
          "editorLineNumber.foreground": activeTheme.monaco.lineNumber,
          "editorLineNumber.activeForeground": activeTheme.monaco.lineNumberActive,
          "editor.selectionBackground": activeTheme.monaco.selection,
        },
      });
      monaco.editor.setTheme("queryquest-active");
    },
    []
  );

  const onRunRef = React.useRef(onRun);
  const onSaveRef = React.useRef(onSave);
  const onFormatRef = React.useRef(onFormat);
  React.useEffect(() => {
    onRunRef.current = onRun;
    onSaveRef.current = onSave;
    onFormatRef.current = onFormat;
  }, [onRun, onSave, onFormat]);

  React.useEffect(() => {
    const monaco = monacoRef.current;
    if (!monaco) return;

    completionDisposableRef.current?.dispose();
    const langId = engine === "mysql" ? "mysql" : "pgsql";

    const keywords = [
      "SELECT", "DISTINCT", "FROM", "WHERE", "AND", "OR", "NOT", "IN", "BETWEEN",
      "LIKE", "IS NULL", "IS NOT NULL", "ORDER BY", "GROUP BY", "HAVING", "LIMIT",
      "OFFSET", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "CROSS JOIN", "ON", "AS",
      "WITH", "CASE", "WHEN", "THEN", "ELSE", "END", "COUNT", "SUM", "AVG", "MIN",
      "MAX", "OVER", "PARTITION BY", "ROW_NUMBER", "RANK", "DENSE_RANK", "LAG",
      "LEAD", "COALESCE", "CAST", "CREATE TABLE", "INSERT INTO", "UPDATE", "DELETE",
      ...(engine === "postgresql"
        ? ["ILIKE", "FULL OUTER JOIN", "RETURNING", "ON CONFLICT", "STRING_AGG", "DATE_TRUNC", "TO_CHAR", "EXPLAIN ANALYZE", "SERIAL", "JSONB"]
        : ["DATE_FORMAT", "GROUP_CONCAT", "IFNULL", "AUTO_INCREMENT", "ON DUPLICATE KEY UPDATE", "JSON_EXTRACT", "SHOW TABLES"]),
    ];

    completionDisposableRef.current = monaco.languages.registerCompletionItemProvider(
      langId,
      {
        provideCompletionItems: (
          model: { getWordUntilPosition: (pos: { lineNumber: number; column: number }) => { startColumn: number; endColumn: number } },
          position: { lineNumber: number; column: number }
        ) => {
          const word = model.getWordUntilPosition(position);
          const range = {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: word.startColumn,
            endColumn: word.endColumn,
          };

          const suggestions = [
            ...keywords.map((kw) => ({
              label: kw,
              kind: monaco.languages.CompletionItemKind.Keyword,
              insertText: kw,
              range,
              detail: engine === "postgresql" ? "PostgreSQL keyword" : "MySQL 8.0 keyword",
            })),
            ...tables.map((t) => ({
              label: t.name,
              kind: monaco.languages.CompletionItemKind.Class,
              insertText: t.name,
              range,
              detail: `Table (${t.columns.length} columns)`,
            })),
            ...tables.flatMap((t) =>
              t.columns.map((c) => ({
                label: c.name,
                kind: monaco.languages.CompletionItemKind.Field,
                insertText: c.name,
                range,
                detail: `${t.name}.${c.name} (${c.dataType})`,
              }))
            ),
          ];

          return { suggestions };
        },
      }
    );

    return () => {
      completionDisposableRef.current?.dispose();
    };
  }, [engine, tables]);

  // Set error marker on editor model if errorMessage is present
  React.useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    const model = editor.getModel();
    if (!model) return;

    if (!errorMessage) {
      monaco.editor.setModelMarkers(model, "queryquest-sql", []);
      return;
    }

    const lineMatch = errorMessage.match(/line\s+(\d+)/i);
    const line = lineMatch ? Math.min(Number(lineMatch[1]), model.getLineCount()) : 1;
    monaco.editor.setModelMarkers(model, "queryquest-sql", [
      {
        startLineNumber: line,
        startColumn: 1,
        endLineNumber: line,
        endColumn: model.getLineMaxColumn(line),
        message: errorMessage,
        severity: monaco.MarkerSeverity.Error,
      },
    ]);
  }, [errorMessage]);

  // Highlight active SQL line(s) during step-by-step lesson animations
  React.useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    const model = editor.getModel();
    if (!model) return;

    const lineCount = model.getLineCount();
    const validLines = highlightedLines.filter((l) => l >= 1 && l <= lineCount);

    decorationIdsRef.current = editor.deltaDecorations(
      decorationIdsRef.current,
      validLines.map((lineNumber) => ({
        range: new monaco.Range(lineNumber, 1, lineNumber, 1),
        options: {
          isWholeLine: true,
          className: "qq-active-sql-line",
          linesDecorationsClassName: "qq-active-sql-glyph",
        },
      }))
    );

    if (validLines.length > 0) {
      editor.revealLineInCenterIfOutsideViewport(validLines[0]);
    }
  }, [highlightedLines, value]);

  React.useEffect(() => {
    const monaco = monacoRef.current;
    if (!monaco) return;
    applyMonacoTheme(monaco, theme);
  }, [theme, applyMonacoTheme]);

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    applyMonacoTheme(monaco, theme);

    // Ctrl/Cmd + Enter -> Run
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRunRef.current?.();
    });
    // Ctrl/Cmd + S -> Save
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      onSaveRef.current?.();
    });
    // Ctrl/Cmd + Shift + F -> Format
    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyF,
      () => {
        onFormatRef.current?.();
      }
    );
  };

  return (
    <div className="h-full w-full overflow-hidden bg-[#0D1117]">
      <Editor
        height={height}
        language={engine === "mysql" ? "mysql" : "pgsql"}
        theme="queryquest-active"
        value={value}
        onChange={(v) => onChange(v ?? "")}
        onMount={handleMount}
        options={{
          minimap: { enabled: false },
          fontSize,
          fontFamily: "var(--font-jetbrains-mono), JetBrains Mono, monospace",
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          automaticLayout: true,
          wordWrap: "on",
          tabSize: 2,
          padding: { top: 12, bottom: 12 },
          readOnly,
          suggestOnTriggerCharacters: true,
          quickSuggestions: { other: true, comments: false, strings: false },
        }}
      />
    </div>
  );
}
