/* ------------------------------------------------------------------
   src/components/resources/useResourceGroups.js   (NEW FILE)
   Loads the live (admin-published) resources ONCE and returns them
   split into { phd, journals }.

   When USE_DUMMY_RESOURCES is true (src/data/resourceDummy.js) the
   hard-coded sample items are ALWAYS added after the live ones, for
   BOTH pages (before, journals lost its samples as soon as one real
   record existed).  Set USE_DUMMY_RESOURCES = false to go fully live.
------------------------------------------------------------------- */
import { useEffect, useState } from "react";
import { getResources, getResourceCollection } from "../../api/resourcesApi";
import { dummyResources, USE_DUMMY_RESOURCES } from "../../data/resourceDummy";

const merge = (live, collection) => {
  const dummy = USE_DUMMY_RESOURCES
    ? dummyResources.filter(
        (row) =>
          getResourceCollection(row) === collection &&
          !live.some((item) => String(item.slug) === String(row.slug)),
      )
    : [];
  return [...live, ...dummy];
};

export default function useResourceGroups() {
  const [groups, setGroups] = useState(() => ({
    phd: merge([], "phd"),
    journals: merge([], "journals"),
  }));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getResources()
      .catch(() => [])
      .then((rows) => {
        if (!active) return;
        setGroups({
          phd: merge(rows.filter((r) => getResourceCollection(r) === "phd"), "phd"),
          journals: merge(rows.filter((r) => getResourceCollection(r) === "journals"), "journals"),
        });
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return { groups, loading };
}
