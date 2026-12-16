import ResourceLibrary from "../components/resources/ResourceLibrary";

// Route: /phd-resources/  -> only PhD resources
export default function PhdResourcesPage() {
  return <ResourceLibrary collection="phd" />;
}