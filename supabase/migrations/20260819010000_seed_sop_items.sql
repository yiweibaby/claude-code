-- 合作SOP設定 預設種子資料

insert into sop_items (title, stages, content, template, sort_order)
values
  (
    '建立Notion卡片',
    array['名單開發'],
    '建立 Notion 卡片，以利團隊確認進度',
    null,
    0
  ),
  (
    '邀請加入官方LINE',
    array['已邀約'],
    null,
    '您好~很開心有機會與您合作！為方便雙方討論後續合作事宜，想請您先加入官方 LINE：@217qnepy，謝謝您～',
    1
  ),
  (
    '加入LINE後：提醒統一名稱',
    array['已加入官方LINE'],
    '請將 LINE 名稱與【創作者效益追蹤表】、NOTION 卡片 上的名稱統一。',
    null,
    2
  ),
  (
    'Slack：通知配送',
    array['已簽回備忘錄'],
    null,
    '@luna 請協助KEY單：創作者姓名',
    3
  ),
  (
    '將創作者資訊key在效益追蹤表',
    array['已完成'],
    '將創作者資訊 key 在【創作者效益追蹤表】',
    null,
    4
  );
