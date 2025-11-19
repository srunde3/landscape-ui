import { getFormikError } from "@/utils/formikErrors";
import { Form, Input } from "@canonical/react-components";
import type { FormikProps } from "formik";
import type { FC } from "react";
import { useMemo } from "react";
import SearchQueryEditor from "@/components/filter/SearchQueryEditor";
import { useInstanceSearchHelpTerms } from "@/features/instances";
import type { FormProps } from "./types";

const INSTANCE_SEARCH_LANGUAGE_ID = "instance-search-query";

interface SavedSearchFormProps {
  readonly formik: FormikProps<FormProps>;
}

const SavedSearchForm: FC<SavedSearchFormProps> = ({ formik }) => {
  const instanceSearchHelpTerms = useInstanceSearchHelpTerms();

  const searchTerms = useMemo(
    () =>
      Array.from(
        new Set(
          instanceSearchHelpTerms.flatMap(({ term }) =>
            term
              .split(/\s+OR\s+/i)
              .map((part) => part.split(":")[0])
              .filter(Boolean),
          ),
        ),
      ),
    [instanceSearchHelpTerms],
  );

  return (
    <Form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        formik.handleSubmit();
      }}
    >
      <Input
        type="text"
        label="Title"
        required
        {...formik.getFieldProps("title")}
        error={getFormikError(formik, "title")}
      />

      <SearchQueryEditor
        label="Search query"
        required
        value={formik.values.search}
        onChange={(value) => formik.setFieldValue("search", value ?? "")}
        error={getFormikError(formik, "search")}
        languageId={INSTANCE_SEARCH_LANGUAGE_ID}
        terms={searchTerms}
        options={{
          wordWrap: "on",
          automaticLayout: true,
          lineNumbers: "off",
          lineDecorationsWidth: 0,
          lineNumbersMinChars: 0,
        }}
      />
    </Form>
  );
};

export default SavedSearchForm;
