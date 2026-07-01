# ZpDIC MCP Server

[English](README.md) | [繁體中文](README.zh.md)

ChatGPT から ZpDIC API を使用できるようにする MCP server です。

## 前提条件

- Node.js と npm
- ZpDIC API key
- ngrok アカウントと authtoken

## インストール

この repository を clone し、必要なパッケージをインストールします：

```sh
git clone https://github.com/Eskartur/ZpDIC-MCP.git
cd zpdic-mcp
npm install
```

## 環境変数

プロジェクトのルートに `.env` ファイルを作成します：

```sh
ZPDIC_API_KEY=your_zpdic_api_key_here
NGROK_AUTHTOKEN=your_ngrok_authtoken_here
```

### `ZPDIC_API_KEY` の取得

ZpDIC アカウントにログインし、「ユーザーページ」を開いて「開発向け」タブに移動し、API key を作成またはコピーします。

この key は、あなたの ZpDIC アカウントを通じて辞書データの読み取りと変更を許可するため、秘密に保管してください。

### `NGROK_AUTHTOKEN` の取得

ngrok アカウントを作成またはログインし、ngrok dashboard の [Your Authtoken](https://dashboard.ngrok.com/get-started/your-authtoken) を開いて、`NGROK_AUTHTOKEN` にコピーします。

Server はこの token を使って、ローカル MCP server 用の公開 HTTPS tunnel を作成します。

## Server の起動

npm で server を起動します：

```sh
npm start
```

Server はローカルの port `6767` で待ち受け、次のような出力を表示します：

```txt
Server running on http://localhost:6767
MCP available at: https://example.ngrok-free.app/mcp
```

`MCP available at` の URL 全体を、末尾の `/mcp` path も含めてコピーしてください。

## ChatGPT に追加する

ChatGPT の設定で「アプリ」->「アプリを作成する」を開きます。Server が表示した公開 ngrok URL を server URL として使用します：

```txt
https://example.ngrok-free.app/mcp
```

保存すると、ChatGPT はこの server が提供する ZpDIC tools を使用できるようになります。

## Tools

この MCP server は次の tools を提供します：

- `get_word_by_number`：単語番号で単一の単語エントリを取得します。
- `search_words`：辞書内の単語エントリを検索します。
- `create_word`：辞書に新しい単語エントリを作成します。
- `delete_word`：単語番号で単語エントリを削除します。
- `overwrite_word`：単語番号で単語エントリを上書きします。新しいデータで省略されたフィールドは消去されます。
- `get_example_sentences`：単語番号でその単語の例文を取得します。

すべての tools は同じ ZpDIC API rate limit（1分あたり10回）を共有します。MCP server は必要に応じて自動的に待機し、rate limit の応答を受け取った後に自動的に retry します。

## 注意事項

- ChatGPT アプリを使用している間は、terminal を起動したままにしてください。
- 同じ ngrok アカウントを使用すると、ngrok URL は変わりません。
- `.env` ファイルを commit したり、API keys を共有したりしないでください。
