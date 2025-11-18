import type { FC } from "react";
import { Button } from "@canonical/react-components";
import classes from "./SearchPrompt.module.scss";
import { useBoolean } from "usehooks-ts";
import SavedSearchSubmissionModal from "../SavedSearchSubmissionModal";

interface SearchPromptProps {
  readonly onSearchSave: () => void;
  readonly search: string;
}

const SearchPrompt: FC<SearchPromptProps> = ({ onSearchSave, search }) => {
  const {
    value: showForm,
    setTrue: openForm,
    setFalse: closeForm,
  } = useBoolean();

  return (
    <>
      {/* {search && showForm && (
        <SavedSearchCreateForm
          onClose={closeForm}
          onSearchSave={onSearchSave}
          search={search}
        />
      )} */}

      {search && !showForm && (
        <div className={classes.container}>
          <span className={classes.prompt}>
            <span>Search for </span>
            <span className="p-search-and-filter__search-query">{search}</span>
            <span>...</span>
          </span>

          <Button
            type="button"
            appearance="link"
            onClick={openForm}
            className={classes.saveButton}
          >
            Save search
          </Button>
        </div>
      )}

      {search && showForm && (
        <SavedSearchSubmissionModal
          action="add"
          handleClose={closeForm}
          savedSearch={{
            search,
            title: "",
            name: "",
          }}
          afterSubmit={onSearchSave}
        />
      )}
    </>
  );
};

export default SearchPrompt;
