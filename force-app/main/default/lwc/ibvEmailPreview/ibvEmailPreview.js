import { LightningElement, api } from 'lwc';

const CONFIRMATION_ERROR = 'Confirm that you reviewed this subject and body before continuing.';

export default class IbvEmailPreview extends LightningElement {
    subject = '';
    body = '';
    confirmed = false;
    showErrors = false;
    externalError = '';

    @api requireConfirmation = false;

    @api
    get emailSubject() {
        return this.subject;
    }
    set emailSubject(value) {
        const next = value ?? '';
        if (this.subject !== next) this.confirmed = false;
        this.subject = next;
    }

    @api
    get htmlBody() {
        return this.body;
    }
    set htmlBody(value) {
        const next = value ?? '';
        if (this.body !== next) this.confirmed = false;
        this.body = next;
    }

    get displaySubject() {
        return this.subject.trim() ? this.subject : '(No subject)';
    }

    get displayError() {
        if (!this.showErrors) return '';
        return this.externalError || this.confirmationError;
    }

    get confirmationError() {
        return this.requireConfirmation && !this.confirmed ? CONFIRMATION_ERROR : '';
    }

    handleConfirmationChange(event) {
        this.confirmed = event.target.checked;
    }

    // A previous visit never counts as reviewing the current screen.
    disconnectedCallback() {
        this.confirmed = false;
        this.showErrors = false;
        this.externalError = '';
    }

    @api
    validate() {
        const errorMessage = this.confirmationError;
        return errorMessage ? { isValid: false, errorMessage } : { isValid: true };
    }

    @api
    setCustomValidity(message) {
        this.externalError = message || '';
    }

    @api
    reportValidity() {
        this.showErrors = true;
    }
}
