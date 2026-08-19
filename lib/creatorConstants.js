export const STAGES = [
  "名單開發",
  "已邀約",
  "收到邀約",
  "已加入官方LINE",
  "已簽回備忘錄",
  "已完成",
  "暫緩中",
  "已婉拒",
];

export const STAGE_STYLES = {
  名單開發: "bg-gray-100 text-gray-700",
  已邀約: "bg-blue-50 text-blue-700",
  收到邀約: "bg-indigo-50 text-indigo-700",
  已加入官方LINE: "bg-teal-50 text-teal-700",
  已簽回備忘錄: "bg-purple-50 text-purple-700",
  已完成: "bg-green-50 text-green-700",
  暫緩中: "bg-yellow-50 text-yellow-700",
  已婉拒: "bg-rose-50 text-rose-700",
};

export const LICENSE_STATUS_OPTIONS = ["可授權", "不可授權"];

export const ASSET_TYPE_PRESETS = ["貼文", "Reels", "限時動態"];
export const ASSET_TYPE_OTHER = "其他";

export const ASSET_STATUS_OPTIONS = ["待投放", "投放中", "投放結束", "非投放素材"];

export const PLATFORM_SUGGESTIONS = [
  "Instagram",
  "YouTube",
  "TikTok",
  "Facebook",
  "Threads",
  "Podcast",
  "Blog",
];

export const CONTENT_GENERATOR_DEFAULTS = [
  { key: "ig_post", label: "IG 貼文", checked: true, qty: 1, unit: "篇", suffix: "" },
  { key: "ig_reels", label: "IG reels", checked: true, qty: 1, unit: "部", suffix: "" },
  { key: "ig_story", label: "IG 限動", checked: true, qty: 3, unit: "則", suffix: "" },
  {
    key: "column",
    label: "專欄文章",
    checked: true,
    qty: 1,
    unit: "篇",
    suffix: "（視情況刪減）",
    isColumn: true,
  },
];

export const COLUMN_EXTRA_LINES = [
  "｜訪談形式：由我們擬定相關問題，請您簡單回覆，再由晚安奈特撰文發佈",
  "｜圖片需求：除了這次的合作照，屆時希望能請您提供 3~4 張相關的生活照，讓文章內容更加豐富～",
  "｜專欄範例：https://blog.isnight.tw/goodnight-natalie/",
];
