# Gmail-ish

Give desktop Gmail a quieter layout. Choose a colour and sidebar width, fold earlier messages into one row, and keep Reply, Reply all and Forward at the bottom of a conversation. Open the Gmail-ish icon to change your settings.

## What can it see?

Gmail-ish uses styles to change Gmail’s colours and layout. It also runs small scripts that can read the Gmail page you have open. They use details such as sender names, email addresses and dates to show initials and organise conversations.

Gmail-ish doesn’t intercept incoming or outgoing mail. When you click Reply, Reply all or Forward, it opens Gmail’s own editor. You decide what to send.

Gmail-ish doesn’t save or share your mail or attachments, and has no tracking. Chrome saves only your colour, sidebar width and folding preference. Chrome Sync can carry those settings across your devices.

You can also find this explanation under **About & privacy** in the settings panel.

## Install the shared ZIP in desktop Chrome

1. Unzip **gmail-ish.zip**. Keep the extracted folder somewhere permanent.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder that contains `manifest.json`. If you downloaded the whole project, choose its **gmail-ish** folder.
4. Refresh Gmail. Open Chrome’s puzzle-piece menu and pin **Gmail-ish** to reach its settings.

This is a manual install from someone you trust. For a personal copy, these are [Chrome’s unpacked installation steps](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked). A one-click installation link and automatic updates require a published distribution such as the [Chrome Web Store](https://developer.chrome.com/docs/extensions/how-to/distribute).

## Update or remove it

To update a manually installed copy, replace the files in the same folder, click **Reload** on the Gmail-ish card in `chrome://extensions`, then refresh Gmail.

If you moved the extension to a different folder, disable the old entry and use **Load unpacked** to select the current folder. Chrome may treat it as a new install, so you may need to set your appearance preferences again.

To return to regular Gmail, switch off or remove Gmail-ish and refresh Gmail. Your messages and labels stay in your account.
