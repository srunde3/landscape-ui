import { LIST_ACTIONS_COLUMN_PROPS } from "@/components/layout/ListActions";
import ListTitle, {
  LIST_TITLE_COLUMN_PROPS,
} from "@/components/layout/ListTitle";
import TruncatedCell from "@/components/layout/TruncatedCell";
import { useExpandableRow } from "@/hooks/useExpandableRow";
import { ModularTable } from "@canonical/react-components";
import type { FC } from "react";
import { useMemo } from "react";
import type { CellProps, Column } from "react-table";
import type { SavedSearch } from "../../types";
import EditSavedSearchButton from "../EditSavedSearchButton";
import RemoveSavedSearchButton from "../RemoveSavedSearchButton";
import { getCellProps, getRowProps } from "./helpers";
import classes from "./SavedSearchesSidePanelList.module.scss";

interface SavedSearchesSidePanelListProps {
  readonly savedSearches: SavedSearch[];
}

const SavedSearchesSidePanelList: FC<SavedSearchesSidePanelListProps> = ({
  savedSearches,
}) => {
  const { expandedRowIndex, getTableRowsRef, handleExpand } =
    useExpandableRow();

  const columns = useMemo<Column<SavedSearch>[]>(
    () => [
      {
        ...LIST_TITLE_COLUMN_PROPS,
        Cell: ({ row: { original } }: CellProps<SavedSearch>) => (
          <ListTitle>
            <span>{original.title}</span>
            <span className="u-text--muted">{original.name}</span>
          </ListTitle>
        ),
      },
      {
        accessor: "search",
        Header: "Search Query",
        Cell: ({ row: { original, index } }: CellProps<SavedSearch>) => (
          <TruncatedCell
            content={original.search}
            isExpanded={index === expandedRowIndex}
            onExpand={() => {
              handleExpand(index);
            }}
          />
        ),
      },
      {
        ...LIST_ACTIONS_COLUMN_PROPS,
        Cell: ({ row }: CellProps<SavedSearch>) => (
          <div className={classes.actions}>
            <EditSavedSearchButton savedSearch={row.original} />
            <RemoveSavedSearchButton savedSearch={row.original} />
          </div>
        ),
      },
    ],
    [expandedRowIndex, handleExpand],
  );

  return (
    <div ref={getTableRowsRef}>
      <ModularTable
        columns={columns}
        data={savedSearches}
        emptyMsg="No saved searches found."
        getCellProps={getCellProps(expandedRowIndex)}
        getRowProps={getRowProps(expandedRowIndex)}
      />
    </div>
  );
};

export default SavedSearchesSidePanelList;
