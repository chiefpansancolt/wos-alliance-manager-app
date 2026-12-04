import Alert from "@mui/material/Alert";
import { PageHeader } from "./PageHeader";

export function NotBuiltYet({ title, description }: { title: string; description: string }) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <Alert severity="info">This page is not built yet.</Alert>
    </>
  );
}
