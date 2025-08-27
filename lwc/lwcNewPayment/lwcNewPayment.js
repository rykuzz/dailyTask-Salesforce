import { LightningElement, track } from 'lwc';
import getAllPayments from '@salesforce/apex/lwcNewPaymentController.getAllPayments';
import getPaymentById from '@salesforce/apex/lwcNewPaymentController.getPaymentById';
import createPayment from '@salesforce/apex/lwcNewPaymentController.createPayment';
import updatePayment from '@salesforce/apex/lwcNewPaymentController.updatePayment';
import deletePayment from '@salesforce/apex/lwcNewPaymentController.deletePayment';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';

export default class LwcNewPayment extends LightningElement {
    @track payments = [];
    @track paymentMethod = 'bank_transfer';
    @track paymentDetails = 'BCA';
    @track salesforceId = '';
    @track amount = 0;
    @track firstName = '';
    @track lastName = '';
    @track email = '';
    @track phone = '';
    @track showCreateModal = false;
    @track showDetails = false;
    @track showUpdateModal = false;
    @track selectedPayment = null;
    @track updateAmount = 0;
    @track updateStatus = '';
    @track updateFirstName = '';
    @track updateLastName = '';
    @track updateEmail = '';
    @track updateSalesforceId = '';
    @track isLoading = false;
    @track formErrors = {};
    @track updateFormErrors = {};
    @track autoRefreshInterval;
    @track autoRefreshEnabled = false;
    
    // Store the apex result for refreshApex
    wiredPaymentsResult;

    statusOptions = [
        { label: 'Pending', value: 'pending' },
        { label: 'Paid', value: 'paid' },
        { label: 'Cancel', value: 'cancel' }
    ];

    paymentMethodOptions = [
        { label: 'Bank Transfer', value: 'bank_transfer' },
        { label: 'Credit Card', value: 'credit_card' },
        { label: 'E-Wallet', value: 'e_wallet' }
    ];

    // Lifecycle hook to fetch payments on component load
    connectedCallback() {
        this.fetchPayments();
        // Start auto-refresh every 30 seconds
        this.startAutoRefresh();
    }

    // Cleanup when component is destroyed
    disconnectedCallback() {
        this.stopAutoRefresh();
    }

    // Start auto-refresh functionality
    startAutoRefresh() {
        this.autoRefreshEnabled = true;
        this.autoRefreshInterval = setInterval(() => {
            if (this.autoRefreshEnabled && !this.showCreateModal && !this.showUpdateModal) {
                this.fetchPayments(true); // Silent refresh
            }
        }, 30000); // Refresh every 30 seconds
    }

    // Stop auto-refresh functionality
    stopAutoRefresh() {
        this.autoRefreshEnabled = false;
        if (this.autoRefreshInterval) {
            clearInterval(this.autoRefreshInterval);
            this.autoRefreshInterval = null;
        }
    }

    // Fetch all payments - Updated to handle the actual API response structure
    async fetchPayments(silentRefresh = false) {
        if (!silentRefresh) {
            this.isLoading = true;
        }
        
        try {
            const result = await getAllPayments();
            console.log('Raw API response (getAllPayments):', result);
            let paymentArray = JSON.parse(result);
            
            // Handle non-array response with more comprehensive checking
            if (!Array.isArray(paymentArray)) {
                if (paymentArray.data && Array.isArray(paymentArray.data)) {
                    paymentArray = paymentArray.data;
                } else if (paymentArray.payments && Array.isArray(paymentArray.payments)) {
                    paymentArray = paymentArray.payments;
                } else if (paymentArray.result && Array.isArray(paymentArray.result)) {
                    paymentArray = paymentArray.result;
                } else if (paymentArray.records && Array.isArray(paymentArray.records)) {
                    paymentArray = paymentArray.records;
                } else {
                    // If it's a single payment object, wrap it in an array
                    if (paymentArray.id) {
                        paymentArray = [paymentArray];
                    } else {
                        throw new Error('API response does not contain a valid payment array');
                    }
                }
            }

            console.log('Extracted payment array:', paymentArray);
            this.payments = paymentArray.map(payment => {
                // Build customer name from actual API structure
                let customerName = '';
                if (payment.customer && payment.customer.first_name) {
                    customerName = payment.customer.first_name;
                    if (payment.customer.last_name) {
                        customerName += ' ' + payment.customer.last_name;
                    }
                } else {
                    customerName = 'Unknown';
                }
                
                // Get amount from multiple possible sources
                let displayAmount = 'N/A';
                if (payment.gross_amount) {
                    displayAmount = payment.gross_amount;
                } else if (payment.amount) {
                    displayAmount = parseFloat(payment.amount);
                } else if (payment.transaction_detail && payment.transaction_detail.amount) {
                    displayAmount = payment.transaction_detail.amount;
                }
                
                // Format currency with IDR
                let formattedAmount = 'N/A';
                if (displayAmount !== 'N/A') {
                    const currency = payment.currency || 'IDR';
                    formattedAmount = new Intl.NumberFormat('id-ID', {
                        style: 'currency',
                        currency: currency,
                        minimumFractionDigits: 0
                    }).format(displayAmount);
                }
                
                // Format dates - use actual field names from API
                let formattedCreatedDate = 'N/A';
                if (payment.created_date) {
                    formattedCreatedDate = new Date(payment.created_date).toLocaleString('id-ID');
                } else if (payment.transaction_time) {
                    formattedCreatedDate = new Date(payment.transaction_time).toLocaleString('id-ID');
                }
                
                let formattedDueDate = 'N/A';
                if (payment.due_date) {
                    formattedDueDate = new Date(payment.due_date).toLocaleString('id-ID');
                }
                
                return {
                    ...payment,
                    customerName: customerName,
                    displayAmount: displayAmount,
                    formattedAmount: formattedAmount,
                    formattedCreatedDate: formattedCreatedDate,
                    formattedDueDate: formattedDueDate,
                    // Add computed fields for easier access
                    salesforceId: payment.transaction_detail?.salesforce_id || 'N/A',
                    customerEmail: payment.customer?.email || 'N/A',
                    paymentMethodDisplay: this.getPaymentMethodLabel(payment.payment_method || payment.payment_type),
                    statusVariant: this.getStatusVariant(payment.transaction_status)
                };
            });
            
            console.log('Mapped payments:', this.payments);
            
            if (!silentRefresh) {
                this.showToast('Success', 'Payments refreshed successfully', 'success');
            }
        } catch (error) {
            console.error('Error fetching payments:', error);
            if (!silentRefresh) {
                this.showToast('Error', error.message || 'Failed to fetch payments', 'error');
            }
            this.payments = [];
        } finally {
            if (!silentRefresh) {
                this.isLoading = false;
            }
        }
    }

    // Helper method to get payment method label
    getPaymentMethodLabel(method) {
        const option = this.paymentMethodOptions.find(opt => opt.value === method);
        return option ? option.label : (method || 'Unknown');
    }

    // Helper method to get status variant for badges
    getStatusVariant(status) {
        switch(status) {
            case 'paid':
                return 'success';
            case 'pending':
                return 'warning';
            case 'cancel':
                return 'error';
            default:
                return 'inverse';
        }
    }

    // Manual refresh button
    handleRefresh() {
        this.fetchPayments();
    }

    // Open create payment modal
    openCreateModal() {
        this.showCreateModal = true;
        this.resetForm();
    }

    // Close create payment modal
    closeCreateModal() {
        this.showCreateModal = false;
        this.resetForm();
    }

    // Handle input changes for form fields
    handleInputChange(event) {
        const field = event.target.name;
        const value = event.target.value;
        
        switch(field) {
            case 'salesforceId':
                this.salesforceId = value;
                break;
            case 'amount':
                this.amount = parseFloat(value) || 0;
                break;
            case 'firstName':
                this.firstName = value;
                break;
            case 'lastName':
                this.lastName = value;
                break;
            case 'email':
                this.email = value;
                break;
            case 'phone':
                this.phone = value;
                break;
            case 'paymentMethod':
                this.paymentMethod = value;
                break;
            case 'paymentDetails':
                this.paymentDetails = value;
                break;
        }
        this.validateField(field, value);
    }

    // Validate form fields
    validateField(field, value) {
        let errors = { ...this.formErrors };
        
        switch(field) {
            case 'salesforceId':
                if (!value) {
                    errors.salesforceId = 'Salesforce ID is required';
                } else {
                    delete errors.salesforceId;
                }
                break;
            case 'amount':
                if (!value || value <= 0) {
                    errors.amount = 'Amount must be greater than 0';
                } else {
                    delete errors.amount;
                }
                break;
            case 'firstName':
                if (!value) {
                    errors.firstName = 'First name is required';
                } else {
                    delete errors.firstName;
                }
                break;
            case 'lastName':
                if (!value) {
                    errors.lastName = 'Last name is required';
                } else {
                    delete errors.lastName;
                }
                break;
            case 'email':
                if (!value || !value.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
                    errors.email = 'Valid email is required';
                } else {
                    delete errors.email;
                }
                break;
            case 'paymentMethod':
                if (!value) {
                    errors.paymentMethod = 'Payment method is required';
                } else {
                    delete errors.paymentMethod;
                }
                break;
        }
        
        this.formErrors = errors;
    }

    // Validate update form fields
    validateUpdateField(field, value) {
        let errors = { ...this.updateFormErrors };
        
        switch(field) {
            case 'amount':
                if (!value || parseFloat(value) <= 0) {
                    errors.amount = 'Amount must be greater than 0';
                } else {
                    delete errors.amount;
                }
                break;
            case 'status':
                if (!value) {
                    errors.status = 'Status is required';
                } else {
                    delete errors.status;
                }
                break;
        }
        
        this.updateFormErrors = errors;
    }

    // Computed properties for input classes
    get salesforceIdClass() {
        return this.formErrors.salesforceId ? 'slds-has-error' : '';
    }

    get amountClass() {
        return this.formErrors.amount ? 'slds-has-error' : '';
    }

    get firstNameClass() {
        return this.formErrors.firstName ? 'slds-has-error' : '';
    }

    get lastNameClass() {
        return this.formErrors.lastName ? 'slds-has-error' : '';
    }

    get emailClass() {
        return this.formErrors.email ? 'slds-has-error' : '';
    }

    get phoneClass() {
        return this.formErrors.phone ? 'slds-has-error' : '';
    }

    get paymentMethodClass() {
        return this.formErrors.paymentMethod ? 'slds-has-error' : '';
    }

    get paymentDetailsClass() {
        return this.formErrors.paymentDetails ? 'slds-has-error' : '';
    }

    get statusClass() {
        return this.updateFormErrors.status ? 'slds-has-error' : '';
    }

    // Computed property to check if there are update errors
    get hasUpdateErrors() {
        return Object.keys(this.updateFormErrors).length > 0;
    }

    // Updated computed properties for payment details with correct field names
    get paymentAmount() {
        if (this.selectedPayment) {
            let amount = null;
            
            // Try multiple sources for amount
            if (this.selectedPayment.gross_amount) {
                amount = this.selectedPayment.gross_amount;
            } else if (this.selectedPayment.amount) {
                amount = parseFloat(this.selectedPayment.amount);
            } else if (this.selectedPayment.transaction_detail?.amount) {
                amount = this.selectedPayment.transaction_detail.amount;
            }
            
            if (amount !== null) {
                const currency = this.selectedPayment.currency || 'IDR';
                return new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: currency,
                    minimumFractionDigits: 0
                }).format(amount);
            }
        }
        return 'N/A';
    }

    get paymentCustomerName() {
        if (this.selectedPayment?.customer) {
            let name = '';
            if (this.selectedPayment.customer.first_name) {
                name = this.selectedPayment.customer.first_name;
            }
            if (this.selectedPayment.customer.last_name) {
                name += (name ? ' ' : '') + this.selectedPayment.customer.last_name;
            }
            return name || 'Unknown';
        }
        return 'Unknown';
    }

    get paymentEmail() {
        return this.selectedPayment?.customer?.email || 'N/A';
    }

    get paymentSalesforceId() {
        return this.selectedPayment?.transaction_detail?.salesforce_id || this.selectedPayment?.salesforce_id || 'N/A';
    }

    get paymentMethodValue() {
        const method = this.selectedPayment?.payment_method || this.selectedPayment?.payment_type;
        return this.getPaymentMethodLabel(method);
    }

    get paymentDetailsValue() {
        return this.selectedPayment?.payment_details || 'N/A';
    }

    get paymentStatus() {
        return this.selectedPayment?.transaction_status || 'N/A';
    }

    get paymentCreatedAt() {
        if (this.selectedPayment?.created_date) {
            return new Date(this.selectedPayment.created_date).toLocaleString('id-ID');
        } else if (this.selectedPayment?.transaction_time) {
            return new Date(this.selectedPayment.transaction_time).toLocaleString('id-ID');
        }
        return 'N/A';
    }

    get paymentDueDate() {
        if (this.selectedPayment?.due_date) {
            return new Date(this.selectedPayment.due_date).toLocaleString('id-ID');
        }
        return 'N/A';
    }

    get paymentCurrency() {
        return this.selectedPayment?.currency || 'IDR';
    }

    get paymentGrossAmount() {
        if (this.selectedPayment?.gross_amount) {
            return this.selectedPayment.gross_amount.toLocaleString('id-ID');
        }
        return 'N/A';
    }

    get isCancelDisabled() {
        return this.selectedPayment?.transaction_status === 'cancel';
    }

    get statusVariant() {
        return this.getStatusVariant(this.selectedPayment?.transaction_status);
    }

    // Handle form submission to create a payment
    async handleCreatePayment() {
        // Validate all required fields
        this.validateField('salesforceId', this.salesforceId);
        this.validateField('amount', this.amount);
        this.validateField('firstName', this.firstName);
        this.validateField('lastName', this.lastName);
        this.validateField('email', this.email);
        this.validateField('paymentMethod', this.paymentMethod);

        if (Object.keys(this.formErrors).length > 0) {
            this.showToast('Error', 'Please correct form errors', 'error');
            return;
        }

        this.isLoading = true;
        const paymentData = {
            payment_method: this.paymentMethod,
            payment_details: this.paymentDetails,
            transaction_detail: {
                salesforce_id: this.salesforceId,
                amount: this.amount
            },
            customer: {
                first_name: this.firstName,
                last_name: this.lastName,
                email: this.email,
                phone: this.phone
            }
        };

        try {
            const result = await createPayment({ paymentJson: JSON.stringify(paymentData) });
            console.log('Create payment response:', result);
            this.showToast('Success', 'Payment created successfully', 'success');
            this.closeCreateModal();
            // Force refresh after creation
            await this.fetchPayments();
        } catch (error) {
            console.error('Error creating payment:', error);
            this.showToast('Error', error.body?.message || 'Failed to create payment', 'error');
        } finally {
            this.isLoading = false;
        }
    }

    // Handle viewing payment details with enhanced data loading
    async handleViewPayment(event) {
        const paymentId = event.detail.row.id;
        this.isLoading = true;
        
        try {
            const result = await getPaymentById({ paymentId });
            console.log('Raw API response (getPaymentById):', result);
            let paymentData = JSON.parse(result);

            // Handle nested response structures
            if (paymentData.data && !Array.isArray(paymentData.data)) {
                paymentData = paymentData.data;
            } else if (paymentData.payment && !Array.isArray(paymentData.payment)) {
                paymentData = paymentData.payment;
            } else if (paymentData.result && !Array.isArray(paymentData.result)) {
                paymentData = paymentData.result;
            } else if (paymentData.record && !Array.isArray(paymentData.record)) {
                paymentData = paymentData.record;
            }

            console.log('Parsed payment data:', paymentData);
            
            if (!paymentData.id) {
                throw new Error('Invalid payment data: ID is missing');
            }
            
            this.selectedPayment = paymentData;
            this.showDetails = true;
        } catch (error) {
            console.error('Error fetching payment:', error);
            this.showToast('Error', error.message || 'Failed to fetch payment details', 'error');
            this.selectedPayment = null;
            this.showDetails = false;
        } finally {
            this.isLoading = false;
        }
    }

    // Open update payment modal with pre-filled data
    openUpdateModal() {
        if (!this.selectedPayment) return;
        
        // Pre-fill update form with current data
        let currentAmount = 0;
        if (this.selectedPayment.gross_amount) {
            currentAmount = this.selectedPayment.gross_amount;
        } else if (this.selectedPayment.amount) {
            currentAmount = parseFloat(this.selectedPayment.amount);
        } else if (this.selectedPayment.transaction_detail?.amount) {
            currentAmount = this.selectedPayment.transaction_detail.amount;
        }
        
        this.updateAmount = currentAmount;
        this.updateStatus = this.selectedPayment.transaction_status || 'pending';
        
        this.showUpdateModal = true;
        this.showDetails = false;
        this.updateFormErrors = {};
    }

    // Close update payment modal
    closeUpdateModal() {
        this.showUpdateModal = false;
        this.resetUpdateForm();
    }

    // Enhanced validation in handleUpdateInputChange
    handleUpdateInputChange(event) {
        const field = event.target.name;
        const value = event.target.value;
        
        // Clear previous errors for this field
        this.updateFormErrors = { ...this.updateFormErrors };
        delete this.updateFormErrors[field];
        
        if (field === 'amount') {
            this.updateAmount = parseFloat(value) || 0;
            // Validate amount
            if (!value || parseFloat(value) <= 0) {
                this.updateFormErrors.amount = 'Amount must be greater than 0';
            }
        } else if (field === 'status') {
            this.updateStatus = value;
            // Validate status
            if (!value) {
                this.updateFormErrors.status = 'Please select a status';
            }
        }
    }

    // Handle saving updated payment with enhanced data
    async handleSaveUpdate() {
        // Validate update fields
        this.validateUpdateField('amount', this.updateAmount);
        this.validateUpdateField('status', this.updateStatus);
        
        if (Object.keys(this.updateFormErrors).length > 0) {
            this.showToast('Error', 'Please correct form errors', 'error');
            return;
        }

        this.isLoading = true;
        const updateData = {
            amount: this.updateAmount,
            transaction_status: this.updateStatus,
            gross_amount: this.updateAmount,
            transaction_detail: {
                amount: this.updateAmount
            }
        };

        try {
            const result = await updatePayment({
                paymentId: this.selectedPayment.id,
                updateJson: JSON.stringify(updateData)
            });
            console.log('Update payment response:', result);
            this.showToast('Success', 'Payment updated successfully', 'success');
            this.closeUpdateModal();
            // Force refresh after update
            await this.fetchPayments();
        } catch (error) {
            console.error('Error updating payment:', error);
            this.showToast('Error', error.body?.message || 'Failed to update payment', 'error');
        } finally {
            this.isLoading = false;
        }
    }

    // Handle updating payment status to cancel
    async handleUpdatePayment() {
        if (!this.selectedPayment) return;

        this.isLoading = true;
        
        let currentAmount = 0;
        if (this.selectedPayment.gross_amount) {
            currentAmount = this.selectedPayment.gross_amount;
        } else if (this.selectedPayment.amount) {
            currentAmount = parseFloat(this.selectedPayment.amount);
        } else if (this.selectedPayment.transaction_detail?.amount) {
            currentAmount = this.selectedPayment.transaction_detail.amount;
        }
        
        const updateData = {
            transaction_status: 'cancel',
            amount: currentAmount,
            gross_amount: currentAmount
        };

        try {
            const result = await updatePayment({
                paymentId: this.selectedPayment.id,
                updateJson: JSON.stringify(updateData)
            });
            console.log('Cancel payment response:', result);
            this.showToast('Success', 'Payment cancelled successfully', 'success');
            this.showDetails = false;
            // Force refresh after cancel
            await this.fetchPayments();
        } catch (error) {
            console.error('Error cancelling payment:', error);
            this.showToast('Error', error.body?.message || 'Failed to cancel payment', 'error');
        } finally {
            this.isLoading = false;
        }
    }

    // Handle deleting a payment
    async handleDeletePayment(event) {
        const paymentId = event.detail.row.id;
        this.isLoading = true;
        
        try {
            const result = await deletePayment({ paymentId });
            console.log('Payment deleted:', result);
            this.showToast('Success', 'Payment deleted successfully', 'success');
            // Force refresh after deletion
            await this.fetchPayments();
        } catch (error) {
            console.error('Error deleting payment:', error);
            this.showToast('Error', error.body?.message || 'Failed to delete payment', 'error');
        } finally {
            this.isLoading = false;
        }
    }

    // Close payment details view
    handleCloseDetails() {
        this.showDetails = false;
        this.selectedPayment = null;
    }

    // Reset form fields
    resetForm() {
        this.paymentMethod = 'bank_transfer';
        this.paymentDetails = 'BCA';
        this.salesforceId = '';
        this.amount = 0;
        this.firstName = '';
        this.lastName = '';
        this.email = '';
        this.phone = '';
        this.formErrors = {};
    }

    // Reset update form fields
    resetUpdateForm() {
        this.updateAmount = 0;
        this.updateStatus = '';
        this.updateFormErrors = {};
    }

    // Show toast notification
    showToast(title, message, variant) {
        const event = new ShowToastEvent({
            title,
            message,
            variant
        });
        this.dispatchEvent(event);
    }

    // Updated columns for the datatable to show more relevant information
    get columns() {
        return [
            { 
                label: 'ID', 
                fieldName: 'id', 
                sortable: true,
                cellAttributes: { alignment: 'left' },
                initialWidth: 300
            },
            { 
                label: 'Salesforce ID', 
                fieldName: 'salesforceId', 
                sortable: true,
                cellAttributes: { alignment: 'left' }
            },
            { 
                label: 'Amount', 
                fieldName: 'formattedAmount', 
                sortable: false,
                cellAttributes: { alignment: 'right' }
            },
            { 
                label: 'Customer', 
                fieldName: 'customerName', 
                sortable: true,
                cellAttributes: { alignment: 'left' }
            },
            { 
                label: 'Payment Method', 
                fieldName: 'paymentMethodDisplay', 
                sortable: true,
                cellAttributes: { alignment: 'center' }
            },
            { 
                label: 'Status', 
                fieldName: 'transaction_status', 
                sortable: true,
                cellAttributes: { alignment: 'center' }
            },
            { 
                label: 'Created Date', 
                fieldName: 'formattedCreatedDate', 
                sortable: true,
                cellAttributes: { alignment: 'center' }
            },
            {
                type: 'action',
                typeAttributes: {
                    rowActions: [
                        { label: 'View', name: 'view', iconName: 'utility:preview' },
                        { label: 'Delete', name: 'delete', iconName: 'utility:delete' }
                    ]
                }
            }
        ];
    }

    // Handle row actions (View, Delete)
    handleRowAction(event) {
        const actionName = event.detail.action.name;
        switch (actionName) {
            case 'view':
                this.handleViewPayment(event);
                break;
            case 'delete':
                this.handleDeletePayment(event);
                break;
            default:
                break;
        }
    }

    // Handle sorting with improved nested field support
    handleSort(event) {
        const fieldName = event.detail.fieldName;
        const sortDirection = event.detail.sortDirection;
        const cloneData = [...this.payments];

        cloneData.sort((a, b) => {
            let valueA = this.getFieldValue(a, fieldName);
            let valueB = this.getFieldValue(b, fieldName);
            
            // Handle null/undefined values
            if (valueA == null && valueB == null) return 0;
            if (valueA == null) return sortDirection === 'asc' ? -1 : 1;
            if (valueB == null) return sortDirection === 'asc' ? 1 : -1;
            
            // Convert to string for comparison if not a number
            if (typeof valueA !== 'number') valueA = String(valueA).toLowerCase();
            if (typeof valueB !== 'number') valueB = String(valueB).toLowerCase();
            
            if (sortDirection === 'asc') {
                return valueA > valueB ? 1 : -1;
            } else {
                return valueA < valueB ? 1 : -1;
            }
        });

        this.payments = cloneData;
        this.sortBy = fieldName;
        this.sortDirection = sortDirection;
    }

    // Enhanced helper to get nested field values for sorting
    getFieldValue(record, field) {
        if (field.includes('.')) {
            const parts = field.split('.');
            let value = record;
            for (let part of parts) {
                if (value && value.hasOwnProperty(part)) {
                    value = value[part];
                } else {
                    return '';
                }
            }
            return value || '';
        }
        return record[field] || '';
    }
}