import { Button } from "@/components/ui";
export default function NotFound() {
  return (
    <div className="not-found">
      <p className="not-found-code">404 / PAGE NOT FOUND</p>
      <h1>
        A path still
        <br />
        unexplored.
      </h1>
      <p>
        This page doesn’t exist. Head back to the portfolio or explore the
        projects.
      </p>
      <div className="hero-buttons">
        <Button href="/">Back to home</Button>
        <Button href="/projects" secondary>
          View projects
        </Button>
      </div>
    </div>
  );
}
