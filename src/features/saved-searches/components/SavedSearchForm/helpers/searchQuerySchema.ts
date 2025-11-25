import * as Yup from "yup";
import { validateSearchQuery } from "./searchQueryValidation";

export const VALIDATION_SCHEMA = Yup.object().shape({
  title: Yup.string().required("This field is required."),
  search: Yup.string()
    .required("Search query is required")
    .test("is-valid-query", (value, ctx) => {
      const errorMessage = validateSearchQuery(value);
      return errorMessage ? ctx.createError({ message: errorMessage }) : true;
    }),
});
