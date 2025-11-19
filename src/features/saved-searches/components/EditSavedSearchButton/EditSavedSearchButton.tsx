import LoadingState from "@/components/layout/LoadingState";
import useDebug from "@/hooks/useDebug";
import useNotify from "@/hooks/useNotify";
import useSidePanel from "@/hooks/useSidePanel";
import { Button, Icon } from "@canonical/react-components";
import { useFormik } from "formik";
import { Suspense, type FC } from "react";
import { useEditSavedSearch } from "../../api";
import type { SavedSearch } from "../../types";
import type { FormProps } from "../SavedSearchForm";
import SavedSearchForm from "../SavedSearchForm";
import { VALIDATION_SCHEMA } from "../SavedSearchForm/helpers";

interface EditSavedSearchButtonProps {
  readonly savedSearch: SavedSearch;
  readonly onSavedSearchEdit?: () => void;
}

const EditSavedSearchButton: FC<EditSavedSearchButtonProps> = ({
  savedSearch,
  onSavedSearchEdit,
}) => {
  const { editSavedSearch } = useEditSavedSearch();
  const { notify } = useNotify();
  const debug = useDebug();
  const { setSidePanelContent } = useSidePanel();

  const formik = useFormik<FormProps>({
    initialValues: {
      title: savedSearch.title,
      search: savedSearch.search,
    },
    validationSchema: VALIDATION_SCHEMA,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        await editSavedSearch({
          name: savedSearch.name,
          title: values.title,
          search: values.search,
        });

        if (onSavedSearchEdit) {
          onSavedSearchEdit();
        }

        notify.success({
          title: "Saved search updated",
          message: `The saved search "${values.title}" has been updated successfully.`,
        });
      } catch (error) {
        debug(error);
      }
    },
  });

  const handleEditClick = () => {
    setSidePanelContent(
      "Edit saved search",
      <Suspense fallback={<LoadingState />}>
        <SavedSearchForm formik={formik} />
      </Suspense>,
    );
  };

  return (
    <Button
      type="button"
      appearance="base"
      onClick={handleEditClick}
      className="has-icon u-no-margin--bottom u-no-padding--bottom u-no-padding--top u-no-margin--right"
    >
      <Icon name="edit" />
    </Button>
    // <ConfirmationButton
    //   className="has-icon u-no-margin--bottom u-no-padding--bottom u-no-padding--top u-no-margin--right"
    //   type="button"
    //   appearance="base"
    //   confirmationModalProps={{
    //     title: "Edit saved search",
    //     confirmButtonLabel: "Save changes",
    //     confirmButtonAppearance: "positive",
    //     confirmButtonProps: {
    //       type: "submit",
    //     },
    //     confirmButtonDisabled: isEditingSavedSearch,
    //     confirmButtonLoading: isEditingSavedSearch,
    //     onConfirm: () => {
    //       formik.handleSubmit();
    //     },
    //     children: <SavedSearchForm formik={formik} />,
    //   }}
    // >
    //   <Icon name="edit" />
    // </ConfirmationButton>
  );
};

export default EditSavedSearchButton;
