import LoadingState from "@/components/layout/LoadingState";
import useDebug from "@/hooks/useDebug";
import useNotify from "@/hooks/useNotify";
import useSidePanel from "@/hooks/useSidePanel";
import { Button } from "@canonical/react-components";
import { useFormik } from "formik";
import { Suspense, type FC } from "react";
import { useCreateSavedSearch } from "../../api";
import type { FormProps } from "../SavedSearchForm";
import SavedSearchForm from "../SavedSearchForm";
import { VALIDATION_SCHEMA } from "../SavedSearchForm/helpers";

interface CreateSavedSearchButtonProps {
  readonly afterCreate?: () => void;
  readonly appearance?: "base" | "positive" | "negative" | "link" | "secondary";
  readonly className?: string;
  readonly buttonLabel?: string;
  readonly search?: string;
}

const CreateSavedSearchButton: FC<CreateSavedSearchButtonProps> = ({
  afterCreate,
  appearance = "secondary",
  buttonLabel = "Add saved search",
  search = "",
  className,
}) => {
  const { createSavedSearch } = useCreateSavedSearch();
  const { notify } = useNotify();
  const debug = useDebug();
  const { setSidePanelContent } = useSidePanel();

  const formik = useFormik<FormProps>({
    initialValues: {
      title: "",
      search,
    },
    validationSchema: VALIDATION_SCHEMA,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        await createSavedSearch({
          title: values.title,
          search: values.search,
        });

        if (afterCreate) {
          afterCreate();
        }

        notify.success({
          title: "Saved search created",
          message: `The saved search "${values.title}" has been created successfully.`,
        });
      } catch (error) {
        debug(error);
      }
    },
  });

  const handleCreateClick = () => {
    setSidePanelContent(
      "Create saved search",
      <Suspense fallback={<LoadingState />}>
        <SavedSearchForm formik={formik} />
      </Suspense>,
    );
  };
  return (
    <Button
      type="button"
      appearance={appearance}
      onClick={handleCreateClick}
      className={className}
    >
      {buttonLabel}
    </Button>
  );
};

export default CreateSavedSearchButton;
