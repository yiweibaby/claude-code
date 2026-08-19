export function sumInsights(assets) {
  const totals = { views: 0, likes: 0, comments: 0, shares: 0, saves: 0, reach: 0 };
  let count = 0;
  (assets || []).forEach((asset) => {
    (asset.asset_insights || []).forEach((insight) => {
      totals.views += insight.views || 0;
      totals.likes += insight.likes || 0;
      totals.comments += insight.comments || 0;
      totals.shares += insight.shares || 0;
      totals.saves += insight.saves || 0;
      totals.reach += insight.reach || 0;
      count += 1;
    });
  });
  return { totals, count };
}

export function formatNumber(n) {
  if (n === null || n === undefined) return "—";
  return Number(n).toLocaleString("zh-TW");
}
