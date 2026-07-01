# ZpDIC MCP Server

[English](README.md) | [日本語](README.ja.md)

讓 ChatGPT 可以使用 ZpDIC API 的 MCP server

## 前置需求

- Node.js 和 npm
- ZpDIC API key
- ngrok 帳號和 authtoken

## 安裝

複製這個 repository，並安裝需要的套件：

```sh
git clone https://github.com/Eskartur/ZpDIC-MCP.git
cd zpdic-mcp
npm install
```

## 環境變數

在專案根目錄建立 `.env` 檔案：

```sh
ZPDIC_API_KEY=your_zpdic_api_key_here
NGROK_AUTHTOKEN=your_ngrok_authtoken_here
```

### 取得 `ZPDIC_API_KEY`

登入你的 ZpDIC 帳號，開啟 user 頁面，前往 Developer 分頁建立或複製你的 API key。

請妥善保管這個 key，因為它允許 server 透過你的 ZpDIC 帳號讀取和修改辭典資料。

### 取得 `NGROK_AUTHTOKEN`

建立或登入 ngrok 帳號，然後在 ngrok dashboard 開啟 [Your Authtoken](https://dashboard.ngrok.com/get-started/your-authtoken)，並把它複製到 `NGROK_AUTHTOKEN`。

Server 會使用這個 token 為你的本機 MCP server 建立公開的 HTTPS tunnel。

## 執行 Server

用 npm 啟動 server：

```sh
npm start
```

Server 會在本機的 `6767` port 監聽，並印出類似以下的輸出：

```txt
Server running on http://localhost:6767
MCP available at: https://example.ngrok-free.app/mcp
```

複製完整的 `MCP available at` URL，包含最後的 `/mcp` 路徑。

## 加到 ChatGPT

在 ChatGPT 設定中開啟「應用程式」->「建立應用程式」。將 server 印出的公開 ngrok URL 作為伺服器 URL：

```txt
https://example.ngrok-free.app/mcp
```

儲存之後，ChatGPT 就能使用這個 server 提供的 ZpDIC tools。

## Tools

這個 MCP server 提供以下 tools：

- `get_word_by_number`：用詞條編號取得單一詞條。
- `search_words`：搜尋辭典中的詞條。
- `create_word`：在辭典中建立新詞條。
- `delete_word`：用詞條編號刪除詞條。
- `overwrite_word`：用詞條編號覆寫詞條。新資料中省略的欄位會被清空。
- `get_example_sentences`：用詞條編號取得該詞條的例句。

所有 tools 共用同一個 ZpDIC API rate limit (10次/每分鐘)。MCP server 會在需要時自動等待，並在收到 rate limit 回應後自動重試。

## 注意事項

- 使用 ChatGPT 應用程式時，請保持終端機持續執行。
- 使用同一個 ngrok 帳號時，ngrok URL 會保持不變。
- 不要 commit `.env` 檔案，也不要分享你的 API keys。
