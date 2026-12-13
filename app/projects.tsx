import { Redirect } from "expo-router";

// Keeps old /projects links working now that the page lives under /ios.
export default function ProjectsRedirect() {
  return <Redirect href="/ios/projects" />;
}
