// SavedSearchSubmissionModal.tsx
import useDebug from "@/hooks/useDebug";
import useNotify from "@/hooks/useNotify";
import { getFormikError } from "@/utils/formikErrors";
import { ConfirmationModal, Form, Input } from "@canonical/react-components";
import { useFormik } from "formik";
import type { FC } from "react";
import { createPortal } from "react-dom";
import { useMemo } from "react";

import { useCreateSavedSearch, useEditSavedSearch } from "../../api";
import type { SavedSearch } from "../../types";
import { CTA_LABELS, MODAL_TITLES, NOTIFICATION_ACTIONS } from "./constants";
import { VALIDATION_SCHEMA } from "./helpers";
import type { FormProps } from "./types";
import { useInstanceSearchHelpTerms } from "@/features/instances";
import SearchQueryEditor from "@/components/filter/SearchQueryEditor";

const INSTANCE_SEARCH_LANGUAGE_ID = "instance-search-query";

interface SavedSearchSubmissionModalProps {
  readonly action: "add" | "edit";
  readonly savedSearch: SavedSearch;
  readonly handleClose: () => void;
  readonly afterSubmit?: () => void;
}

const SavedSearchSubmissionModal: FC<SavedSearchSubmissionModalProps> = ({
  action,
  savedSearch,
  handleClose,
  afterSubmit,
}) => {
  const { notify } = useNotify();
  const debug = useDebug();
  const { createSavedSearch, isCreatingSavedSearch } = useCreateSavedSearch();
  const { editSavedSearch, isEditingSavedSearch } = useEditSavedSearch();
  const instanceSearchHelpTerms = useInstanceSearchHelpTerms();

  const isSubmitting = isCreatingSavedSearch || isEditingSavedSearch;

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

  const handleSubmit = async (values: FormProps) => {
    try {
      if (action === "add") {
        await createSavedSearch({
          title: values.title,
          search: values.search,
        });

        if (afterSubmit) {
          afterSubmit();
        }
      } else if (action === "edit" && savedSearch) {
        await editSavedSearch({
          name: savedSearch.name,
          title: values.title,
          search: values.search,
        });
      }

      handleClose();

      notify.success({
        title: `Saved search ${NOTIFICATION_ACTIONS[action]}`,
        message: `The saved search "${values.title}" has been ${NOTIFICATION_ACTIONS[action]} successfully.`,
      });
    } catch (error) {
      debug(error);
    }
  };

  const formik = useFormik<FormProps>({
    initialValues: savedSearch,
    validationSchema: VALIDATION_SCHEMA,
    enableReinitialize: true,
    onSubmit: handleSubmit,
  });

  return createPortal(
    <ConfirmationModal
      title={MODAL_TITLES[action]}
      confirmButtonLabel={CTA_LABELS[action]}
      confirmButtonAppearance="positive"
      confirmButtonProps={{ type: "submit" }}
      onConfirm={() => {
        formik.handleSubmit();
      }}
      close={handleClose}
      confirmButtonDisabled={isSubmitting}
      confirmButtonLoading={isSubmitting}
    >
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
          }}
        />
      </Form>
    </ConfirmationModal>,
    document.body,
  );
};

export default SavedSearchSubmissionModal;
