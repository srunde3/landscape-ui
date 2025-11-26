import { getFormikError } from "@/utils/formikErrors";
import { Form, Input } from "@canonical/react-components";
import { useFormik } from "formik";
import type { FC } from "react";
import { useMemo } from "react";
import SearchQueryEditor from "@/components/filter/SearchQueryEditor";
import { useInstanceSearchHelpTerms } from "@/features/instances";
import type { FormProps } from "./types";
import SidePanelFormButtons from "@/components/form/SidePanelFormButtons";
import { VALIDATION_SCHEMA } from "./helpers/searchQuerySchema";
import { validateSearchField } from "./helpers/searchQueryValidation";
import { configureSearchLanguage } from "./helpers/searchQueryLanguage";

const INSTANCE_SEARCH_LANGUAGE_ID = "instance-search-query";

interface SavedSearchFormProps {
  readonly initialValues: FormProps;
  readonly onSubmit: (values: FormProps) => Promise<void>;
  readonly submitButtonText?: string;
  readonly onBackButtonPress?: () => void;
}

const SavedSearchForm: FC<SavedSearchFormProps> = ({
  initialValues,
  onSubmit,
  submitButtonText = "Save changes",
  onBackButtonPress,
}) => {
  const instanceSearchHelpTerms = useInstanceSearchHelpTerms();
  const isEditing = submitButtonText === "Save changes";

  const formik = useFormik<FormProps>({
    initialValues,
    validationSchema: VALIDATION_SCHEMA,
    enableReinitialize: true,
    onSubmit: async (values) => {
      const strictError = validateSearchField(values.search, "strict");

      if (strictError) {
        formik.setFieldError("search", strictError);
        formik.setFieldTouched("search", true);
        return;
      }
      await onSubmit(values);
    },
  });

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

  const handleSearchBlur = () => {
    formik.setFieldTouched("search", true, false);

    const strictError = validateSearchField(formik.values.search, "strict");
    formik.setFieldError("search", strictError);
  };

  return (
    <Form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        formik.handleSubmit();
      }}
    >
      {!isEditing && (
        <Input
          type="text"
          label="Title"
          required
          {...formik.getFieldProps("title")}
          error={getFormikError(formik, "title")}
        />
      )}

      <SearchQueryEditor
        label="Search query"
        required
        value={formik.values.search}
        onBlur={handleSearchBlur}
        configureSearchLanguage={configureSearchLanguage}
        onChange={(value) => {
          const newValue = value ?? "";

          formik.setFieldValue("search", newValue);
          formik.setFieldTouched("search", true, false);
        }}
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
      <SidePanelFormButtons
        submitButtonText={submitButtonText}
        submitButtonLoading={formik.isSubmitting}
        submitButtonDisabled={formik.isSubmitting}
        hasBackButton={Boolean(onBackButtonPress)}
        onBackButtonPress={onBackButtonPress}
      />
    </Form>
  );
};

export default SavedSearchForm;
