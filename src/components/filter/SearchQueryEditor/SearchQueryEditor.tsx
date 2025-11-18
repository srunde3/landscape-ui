import type { FC } from "react";
import type { Monaco } from "@monaco-editor/react";
import { useCallback } from "react";
import CodeEditor from "@/components/form/CodeEditor";

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

interface SearchQueryEditorProps {
  readonly label: string;
  readonly value: string | undefined;
  readonly onChange?: (value: string | undefined) => void;
  readonly error?: string | false;
  readonly required?: boolean;
  readonly className?: string;
  readonly labelClassName?: string;
  readonly headerContent?: React.ReactNode;
  readonly options?: React.ComponentProps<typeof CodeEditor>["options"];
  readonly languageId: string;
  readonly terms: string[];
}

const registeredLanguages = new Set<string>();
const registeredCompletionProviders = new Set<string>();
const languageTerms: Record<string, string[]> = {};

const configureSearchLanguage = (
  monaco: Monaco,
  languageId: string,
  terms: string[],
) => {
  const cleanedTerms = terms.map((t) => t.trim()).filter(Boolean);
  const uniqueTerms = Array.from(new Set(cleanedTerms));
  languageTerms[languageId] = uniqueTerms;

  const termPattern =
    uniqueTerms.length > 0
      ? uniqueTerms.map(escapeRegExp).join("|")
      : "NEVER_MATCH";

  if (!registeredLanguages.has(languageId)) {
    monaco.languages.register({ id: languageId });
    registeredLanguages.add(languageId);
  }

  monaco.languages.setMonarchTokensProvider(languageId, {
    tokenizer: {
      root: [
        [/\s+/, "white"],
        [/\b(AND|OR|NOT)\b/, "keyword"],
        [new RegExp(`\\b(${termPattern})(?=:)`), "type.identifier"],
        [/".*?"/, "string"],
        [/[0-9]+/, "number"],
        [/:/, "delimiter"],
      ],
    },
  });

  if (!registeredCompletionProviders.has(languageId)) {
    monaco.languages.registerCompletionItemProvider(languageId, {
      triggerCharacters: [":", " ", '"'],
      provideCompletionItems(model, position) {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };

        const lineContent = model.getLineContent(position.lineNumber);
        const cursorIndex = position.column - 1;
        const textBeforeCursor = lineContent.slice(0, cursorIndex);

        const match = textBeforeCursor.match(/([^\s]+)$/);
        const token = match?.[1] ?? "";

        const colonIndex = token.indexOf(":");
        let inValuePosition = false;
        let contextTerm: string | null = null;

        if (colonIndex !== -1) {
          contextTerm = token.slice(0, colonIndex);
          inValuePosition = true;
        }

        const currentTerms = languageTerms[languageId] ?? [];

        if (inValuePosition && contextTerm) {
          const placeholder = `<${contextTerm}_type>`;

          return {
            suggestions: [
              {
                label: placeholder,
                kind: monaco.languages.CompletionItemKind.Text,
                insertText: placeholder,
                range,
                detail: `Value for "${contextTerm}"`,
              },
            ],
          };
        }

        const termSuggestions = currentTerms.map((term) => ({
          label: term,
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: `${term}:`,
          range,
          detail: "Search term",
        }));

        const operatorSuggestions = ["AND", "OR", "NOT"].map((op) => ({
          label: op,
          kind: monaco.languages.CompletionItemKind.Operator,
          insertText: op,
          range,
          detail: "Logical operator",
        }));

        return {
          suggestions: [...termSuggestions, ...operatorSuggestions],
        };
      },
    });

    registeredCompletionProviders.add(languageId);
  }
};

const SearchQueryEditor: FC<SearchQueryEditorProps> = ({
  label,
  value,
  onChange,
  error = false,
  required = false,
  className,
  labelClassName,
  headerContent,
  options,
  languageId,
  terms,
}) => {
  const monacoBeforeMount = useCallback(
    (monaco: Monaco) => {
      if (terms.length > 0) {
        configureSearchLanguage(monaco, languageId, terms);
      }
    },
    [languageId, terms],
  );

  return (
    <CodeEditor
      label={label}
      value={value}
      onChange={onChange}
      error={error}
      required={required}
      className={className}
      labelClassName={labelClassName}
      headerContent={headerContent}
      language={languageId}
      monacoBeforeMount={monacoBeforeMount}
      options={{
        fixedOverflowWidgets: true,
        suggestOnTriggerCharacters: true,
        quickSuggestions: true,
        ...options,
      }}
    />
  );
};

export default SearchQueryEditor;
