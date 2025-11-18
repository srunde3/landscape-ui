import LoadingState from "@/components/layout/LoadingState";
import { SidePanelTablePagination } from "@/components/layout/TablePagination";
import { DEFAULT_PAGE_SIZE } from "@/libs/pageParamsManager";
import type { FC } from "react";
import { useMemo, useState } from "react";
import { useGetSavedSearches } from "../../api";
import SavedSearchesSidePanelList from "../SavedSearchesSidePanelList";
import { Button } from "@canonical/react-components";
import { useBoolean } from "usehooks-ts";
import { createPortal } from "react-dom";
import SavedSearchSubmissionModal from "../SavedSearchSubmissionModal";

const ManageSavedSearchesSidePanel: FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const {
    value: isModalOpen,
    setTrue: openModal,
    setFalse: closeModal,
  } = useBoolean();
  const { savedSearches, isLoadingSavedSearches } = useGetSavedSearches();

  const paginatedSavedSearches = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return savedSearches.slice(startIndex, endIndex);
  }, [savedSearches, currentPage, pageSize]);

  if (isLoadingSavedSearches) {
    return <LoadingState />;
  }

  return (
    <>
      <div>
        <Button onClick={openModal}>Add new search</Button>
        <SavedSearchesSidePanelList savedSearches={paginatedSavedSearches} />
        <SidePanelTablePagination
          currentPage={currentPage}
          totalItems={savedSearches.length}
          pageSize={pageSize}
          paginate={(page: number) => {
            setCurrentPage(page);
          }}
          setPageSize={(newPageSize: number) => {
            setPageSize(newPageSize);
          }}
        />
      </div>
      {isModalOpen &&
        createPortal(
          <SavedSearchSubmissionModal
            action="add"
            handleClose={closeModal}
            savedSearch={{
              name: "",
              search: "",
              title: "",
            }}
          />,
          document.body,
        )}
    </>
  );
};

export default ManageSavedSearchesSidePanel;
