import ResourceLibrary from "../components/resources/ResourceLibrary";

// Route: /resources/  -> only journal resources
export default function JournalResourcesPage() {
  return <ResourceLibrary collection="journals" />;
}
