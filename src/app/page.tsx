import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";

export default function HomePage() {
  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Alliance Tracker
      </Typography>
      <Typography color="text.secondary">
        Setup in progress. See docs/ for the product plan.
      </Typography>
    </Container>
  );
}
