export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function buildAssetCopyText(asset) {
  return [
    `內容連結：${asset.link || ""}`,
    `廣告代碼：${asset.ad_code || ""}`,
    `素材名稱：${asset.asset_name || ""}`,
    `短連結：${asset.short_link || ""}`,
    `UTM：${asset.utm || ""}`,
  ].join("\n");
}
