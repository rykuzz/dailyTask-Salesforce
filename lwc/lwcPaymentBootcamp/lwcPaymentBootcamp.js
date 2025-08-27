import { LightningElement, track} from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import getTagihanList from '@salesforce/apex/lwcPaymentController.getTagihanList';
import createTagihan from '@salesforce/apex/lwcPaymentController.createTagihan';
import updateTagihan from '@salesforce/apex/lwcPaymentController.updateTagihan';
import deleteTagihan from '@salesforce/apex/lwcPaymentController.deleteTagihan';
import { fetchTableHeader } from './lwcPaymentBootcampUtil';

export default class LwcPaymentBootcamp extends LightningElement {

    @track isloading = false;
    @track showModalNew = false;
    @track showModalDetail = false;
    @track showConfirmDelete = false;  // NEW - untuk confirm dialog
    @track tableHeader = [];
    @track tagihanList = [];
    @track selectedTagihan = null;
    
    // Form data
    @track tagihanId = '';
    @track customerId = '';
    @track paymentMethod = '';
    @track amount = '';
    @track status = 'Pending';
    @track paymentDate = '';
    @track expiredDate = '';
    @track paymentMethodDetails = '';
    
    // Mode tracking
    @track isEditMode = false;

    // Options untuk dropdown
    paymentMethodOptions = [
        { label: 'Credit Card', value: 'Credit Card' },
        { label: 'Bank Transfer', value: 'Bank Transfer' },
        { label: 'E-Wallet', value: 'E-Wallet' },
        { label: 'Cash', value: 'Cash' }
    ];

    statusOptions = [
        { label: 'Pending', value: 'Pending' },
        { label: 'Paid', value: 'Paid' },
        { label: 'Failed', value: 'Failed' },
        { label: 'Cancelled', value: 'Cancelled' }
    ];

    // Computed properties
    get modalTitle() {
        if (this.isEditMode) {
            return 'Edit Tagihan';
        }
        return 'Create New Tagihan';
    }

    get buttonLabel() {
        if (this.isloading) {
            if (this.isEditMode) {
                return 'Updating...';
            }
            return 'Creating...';
        }
        
        if (this.isEditMode) {
            return 'Update Tagihan';
        }
        return 'Create Tagihan';
    }

    get buttonHandler() {
        if (this.isEditMode) {
            return this.updateTagihan;
        }
        return this.createNewTagihan;
    }

    connectedCallback() {
        this.fetchTagihanList();
        this.getTableHeader();
    }

    // Handle button clicks
    handleCLick(event) {
        const btnName = event.target.name;
        console.log('Button clicked:', btnName);
        switch (btnName) {
            case 'btnNew':
                this.openModal();
                break;
        }
    }

    // Handle row click untuk menampilkan detail
    handleRowClick(event) {
        const tagihanId = event.currentTarget.dataset.id;
        console.log('Row clicked, Tagihan ID:', tagihanId);
        
        const tagihan = this.tagihanList.find(item => item.Id === tagihanId);
        if (tagihan) {
            console.log('Found tagihan:', JSON.stringify(tagihan));
            this.selectedTagihan = { ...tagihan };
            this.showModalDetail = true;
        } else {
            console.error('Tagihan not found in list for ID:', tagihanId);
        }
    }

    // Open modal create (NEW)
    openModal() {
        this.isEditMode = false;
        this.showModalNew = true;
        this.resetForm();
    }

    // Open modal edit (EDIT)
    openEditModal() {
        this.isEditMode = true;
        this.showModalDetail = false;
        this.populateFormForEdit();
        this.showModalNew = true;
    }

    // NEW - Delete Tagihan dengan confirmation
    deleteTagihan() {
        if (!this.selectedTagihan || !this.selectedTagihan.Id) {
            this.showToast('Error', 'No tagihan selected for deletion', 'error');
            return;
        }

        // Show confirmation dialog
        this.showConfirmDialog(
            'Delete Tagihan',
            `Are you sure you want to delete tagihan for ${this.selectedTagihan.Customer__r.Name}? This action cannot be undone.`,
            () => this.confirmDelete()
        );
    }

    // NEW - Confirm and execute delete
    confirmDelete() {
        if (!this.selectedTagihan || !this.selectedTagihan.Id) {
            this.showToast('Error', 'Cannot delete: Tagihan ID is missing', 'error');
            return;
        }

        this.isloading = true;
        console.log('Deleting tagihan with ID:', this.selectedTagihan.Id);

        deleteTagihan({ tagihanId: this.selectedTagihan.Id })
            .then(() => {
                console.log('Tagihan deleted successfully');
                this.showToast('Success', 'Tagihan deleted successfully!', 'success');
                this.closeDetailModal();
                this.fetchTagihanList(); // Refresh the list
            })
            .catch(error => {
                console.error('Error deleting tagihan:', error);
                let errorMessage = 'Failed to delete tagihan';
                
                if (error.body && error.body.message) {
                    errorMessage += ': ' + error.body.message;
                } else if (error.message) {
                    errorMessage += ': ' + error.message;
                }
                
                this.showToast('Error', errorMessage, 'error');
            })
            .finally(() => {
                this.isloading = false;
            });
    }

    // NEW - Show confirmation dialog (simple approach)
    showConfirmDialog(title, message, confirmCallback) {
        // Simple confirm dialog
        const confirmed = confirm(`${title}\n\n${message}`);
        if (confirmed && confirmCallback) {
            confirmCallback();
        }
    }

    // Populate form dengan data untuk edit
    populateFormForEdit() {
        if (this.selectedTagihan && this.selectedTagihan.Id) {
            console.log('Populating form for edit:', JSON.stringify(this.selectedTagihan));
            
            this.tagihanId = this.selectedTagihan.Id;
            this.customerId = this.selectedTagihan.Customer__c;
            this.paymentMethod = this.selectedTagihan.Payment_Method__c || '';
            this.amount = this.selectedTagihan.Amount__c || '';
            this.status = this.selectedTagihan.Status__c || 'Pending';
            this.paymentDate = this.selectedTagihan.Payment_Date__c || '';
            this.expiredDate = this.selectedTagihan.Expired_Date__c || '';
            this.paymentMethodDetails = this.selectedTagihan.Payment_Method_Details__c || '';
            
            console.log('Form populated with Tagihan ID:', this.tagihanId);
        } else {
            console.error('No selected tagihan or missing ID');
            this.showToast('Error', 'Cannot edit: Tagihan data is missing', 'error');
        }
    }

    // Close modal create/edit
    closeModal() {
        this.showModalNew = false;
        this.isEditMode = false;
        this.resetForm();
    }

    // Close modal detail
    closeDetailModal() {
        this.showModalDetail = false;
        this.selectedTagihan = null;
    }

    // Reset form
    resetForm() {
        this.tagihanId = '';
        this.customerId = '';
        this.paymentMethod = '';
        this.amount = '';
        this.status = 'Pending';
        this.paymentDate = '';
        this.expiredDate = '';
        this.paymentMethodDetails = '';
    }

    // Handle form input changes
    handleInputChange(event) {
        const fieldName = event.target.name;
        const value = event.target.value;
        
        switch(fieldName) {
            case 'customer':
                this.customerId = value;
                break;
            case 'paymentMethod':
                this.paymentMethod = value;
                break;
            case 'amount':
                this.amount = value;
                break;
            case 'status':
                this.status = value;
                break;
            case 'paymentDate':
                this.paymentDate = value;
                break;
            case 'expiredDate':
                this.expiredDate = value;
                break;
            case 'paymentMethodDetails':
                this.paymentMethodDetails = value;
                break;
        }
    }

    // Handle lookup field change
    handleLookupChange(event) {
        this.customerId = event.detail.recordId;
        console.log('Selected Account ID:', this.customerId);
    }

    // Create new tagihan
    createNewTagihan() {
        if (!this.validateForm()) return;

        this.isloading = true;

        const tagihanData = {
            Customer__c: this.customerId,
            Payment_Method__c: this.paymentMethod,
            Amount__c: parseFloat(this.amount),
            Status__c: this.status,
            Payment_Date__c: this.paymentDate,
            Expired_Date__c: this.expiredDate,
            Payment_Method_Details__c: this.paymentMethodDetails
        };

        createTagihan({ tagihanData: tagihanData })
            .then(result => {
                console.log('Tagihan created:', result);
                this.showToast('Success', 'Tagihan created successfully!', 'success');
                this.closeModal();
                this.fetchTagihanList();
            })
            .catch(error => {
                console.error('Error creating tagihan:', error);
                this.showToast('Error', 'Failed to create tagihan: ' + (error.body?.message || error.message), 'error');
            })
            .finally(() => {
                this.isloading = false;
            });
    }

    // Update existing tagihan
    updateTagihan() {
        if (!this.validateForm()) return;

        if (!this.tagihanId) {
            this.showToast('Error', 'Tagihan ID is missing', 'error');
            return;
        }

        this.isloading = true;

        const tagihanData = {
            Id: this.tagihanId,
            Customer__c: this.customerId,
            Payment_Method__c: this.paymentMethod,
            Amount__c: parseFloat(this.amount),
            Status__c: this.status,
            Payment_Date__c: this.paymentDate,
            Expired_Date__c: this.expiredDate,
            Payment_Method_Details__c: this.paymentMethodDetails
        };

        console.log('Updating tagihan with data:', JSON.stringify(tagihanData));

        updateTagihan({ tagihanData: tagihanData })
            .then(result => {
                console.log('Tagihan updated successfully:', result);
                this.showToast('Success', 'Tagihan updated successfully!', 'success');
                this.closeModal();
                this.fetchTagihanList();
            })
            .catch(error => {
                console.error('Error updating tagihan:', error);
                let errorMessage = 'Failed to update tagihan';
                
                if (error.body && error.body.message) {
                    errorMessage += ': ' + error.body.message;
                } else if (error.message) {
                    errorMessage += ': ' + error.message;
                }
                
                this.showToast('Error', errorMessage, 'error');
            })
            .finally(() => {
                this.isloading = false;
            });
    }

    // Validation form
    validateForm() {
        if (!this.customerId || !this.paymentMethod || !this.amount) {
            this.showToast('Error', 'Please fill all required fields (Customer, Payment Method, Amount)', 'error');
            return false;
        }

        if (this.amount <= 0) {
            this.showToast('Error', 'Amount must be greater than 0', 'error');
            return false;
        }

        return true;
    }

    getTableHeader() {
        this.tableHeader = fetchTableHeader();
    }

    // Fetch tagihan list
    fetchTagihanList() {
        this.isloading = true;
        getTagihanList()
            .then(result => {
                this.tagihanList = result.map(tagihan => ({
                    ...tagihan,
                    statusVariant: this.getStatusVariant(tagihan.Status__c)
                })) || [];
            })
            .catch(error => {
                console.error('Error fetching tagihan list:', error);
                this.showToast('Error', 'Failed to load tagihan data: ' + (error.body?.message || error.message), 'error');
            })
            .finally(() => {
                this.isloading = false;
            });
    }

    // Show toast message
    showToast(title, message, variant) {
        const event = new ShowToastEvent({
            title: title,
            message: message,
            variant: variant,
            duration: 3000
        });
        this.dispatchEvent(event);
    }

    // Get status badge variant
    getStatusVariant(status) {
        switch(status?.toLowerCase()) {
            case 'paid': return 'success';
            case 'pending': return 'warning';
            case 'failed': return 'error';
            default: return 'inverse';
        }
    }
}