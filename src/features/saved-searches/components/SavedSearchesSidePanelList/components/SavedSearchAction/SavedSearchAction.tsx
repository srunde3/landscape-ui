import ListActions from "@/components/layout/ListActions";
import { ConfirmationModal, ICONS } from "@canonical/react-components";
import { type FC } from "react";
import { useBoolean } from "usehooks-ts";
import type { SavedSearch } from "../../../../types";
import SavedSearchSubmissionModal from "../../../SavedSearchSubmissionModal";

interface SavedSearchActionProps {
  readonly savedSearch: SavedSearch;
}

const SavedSearchAction: FC<SavedSearchActionProps> = ({ savedSearch }) => {
  const {
    value: isEditModalOpen,
    setTrue: openEditModal,
    setFalse: closeEditModal,
  } = useBoolean();

  const {
    value: isRemoveModalOpen,
    setTrue: openRemoveModal,
    setFalse: closeRemoveModal,
  } = useBoolean();
  // TODO REMOVE
  return (
    <>
      <ListActions
        toggleAriaLabel={`${savedSearch.title} saved search actions`}
        actions={[
          {
            icon: "edit",
            label: "Edit",
            "aria-label": `Edit ${savedSearch.title} saved search`,
            onClick: openEditModal,
          },
        ]}
        destructiveActions={[
          {
            icon: ICONS.delete,
            label: "Delete",
            "aria-label": `Remove ${savedSearch.title} saved search`,
            onClick: openRemoveModal,
          },
        ]}
      />
      {isEditModalOpen && (
        <SavedSearchSubmissionModal
          action="edit"
          savedSearch={savedSearch}
          handleClose={closeEditModal}
        />
      )}
      {isRemoveModalOpen && (
        <ConfirmationModal
          title="Delete saved search"
          confirmButtonLabel="Delete"
          close={closeRemoveModal}
          onConfirm={closeRemoveModal}
        >
          <p>Are you sure you want to delete this saved search?</p>
        </ConfirmationModal>
      )}
    </>
  );
};

export default SavedSearchAction;
