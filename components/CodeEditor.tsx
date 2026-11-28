"use client";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { EditorView } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

const theme = EditorView.theme(
  {
    "&": { color: "#e8eaf0", backgroundColor: "transparent" },
    ".cm-content": { caretColor: "#a597ff", padding: "14px 0" },
    ".cm-cursor, .cm-dropCursor": { borderLeftColor: "#a597ff", borderLeftWidth: "2px" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "#8b7bff40 !important" },
    ".cm-gutters": { backgroundColor: "transparent", border: "none" },
    ".cm-lineNumbers .cm-gutterElement": { padding: "0 12px 0 16px" },
    ".cm-matchingBracket": { backgroundColor: "#8b7bff33", outline: "none" },
  },
  { dark: true },
);

const highlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.operatorKeyword], color: "#c4b5fd" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "#7dd3fc" },
  { tag: [t.definition(t.variableName)], color: "#e8eaf0" },
  { tag: [t.string], color: "#86efac" },
  { tag: [t.number, t.bool, t.null], color: "#fdba74" },
  { tag: [t.comment], color: "#5f6779", fontStyle: "italic" },
  { tag: [t.operator], color: "#f0abfc" },
  { tag: [t.className], color: "#fcd34d" },
  { tag: [t.self, t.special(t.variableName)], color: "#f9a8d4" },
]);

export function CodeEditor({ value, onChange, minHeight = "260px" }: { value: string; onChange: (v: string) => void; minHeight?: string }) {
  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      theme="none"
      extensions={[python(), theme, syntaxHighlighting(highlight), EditorView.lineWrapping]}
      basicSetup={{ foldGutter: false, highlightActiveLine: true, autocompletion: true, indentOnInput: true, tabSize: 4 }}
      minHeight={minHeight}
      aria-label="Code editor"
    />
  );
}
