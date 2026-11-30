# Sparky Mail

Sparky Mail gives desktop Gmail a slate sidebar that reaches the top edge, a light search header, and a clearer message list with rounded labels. It hides the Mail, Chat and Meet picker while you’re in Mail. Messages sit in rounded cards on a contrasting reading pane, with extra space around expanded messages. Gmail handles your inbox, shortcuts, and sending.

## Try it in Chrome

1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and choose the `extension` folder inside `sparky-mail`.
3. Refresh Gmail. For a three-column layout, select **Right of inbox** under Gmail’s **Reading pane** setting.

After an update, open `chrome://extensions`, click **Reload** on the Sparky Mail card, then refresh Gmail. The card shows the extension version.

To switch back, disable Sparky Mail in `chrome://extensions` and refresh Gmail.

## What Chrome loads

Chrome applies one local stylesheet to `https://mail.google.com/mail/u/*`. The extension contains no JavaScript, OAuth sign-in, external resources, or storage. Chrome can still show a site-access warning for Gmail because the extension applies styles there. The skin leaves narrow windows and forced-colours mode to Gmail’s own styles.

Gmail changes its page layout from time to time, so parts of the skin may need updating. The Chrome extension manifest and stylesheet are both in `extension/` for review.
