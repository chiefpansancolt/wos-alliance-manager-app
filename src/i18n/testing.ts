import { createTranslator } from "next-intl";
import english from "./messages/en.json";
import type { Validation } from "./validation";

export const englishValidation: Validation = createTranslator({
  locale: "en",
  messages: english,
  namespace: "validation",
});
