import { LightningElement, wire, track } from 'lwc';
import getPayments from '@salesforce/apex/NewPaymentController.getPayments';
import createPayment from '@salesforce/apex/NewPaymentController.createPayment';
import updatePayment from '@salesforce/apex/NewPaymentController.updatePayment';
import deletePayment from '@salesforce/apex/NewPaymentController.deletePayment';
import getPayment from '@salesforce/apex/NewPaymentController.getPayment';
import { refreshApex } from '@salesforce/apex';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class LwcTestPayment extends LightningElement {
    @track payments = [];
    @track columns = [
        { label: 'ID', fieldName: 'id' },
        { label: 'Amount', fieldName: 'amount', type: 'currency' },
        { label: 'Currency', fieldName: 'currency_x' },
        { label: 'Status', fieldName: 'status' },
        { label: 'Payment Method', fieldName: 'payment_method' },
        { type: 'action', typeAttributes: { rowActions: [{ label: 'Edit', name: 'edit' }, { label: 'Delete', name: 'delete' }] } }
    ];
    @track showModal = false;
    @track modalTitle = '';
    @track currentPayment = { customer: {} };
    @track isEdit = false;
    wiredPaymentsResult;

    @wire(getPayments)
    wiredPayments(result) {
        this.wiredPaymentsResult = result;
        const { data, error } = result;
        if (data) {
            this.payments = data;
        } else if (error) {
            this.showToast('Error', error.body.message, 'error');
        }
    }

    handleRowAction(event) {
        const action = event.detail.action.name;
        const row = event.detail.row;
        if (action === 'edit') {
            this.openEditModal(row.id);
        } else if (action === 'delete') {
            this.handleDelete(row.id);
        }
    }

    openCreateModal() {
        this.modalTitle = 'Create Payment';
        this.currentPayment = { customer: {} };
        this.isEdit = false;
        this.showModal = true;
    }

    async openEditModal(paymentId) {
        try {
            this.currentPayment = await getPayment({ paymentId });
            this.modalTitle = 'Edit Payment';
            this.isEdit = true;
            this.showModal = true;
        } catch (error) {
            this.showToast('Error', error.body.message, 'error');
        }
    }

    closeModal() {
        this.showModal = false;
    }

    handleInputChange(event) {
        const field = event.target.dataset.field;
        this.currentPayment[field] = event.target.value;
    }

    handleCustomerChange(event) {
        const field = event.target.dataset.field;
        this.currentPayment.customer[field] = event.target.value;
    }

    async savePayment() {
        try {
            let savedPayment;
            if (this.isEdit) {
                savedPayment = await updatePayment({ paymentId: this.currentPayment.id, payment: this.currentPayment });
            } else {
                savedPayment = await createPayment({ payment: this.currentPayment });
            }
            this.showToast('Success', 'Payment saved successfully', 'success');
            this.closeModal();
            refreshApex(this.wiredPaymentsResult);
        } catch (error) {
            this.showToast('Error', error.body.message, 'error');
        }
    }

    async handleDelete(paymentId) {
        try {
            await deletePayment({ paymentId });
            this.showToast('Success', 'Payment deleted successfully', 'success');
            refreshApex(this.wiredPaymentsResult);
        } catch (error) {
            this.showToast('Error', error.body.message, 'error');
        }
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}