import LoadingState from "@/components/layout/LoadingState";
import useDebug from "@/hooks/useDebug";
import useNotify from "@/hooks/useNotify";
import useSidePanel from "@/hooks/useSidePanel";
import { Button, Icon, Tooltip } from "@canonical/react-components";
import { lazy, Suspense, type FC } from "react";
import { useEditSavedSearch } from "../../api";
import type { SavedSearch } from "../../types";
import type { FormProps } from "../SavedSearchForm";
import classes from "./EditSavedSearchButton.module.scss";
import classNames from "classnames";

const SavedSearchForm = lazy(async () => import("../SavedSearchForm"));

interface EditSavedSearchButtonProps {
  readonly savedSearch: SavedSearch;
  readonly onBackButtonPress?: () => void;
}

const EditSavedSearchButton: FC<EditSavedSearchButtonProps> = ({
  savedSearch,
  onBackButtonPress,
}) => {
  const { editSavedSearch } = useEditSavedSearch();
  const { notify } = useNotify();
  const debug = useDebug();
  const { setSidePanelContent, closeSidePanel } = useSidePanel();

  const handleSubmit = async (values: FormProps) => {
    try {
      await editSavedSearch({
        name: savedSearch.name,
        title: values.title,
        search: values.search,
      });

      closeSidePanel();

      notify.success({
        title: "Saved search updated",
        message: `The saved search "${values.title}" has been updated successfully.`,
      });
    } catch (error) {
      debug(error);
    }
  };

  const handleEditClick = () => {
    setSidePanelContent(
      `Edit "${savedSearch.title}" saved search`,
      <Suspense fallback={<LoadingState />}>
        <SavedSearchForm
          initialValues={{
            title: savedSearch.title,
            search: savedSearch.search,
          }}
          onSubmit={handleSubmit}
          submitButtonText="Save changes"
          onBackButtonPress={onBackButtonPress}
        />
      </Suspense>,
    );
  };

  return (
    <Tooltip message="Edit" className={classes.tooltipPositionElement}>
      <Button
        type="button"
        appearance="base"
        onClick={handleEditClick}
        className={classNames(
          "has-icon u-no-margin--bottom u-no-padding--bottom u-no-padding--top u-no-margin--right",
          classes.button,
        )}
      >
        <Icon name="edit" />
      </Button>
    </Tooltip>
  );
};

export default EditSavedSearchButton;
