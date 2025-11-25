// import * as Yup from "yup";
// import type { Monaco } from "@monaco-editor/react";

// import type {
//   BooleanString,
//   LicenseType,
//   LogicalOperatorType,
//   ProfileType,
//   UsgStatus,
//   ValidRootKey,
//   WslStatus,
// } from "./constants";
// import {
//   ALERT_TYPES,
//   PROFILE_TYPES,
//   USG_STATUSES,
//   WSL_STATUSES,
//   LICENSE_TYPES,
//   BOOLEANS,
//   LOGICAL_OPERATORS,
//   VALID_ROOT_KEYS,
//   INTEGER_REGEX,
//   TRAILING_WHITESPACE_REGEX,
//   QUERY_TOKEN_REGEX,
//   LAST_TOKEN_REGEX,
//   DOUBLE_QUOTE_REGEX,
//   createRootKeyRegex,
//   WHITESPACE_TOKEN_REGEX,
//   LOGICAL_OPERATOR_HIGHLIGHT_REGEX,
//   NUMBER_BEFORE_COLON_REGEX,
//   KEY_BEFORE_COLON_REGEX,
//   QUOTED_STRING_REGEX,
//   NUMBER_REGEX,
//   COLON_REGEX,
// } from "./constants";
// import type { MonacoRange, ValidationResult } from "./types";

// const isInteger = (val: string) => INTEGER_REGEX.test(val);

// const isUsgStatus = (s: string): s is UsgStatus =>
//   USG_STATUSES.includes(s as UsgStatus);

// const isWslStatus = (s: string): s is WslStatus =>
//   WSL_STATUSES.includes(s as WslStatus);

// const isProfileType = (t: string): t is ProfileType =>
//   PROFILE_TYPES.includes(t as ProfileType);

// const isLicenseType = (t: string): t is LicenseType =>
//   LICENSE_TYPES.includes(t as LicenseType);

// const isBooleanString = (b: string): b is BooleanString =>
//   BOOLEANS.includes(b as BooleanString);

// const isLogicalOperator = (op: string): op is LogicalOperatorType =>
//   LOGICAL_OPERATORS.includes(op as LogicalOperatorType);

// const isValidRootKey = (key: string): key is ValidRootKey =>
//   VALID_ROOT_KEYS.includes(key as ValidRootKey);

// const keyError = (key: string, message: string) => `"${key}" ${message}`;

// const shouldValidateToken = (
//   index: number,
//   lastIndex: number,
//   isSubmit: boolean,
//   hasTrailingSpace: boolean,
// ): boolean => {
//   const isLastToken = index === lastIndex;
//   if (!isLastToken || isSubmit || hasTrailingSpace) {
//     return true;
//   }

//   return false;
// };

// const validateBareToken = (token: string, index: number): ValidationResult => {
//   const upper = token.toUpperCase();

//   if (isLogicalOperator(upper)) {
//     if (index === 0 && (upper === "AND" || upper === "OR")) {
//       return `"${upper}" cannot start a query.`;
//     }

//     return undefined;
//   }

//   return `"${token}" is not a valid query key.`;
// };

// const validateAlertToken = (val: string): ValidationResult => {
//   if (ALERT_TYPES.includes(val)) {
//     return undefined;
//   }

//   return keyError("alert", `has invalid value "${val}".`);
// };

// const validateLicenseTypeToken = (val: string): ValidationResult => {
//   if (isLicenseType(val)) {
//     return undefined;
//   }

//   return keyError("license-type", `has invalid value "${val}".`);
// };

// const validateHasProManagementToken = (val: string): ValidationResult => {
//   if (isBooleanString(val)) {
//     return undefined;
//   }

//   return keyError(
//     "has-pro-management",
//     'must be "true", "false", "1", or "0".',
//   );
// };

// const validateNeedsToken = (val: string): ValidationResult => {
//   if (["reboot", "license"].includes(val)) {
//     return undefined;
//   }

//   return keyError("needs", `has invalid value "${val}".`);
// };

// const validateProfileToken = (parts: string[]): ValidationResult => {
//   const typeIndex = 1;
//   const idIndex = 2;
//   const statusIndex = 3;
//   const key = "profile";

//   const type = parts[typeIndex];
//   const id = parts[idIndex];
//   const status = parts[statusIndex];

//   if (!isProfileType(type)) {
//     return keyError(key, `has invalid profile type "${type}".`);
//   }
//   if (!id || !id.trim()) {
//     return keyError(key, "requires an ID.");
//   }
//   if (!isInteger(id)) {
//     return keyError(key, "ID must be a number.");
//   }

//   if (type === "security" || type === "wsl") {
//     if (!status) {
//       return keyError(`${key}:${type}`, "requires a status.");
//     }

//     if (type === "security" && !isUsgStatus(status)) {
//       return keyError(
//         `${key}:${type}`,
//         `has invalid security status "${status}".`,
//       );
//     }

//     if (type === "wsl" && !isWslStatus(status)) {
//       return keyError(`${key}:${type}`, `has invalid WSL status "${status}".`);
//     }
//   }

//   return undefined;
// };

// const validateNumericKeyToken = (
//   key: string,
//   val: string,
// ): ValidationResult => {
//   if (isInteger(val)) {
//     return undefined;
//   }

//   return keyError(key, "requires a number.");
// };

// const validateAnnotationToken = (val: string): ValidationResult => {
//   if (val.trim()) {
//     return undefined;
//   }

//   return keyError("annotation", "key cannot be empty.");
// };

// const validateKeyToken = (parts: string[]): ValidationResult => {
//   const keyIndex = 0;
//   const valIndex = 1;
//   const key = parts[keyIndex];
//   const val = parts[valIndex];

//   if (!isValidRootKey(key)) {
//     return keyError(key, "is not a valid query key.");
//   }

//   if (!val || !val.trim()) {
//     return keyError(key, "requires a value.");
//   }

//   switch (key) {
//     case "alert":
//       return validateAlertToken(val);

//     case "license-type":
//       return validateLicenseTypeToken(val);

//     case "has-pro-management":
//       return validateHasProManagementToken(val);

//     case "needs":
//       return validateNeedsToken(val);

//     case "profile":
//       return validateProfileToken(parts);

//     case "annotation":
//       return validateAnnotationToken(val);

//     case "id":
//     case "contract":
//     case "contract-expires-within-days":
//     case "license-expires-within-days":
//       return validateNumericKeyToken(key, val);

//     default:
//       return undefined;
//   }
// };

// const validateToken = (cleanToken: string, index: number): ValidationResult => {
//   if (!cleanToken.includes(":")) {
//     return validateBareToken(cleanToken, index);
//   }

//   const parts = cleanToken.split(":");
//   return validateKeyToken(parts);
// };

// export const validateSearchQuery = (
//   query: string | undefined,
//   isSubmit = false,
// ): string | undefined => {
//   if (!query || !query.trim()) {
//     return undefined;
//   }

//   const hasTrailingSpace = TRAILING_WHITESPACE_REGEX.test(query);
//   const tokens = query.match(QUERY_TOKEN_REGEX) ?? [];
//   const lastIndex = tokens.length - 1;

//   for (let i = 0; i < tokens.length; i++) {
//     if (!shouldValidateToken(i, lastIndex, isSubmit, hasTrailingSpace)) {
//       continue;
//     }

//     const token = tokens[i];
//     const cleanToken = token.replace(DOUBLE_QUOTE_REGEX, "");
//     const error = validateToken(cleanToken, i);

//     if (error) {
//       return error;
//     }
//   }

//   return undefined;
// };

// const registeredLanguages = new Set<string>();
// const registeredCompletionProviders = new Set<string>();
// const languageTerms: Record<string, string[]> = {};

// const escapeRegExp = (value: string) =>
//   value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// const getProfileSuggestions = (
//   segments: string[],
//   depth: number,
//   range: MonacoRange,
//   monaco: Monaco,
// ) => {
//   const createItem = (label: string, detail: string, isKeyword = false) => ({
//     label,
//     kind: isKeyword
//       ? monaco.languages.CompletionItemKind.Keyword
//       : monaco.languages.CompletionItemKind.EnumMember,
//     insertText: label,
//     range,
//     detail,
//   });

//   const createPlaceholder = (label: string, detail: string) => ({
//     label: `<${label}>`,
//     kind: monaco.languages.CompletionItemKind.Text,
//     insertText: `<${label}>`,
//     range,
//     detail,
//   });

//   if (depth === 1) {
//     return PROFILE_TYPES.map((t) => createItem(t, "Profile Type"));
//   }

//   const profileTypeIndex = 1;
//   const profileType = segments[profileTypeIndex];

//   if (depth === 2) {
//     return [createPlaceholder("profile_id", `ID for ${profileType}`)];
//   }

//   if (depth === 3) {
//     if (profileType === "security") {
//       return USG_STATUSES.map((s) => createItem(s, "Audit Result"));
//     }
//     if (profileType === "wsl") {
//       return WSL_STATUSES.map((s) => createItem(s, "Compliance Status"));
//     }
//   }

//   return [];
// };

// const getAnnotationSuggestions = (
//   depth: number,
//   range: MonacoRange,
//   monaco: Monaco,
// ) => {
//   const createPlaceholder = (label: string, detail: string) => ({
//     label: `<${label}>`,
//     kind: monaco.languages.CompletionItemKind.Text,
//     insertText: `<${label}>`,
//     range,
//     detail,
//   });

//   if (depth === 1) {
//     return [createPlaceholder("key", "Annotation Key")];
//   }
//   if (depth === 2) {
//     return [createPlaceholder("string", "Value substring match")];
//   }
//   return [];
// };

// const getSimpleEnumSuggestions = <T extends string>(
//   values: readonly T[],
//   detail: string,
//   range: MonacoRange,
//   monaco: Monaco,
// ) => {
//   return values.map((v) => ({
//     label: v,
//     kind: monaco.languages.CompletionItemKind.EnumMember,
//     insertText: v,
//     range,
//     detail,
//   }));
// };

// const getDeepSuggestions = (
//   segments: string[],
//   range: MonacoRange,
//   monaco: Monaco,
// ) => {
//   const [rootKey] = segments;
//   const depth = segments.length - 1;

//   switch (rootKey) {
//     case "profile":
//       return getProfileSuggestions(segments, depth, range, monaco);

//     case "alert":
//       if (depth === 1) {
//         return getSimpleEnumSuggestions(
//           ALERT_TYPES,
//           "Alert Type",
//           range,
//           monaco,
//         );
//       }
//       return [];

//     case "license-type":
//       if (depth === 1) {
//         return getSimpleEnumSuggestions(
//           LICENSE_TYPES,
//           "License Type",
//           range,
//           monaco,
//         );
//       }
//       return [];

//     case "needs":
//       if (depth === 1) {
//         return getSimpleEnumSuggestions(
//           ["reboot", "license"],
//           "Requirement",
//           range,
//           monaco,
//         );
//       }
//       return [];

//     case "has-pro-management":
//       if (depth === 1) {
//         return getSimpleEnumSuggestions(BOOLEANS, "Boolean", range, monaco);
//       }
//       return [];

//     case "annotation":
//       return getAnnotationSuggestions(depth, range, monaco);

//     default: {
//       if (depth === 1) {
//         return [
//           {
//             label: `<${rootKey}_value>`,
//             kind: monaco.languages.CompletionItemKind.Text,
//             insertText: `<${rootKey}_value>`,
//             range,
//             detail: `Value for ${rootKey}`,
//           },
//         ];
//       }
//       return [];
//     }
//   }
// };

// export const configureSearchLanguage = (
//   monaco: Monaco,
//   languageId: string,
//   terms: string[],
// ) => {
//   const cleanedTerms = terms.map((t) => t.trim()).filter(Boolean);
//   const uniqueTerms = Array.from(new Set(cleanedTerms));
//   languageTerms[languageId] = uniqueTerms;

//   const termPattern =
//     uniqueTerms.length > 0
//       ? uniqueTerms.map(escapeRegExp).join("|")
//       : "NEVER_MATCH";

//   if (!registeredLanguages.has(languageId)) {
//     monaco.languages.register({ id: languageId });
//     registeredLanguages.add(languageId);
//   }

//   monaco.languages.setMonarchTokensProvider(languageId, {
//     tokenizer: {
//       root: [
//         [WHITESPACE_TOKEN_REGEX, "white"],
//         [LOGICAL_OPERATOR_HIGHLIGHT_REGEX, "keyword"],
//         [createRootKeyRegex(termPattern), "type.identifier"],
//         [NUMBER_BEFORE_COLON_REGEX, "number"],
//         [KEY_BEFORE_COLON_REGEX, "type.identifier"],
//         [QUOTED_STRING_REGEX, "string"],
//         [NUMBER_REGEX, "number"],
//         [COLON_REGEX, "delimiter"],
//       ],
//     },
//   });

//   if (!registeredCompletionProviders.has(languageId)) {
//     monaco.languages.registerCompletionItemProvider(languageId, {
//       triggerCharacters: [":", " ", '"'],
//       provideCompletionItems(model, position) {
//         const word = model.getWordUntilPosition(position);
//         const range: MonacoRange = {
//           startLineNumber: position.lineNumber,
//           endLineNumber: position.lineNumber,
//           startColumn: word.startColumn,
//           endColumn: word.endColumn,
//         };

//         const lineContent = model.getLineContent(position.lineNumber);
//         const cursorIndex = position.column - 1;
//         const textBeforeCursor = lineContent.slice(0, cursorIndex);

//         const match = textBeforeCursor.match(LAST_TOKEN_REGEX);
//         const fullToken = match?.[1] ?? "";

//         const segments = fullToken.split(":");
//         const isValueContext = segments.length > 1;

//         if (isValueContext) {
//           const suggestions = getDeepSuggestions(segments, range, monaco);
//           return { suggestions };
//         }

//         const currentTerms = languageTerms[languageId] ?? [];

//         const termSuggestions = currentTerms.map((term) => ({
//           label: term,
//           kind: monaco.languages.CompletionItemKind.Keyword,
//           insertText: `${term}:`,
//           range,
//           detail: "Search term",
//         }));

//         const operatorSuggestions = LOGICAL_OPERATORS.map((op) => ({
//           label: op,
//           kind: monaco.languages.CompletionItemKind.Operator,
//           insertText: op,
//           range,
//           detail: "Logical operator",
//         }));

//         return {
//           suggestions: [...termSuggestions, ...operatorSuggestions],
//         };
//       },
//     });

//     registeredCompletionProviders.add(languageId);
//   }
// };

// export const validateSearchField = (
//   query: string | undefined,
//   mode: "typing" | "strict",
// ): string | undefined => {
//   if (!query || !query.trim()) {
//     return "Search query is required";
//   }

//   if (mode === "typing") {
//     return validateSearchQuery(query, false);
//   }

//   return validateSearchQuery(query, true);
// };

// export const VALIDATION_SCHEMA = Yup.object().shape({
//   title: Yup.string().required("This field is required."),
//   search: Yup.string()
//     .required("Search query is required")
//     .test("is-valid-query", (value, ctx) => {
//       const errorMessage = validateSearchQuery(value);
//       return errorMessage ? ctx.createError({ message: errorMessage }) : true;
//     }),
// });
