import { pageTitle } from "@/i18n/metadata";
import { prisma } from "@/lib/prisma";
import { MessagesView } from "./MessagesView";

export async function generateMetadata() {
  return { title: await pageTitle("messages") };
}

export default async function MessagesPage() {
  const messages = await prisma.stockMessage.findMany({
    orderBy: [{ title: "asc" }, { id: "asc" }],
    select: { id: true, title: true, body: true },
  });
  return <MessagesView messages={messages} />;
}
