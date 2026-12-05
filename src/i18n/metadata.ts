import { getTranslations } from "next-intl/server";
import { titleWithProductName } from "@/lib/brand";

type PageTitleKey =
  | "signIn"
  | "twoFactor"
  | "invite"
  | "reset"
  | "chiefs"
  | "editChief"
  | "addChief"
  | "importChiefs"
  | "responsibilities"
  | "messages"
  | "settings"
  | "email"
  | "account"
  | "leadership"
  | "events"
  | "assign";

export async function pageTitle(key: PageTitleKey): Promise<string> {
  return titleWithProductName((await getTranslations("meta"))(key));
}
