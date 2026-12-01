# Email Preview for Salesforce Flow

Let people review an email's subject and formatted body before they continue through a Salesforce Screen Flow. Use it with **IBV Rich Text Editor**, or pass in HTML from another source. The preview does not send email.

## For Salesforce admins

### 1. Deploy the preview to a sandbox

1. In GitHub, click **Code → Download ZIP** and unzip the project.
2. Install the [Salesforce CLI](https://developer.salesforce.com/tools/salesforcecli) and open a terminal in the unzipped folder.
3. Sign in to your sandbox and deploy just the preview component:

```sh
sf org login web --instance-url https://test.salesforce.com --alias email-preview-sandbox
sf project deploy start --target-org email-preview-sandbox --source-dir force-app
```

In a Developer Edition org, omit `--instance-url https://test.salesforce.com` and choose a different alias. The component itself does not need the IBV editor package. No Flow is deployed or activated by these commands.

### 2. Add the preview to your Flow

1. In **Setup → Flows**, open a Screen Flow or create one. Add a **Screen** after the screen where users compose the email.
2. In the screen editor, drag **IBV Email Preview** from **Components → Custom** onto the screen.
3. Set **Email subject** to the subject resource and **HTML body** to the editor's latest output. For **IBV Rich Text Editor**, use the editor component's `editorContent` screen output, not its initial text. Under **Revisited Screen Values**, select **Refresh inputs to incorporate changes elsewhere in the flow**.
4. Keep the standard Flow footer. Turn on **Require review before continuing** if you want a checkbox that users must check before they can go forward.
5. Save and use **Debug** in a sandbox. Go back, change the subject and body, and confirm that both update when you return. If review is required, the updated email needs a fresh review.

If your own Flow sends email later, give the Send Email action the **same subject and HTML resources** as the preview. The preview uses [Salesforce's formatted rich text renderer](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/lightning-formatted-rich-text.html); supported formatting is shown in Salesforce, not as a pixel-exact simulation of every inbox.

### 3. Try the optional no-send demo

1. Install [IBV Rich Text Editor](https://appexchange.salesforce.com/appxListingDetail?listingId=248a0c51-050b-4776-8f53-cbc3cd188f6a) in your sandbox.
2. After deploying the preview, deploy the example Flow separately:

```sh
sf project deploy start --target-org email-preview-sandbox --source-dir examples
```

3. In **Setup → Flows**, open **IBV Email Preview: No-Send Demo** and click **Debug**. Compose a synthetic email, go to the preview, use **Previous** to edit it, and then return to the preview. The final screen confirms that no email was sent. This example has no Send Email action and is deployed as a draft.

### What the demo looks like

These screenshots use synthetic data and were captured in Salesforce with IBV Rich Text Editor installed.

| Compose with IBV Rich Text Editor | Review the formatted email |
|---|---|
| ![The editor showing a synthetic email and subject](docs/assets/01-compose.jpg) | ![The read-only preview with an unchecked review box](docs/assets/02-preview.jpg) |

[Edited subject and body, with review reset](docs/assets/03-edited-preview.jpg) · [No-send completion screen](docs/assets/04-no-send-complete.jpg)

## For developers

- `force-app/` contains one Flow Screen Lightning web component with three inputs: `emailSubject`, `htmlBody`, and the optional `requireConfirmation`.
- `examples/` contains a separate draft Screen Flow that integrates with `IBVC:rteEditor`. It has no send or record-write actions.
- The component uses standard Flow navigation and validation. It does not manually insert HTML, call Apex, or send email.
- Run `node --test` with Node.js 20 or later to verify the confirmation logic and the example's no-send structure without connecting to Salesforce.

## License

[MIT](LICENSE). Initial demo by Oleksandr Vasylenko; rebuilt for IBVCLOUD Labs.
