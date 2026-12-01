import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const source = read('force-app/main/default/lwc/ibvEmailPreview/ibvEmailPreview.js');
const Preview = runInNewContext(
    source.replace(/^import .*;\n/m, '').replaceAll('@api', '')
        .replace('export default class', 'class') + '\nIbvEmailPreview',
    { LightningElement: class {} }
);

test('plain preview needs no confirmation and handles an empty subject', () => {
    const preview = new Preview();
    assert.equal(preview.displaySubject, '(No subject)');
    assert.equal(preview.validate().isValid, true);
});

test('optional confirmation gates the standard Flow footer', () => {
    const preview = new Preview();
    preview.requireConfirmation = true;
    assert.equal(preview.validate().isValid, false);
    assert.equal(preview.displayError, '');
    preview.reportValidity();
    assert.match(preview.displayError, /Confirm that you reviewed/);
    preview.handleConfirmationChange({ target: { checked: true } });
    assert.equal(preview.validate().isValid, true);
    assert.equal(preview.displayError, '');
});

test('a changed subject or body invalidates prior confirmation', () => {
    const preview = new Preview();
    preview.requireConfirmation = true;
    preview.emailSubject = 'Original';
    preview.htmlBody = '<b>Original</b>';
    for (const [input, next] of [['emailSubject', 'Revised'], ['htmlBody', '<i>Revised</i>']]) {
        preview.handleConfirmationChange({ target: { checked: true } });
        preview[input] = next;
        assert.equal(preview.validate().isValid, false);
    }
});

test('revisiting starts with an unchecked confirmation', () => {
    const preview = new Preview();
    preview.requireConfirmation = true;
    preview.handleConfirmationChange({ target: { checked: true } });
    preview.disconnectedCallback();
    assert.equal(preview.validate().isValid, false);
});

test('the editor example is a no-send draft and refreshes the current output', () => {
    const flow = read('examples/main/default/flows/IBV_Email_Preview_No_Send_Demo.flow-meta.xml');
    assert.match(flow, /<status>Draft<\/status>/);
    assert.match(flow, /<extensionName>IBVC:rteEditor<\/extensionName>/);
    assert.match(flow, /<elementReference>Email_Body.editorContent<\/elementReference>/);
    assert.match(flow, /<inputsOnNextNavToAssocScrn>ResetValues<\/inputsOnNextNavToAssocScrn>/);
    assert.doesNotMatch(flow, /emailSimple|<actionCalls>|<record(?:Creates|Updates|Deletes)>/);
});
