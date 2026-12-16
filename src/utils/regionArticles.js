export const articleMatchesCountry = (article, country) =>
  !!country && (article.country === country.name || article.country === country.label);

// Local-country articles first, everything else keeps its original (newest-first) order.
export const sortRegionFirst = (list, country) => {
  if (!country) return list;
  const local = list.filter((item) => articleMatchesCountry(item, country));
  if (!local.length) return list;
  const rest = list.filter((item) => !articleMatchesCountry(item, country));
  return [...local, ...rest];
};

export const splitByRegion = (list, country) => ({
  local: country ? list.filter((item) => articleMatchesCountry(item, country)) : [],
  global: list.filter((item) => item.country === "Global"),
});
