# kitajistyle.com

きたじー（KITAJI）のポートフォリオサイト。作品・ブログ・プロフィール・好きなことを日英2言語で載せています。本番は https://kitajistyle.com 。

## 構成

- Next.js 16（App Router）+ TypeScript + Tailwind CSS v4
- 多言語: `app/[lang]/`（`en` / `ja`）。`proxy.ts` が Accept-Language を見て `/en` か `/ja` に振り分ける
- コンテンツは CMS を使わず JSON / Markdown で管理

```
proxy.ts                ロケール判定と /admin のセッション認証（Google OAuth）
app/
  [lang]/               公開ページ（Home / Works / Blog / About / Contact / Like / Privacy）
  admin/                アプリ運用ダッシュボード（ログイン必須）
  api/                  Google OAuth のログイン・コールバック、Vercel Cron の通知
  components/ui/        共通 UI コンポーネント
  sitemap.ts, robots.ts
dictionaries/           UI 文字列（en.json / ja.json）
data/
  works.json            作品（slug・tags などは共通、en / ja キーに翻訳）
  profile.json          プロフィール（en / ja）
  posts/<lang>/*.md     ブログ記事（front matter 付き Markdown）
  glimword/             Glimword の LP・プライバシーポリシー・利用規約
lib/data.ts             データの読み込みと型
public/                 画像などの静的ファイル
```

ブログ記事は `data/posts/en` と `data/posts/ja` に同じファイル名で置くと一覧・記事ページ・sitemap に出ます。

## 開発

Node.js 24.x を使います。

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint    # ESLint
npx tsc --noEmit
npm run build
```

## デプロイ

Vercel にデプロイしています。`main` に push すると本番に反映されます。`vercel.json` で `/api/cron/notify` の Cron を設定しています。

## 環境変数

値は Vercel のプロジェクト設定（Environment Variables）に置き、リポジトリには書きません。ローカルで必要なら `vercel env pull` で取得します。

| 用途 | キー |
| --- | --- |
| サイト URL | `NEXT_PUBLIC_SITE_URL` |
| /admin ログイン | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ADMIN_EMAIL`, `AUTH_SECRET`, `AUTH_COOKIE_DOMAIN` |
| App Store Connect | `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_PRIVATE_KEY`, `ASC_VENDOR_NUMBER`, `ASC_APP_IDS` |
| AdMob | `ADMOB_CLIENT_ID`, `ADMOB_CLIENT_SECRET`, `ADMOB_REFRESH_TOKEN`, `ADMOB_PUBLISHER_ID`, `ADMOB_APP_IDS` |
| Google Play | `GOOGLE_SERVICE_ACCOUNT_JSON`, `PLAY_REPORTING_BUCKET`, `PLAY_APP_PACKAGES` |
| RevenueCat | `RC_API_KEY`, `RC_PROJECT_ID`, `RC_APP_NAME` |
| 各アプリのバックエンド | `ADMIN_STATS_ENDPOINTS`, `ADMIN_PUSH_ENDPOINTS` |
| 通知・Cron | `DISCORD_WEBHOOK_URL`, `LINE_CHANNEL_ACCESS_TOKEN`, `LINE_TO`, `NTFY_SERVER`, `NTFY_TOPIC`, `CRON_SECRET` |

### アプリ名を変えるときの注意

`ASC_APP_IDS`・`ADMOB_APP_IDS`・`ADMIN_STATS_ENDPOINTS`・`ADMIN_PUSH_ENDPOINTS` などの JSON は、`app/admin/lib/base.ts` のアプリ名をキーにしています（例: `{"乾杯": "..."}`）。`base.ts` のアプリ名（たとえば「乾杯」）を変えるときは、Vercel の環境変数の JSON キーも同時に同じ名前へ変えてください。片方だけ変えると、そのアプリのデータが /admin に出なくなります。
