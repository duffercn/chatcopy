<p align="center"><img src="icons/icon128.png" width="96" alt="ChatCopy logo"></p>

# ChatCopy

一键复制整段 AI 聊天对话，角色和格式都完整保留。所有处理都在你的浏览器本地完成。

官网：[springlet.app/chatcopy](https://springlet.app/zh/chatcopy/)

[English](README.md) | 简体中文

## 安装

**推荐[从 Chrome 应用商店安装](https://chromewebstore.google.com/detail/agefjnchhjcoielgfcoafddcfmkgbdgk)**，免费，并且会自动更新。也可以从 [Releases](https://github.com/duffercn/chatcopy/releases/latest) 下载 ZIP，然后按[手动安装（ZIP）](#手动安装zip)操作。

![页面上的 Copy chat 按钮，悬停时展开 Download .md](store-assets/0.8.0/screenshot-1-copy-or-download.png)

*点击 Copy chat（复制当前对话）；鼠标悬停时会展开 Download .md。*

![对话已复制并下载](store-assets/0.8.0/screenshot-2-done.png)

*整段对话都已被复制，可以直接粘贴；也可以保存为 Markdown 文件。*

## 支持的网站

- ChatGPT — chatgpt.com
- Claude — claude.ai
- Gemini — gemini.google.com
- Grok — grok.com
- DeepSeek — chat.deepseek.com
- 豆包（Doubao）— doubao.com

## 使用方法

1. 像平时一样登录网站。
2. 打开一个已保存的对话。
3. 点击页面右侧浮动的 **Copy chat**（复制本对话）按钮，或点击工具栏图标后选择 **Copy current conversation**（复制当前对话），也可以按 `Ctrl+Shift+C`（macOS 上为 `Command+Shift+C`）。
4. 粘贴到你需要的任何地方。

如果想把对话保存成 Markdown 文件，把鼠标移到 **Copy chat** 上，在下方展开的 **Download .md**（下载 .md）上点击，或在工具栏弹窗中选择 **Download as Markdown**（下载为 Markdown）。文件以对话标题命名，开头注明标题、网站、导出时间和原对话链接。下载也可以在 `chrome://extensions/shortcuts` 中自行设置快捷键。

按钮和提示文字会跟随浏览器界面语言显示，支持英文、简体中文、繁体中文、日语、韩语、西班牙语、法语和德语。

## 为什么不直接用全选复制？

长对话只会加载屏幕附近的消息，所以全选会漏掉大部分内容——在我们对 ChatGPT 和 Claude 长对话的测试中，全选只拿到不到 10% 的文本。即便拿到的那一小部分，也丢失了谁说了什么，并且没有代码块和表格。

## 复制结果包含什么

- 每条消息都按顺序保留，并标明角色。
- Markdown 按原样保留：标题、列表、表格、代码块、链接。
- 引用来源变成可点击的链接。
- 图片、文件和附件会被标注出来，不会悄悄丢掉。
- 隐藏的推理过程、提示和推荐追问不会写入。

## 隐私

对话在你的浏览器本地处理，不会上传给开发者，没有统计埋点，也不会保存任何历史——复制完成后什么都不留。[隐私政策](https://springlet.app/zh/chatcopy/privacy/)

## 手动安装（ZIP）

1. 从[最新 Release](https://github.com/duffercn/chatcopy/releases/latest) 下载 `chatcopy-0.8.1.zip`。
2. 解压，得到一个包含 `manifest.json` 的文件夹。
3. 打开 `chrome://extensions`。
4. 打开右上角的 **Developer mode**（开发者模式）。
5. 点击 **Load unpacked**（加载已解压的扩展程序），选择解压出来的文件夹。
6. 把扩展固定到工具栏，图标就会一直可见。

手动安装不会自动更新。需要更新时，下载新的 ZIP 再重复上述步骤，或者改用 Chrome 应用商店安装。

## 已知限制

- 必须已登录，且对话必须是已保存的。
- 网站改版后，可能需要等待扩展更新才能恢复复制。
- 部分超长或带分支的对话会直接报错，而不是只复制一部分。

## 支持

ChatCopy 免费使用。如果它帮你节省了时间，欢迎[在 Ko-fi 请我喝杯咖啡](https://ko-fi.com/lidahe)。

## 开发者说明

需要 Node.js 20 或更高版本。

```sh
npm install
npm test        # 运行自动化测试，检查各网站的转换逻辑
npm run build   # 生成可直接加载的扩展到 dist/
npm run package # 打包 dist/ 并生成 release/ 下的 ZIP
```

各网站适配器位于 `src/platforms/`。
