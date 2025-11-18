import useDebug from "@/hooks/useDebug";
import useNotify from "@/hooks/useNotify";
import { getFormikError } from "@/utils/formikErrors";
import {
  ConfirmationModal,
  Form,
  Input,
  Textarea,
} from "@canonical/react-components";
import { useFormik } from "formik";
import type { FC } from "react";
import { useCreateSavedSearch, useEditSavedSearch } from "../../api";
import type { SavedSearch } from "../../types";
import { CTA_LABELS, MODAL_TITLES, NOTIFICATION_ACTIONS } from "./constants";
import { VALIDATION_SCHEMA } from "./helpers";
import type { FormProps } from "./types";
import { createPortal } from "react-dom";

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

  const isSubmitting = isCreatingSavedSearch || isEditingSavedSearch;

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
    // todo change
    <ConfirmationModal
      title={MODAL_TITLES[action]}
      confirmButtonLabel={CTA_LABELS[action]}
      confirmButtonAppearance="positive"
      confirmButtonProps={{
        type: "submit",
      }}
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

        <Textarea
          label="Search query"
          required
          {...formik.getFieldProps("search")}
          error={getFormikError(formik, "search")}
        />
      </Form>
    </ConfirmationModal>,
    document.body,
  );
};

export default SavedSearchSubmissionModal;
