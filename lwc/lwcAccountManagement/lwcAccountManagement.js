import { LightningElement, track, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';
import getAccountCount from '@salesforce/apex/lwcAccountManagement.getAccountCount';
import createAccount from '@salesforce/apex/lwcAccountManagement.createAccount';


export default class LwcAccountManagement extends LightningElement {
    
    @track isLoading = false;
    @track showModal = false;
    @track accountCount = 0;

    
    // Form data
    @track accountName = '';
    @track accountType = '';
    @track industry = '';
    @track phone = '';
    @track website = '';
    
    // Account Type options
    typeOptions = [
        { label: 'Customer - Direct', value: 'Customer - Direct' },
        { label: 'Customer - Channel', value: 'Customer - Channel' },
        { label: 'Channel Partner / Reseller', value: 'Channel Partner / Reseller' },
        { label: 'Installation Partner', value: 'Installation Partner' },
        { label: 'Technology Partner', value: 'Technology Partner' },
        { label: 'Other', value: 'Other' }
    ];
    
    // Industry options
    industryOptions = [
        { label: 'Agriculture', value: 'Agriculture' },
        { label: 'Apparel', value: 'Apparel' },
        { label: 'Banking', value: 'Banking' },
        { label: 'Biotechnology', value: 'Biotechnology' },
        { label: 'Chemicals', value: 'Chemicals' },
        { label: 'Communications', value: 'Communications' },
        { label: 'Construction', value: 'Construction' },
        { label: 'Consulting', value: 'Consulting' },
        { label: 'Education', value: 'Education' },
        { label: 'Electronics', value: 'Electronics' },
        { label: 'Energy', value: 'Energy' },
        { label: 'Engineering', value: 'Engineering' },
        { label: 'Entertainment', value: 'Entertainment' },
        { label: 'Environmental', value: 'Environmental' },
        { label: 'Finance', value: 'Finance' },
        { label: 'Food & Beverage', value: 'Food & Beverage' },
        { label: 'Government', value: 'Government' },
        { label: 'Healthcare', value: 'Healthcare' },
        { label: 'Hospitality', value: 'Hospitality' },
        { label: 'Insurance', value: 'Insurance' },
        { label: 'Machinery', value: 'Machinery' },
        { label: 'Manufacturing', value: 'Manufacturing' },
        { label: 'Media', value: 'Media' },
        { label: 'Not For Profit', value: 'Not For Profit' },
        { label: 'Recreation', value: 'Recreation' },
        { label: 'Retail', value: 'Retail' },
        { label: 'Shipping', value: 'Shipping' },
        { label: 'Technology', value: 'Technology' },
        { label: 'Telecommunications', value: 'Telecommunications' },
        { label: 'Transportation', value: 'Transportation' },
        { label: 'Utilities', value: 'Utilities' },
        { label: 'Other', value: 'Other' }
    ];
    
    // Wire to get account count
    wiredAccountCount;
    @wire(getAccountCount)
    wiredGetAccountCount(result) {
        this.wiredAccountCount = result;
        if (result.data) {
            this.accountCount = result.data;
        } else if (result.error) {
            console.error('Error fetching account count:', result.error);
            this.showToast('Error', 'Failed to load account count', 'error');
        }
    }
    


    
    // Handle button clicks
    handleClick(event) {
        const buttonName = event.target.name;
        if (buttonName === 'newAccount') {
            this.openModal();
        }
    }
    
    // Open modal
    openModal() {
        this.showModal = true;
        this.resetForm();
    }
    
    // Close modal
    closeModal() {
        this.showModal = false;
    }
    
    // Reset form
    resetForm() {
        this.accountName = '';
        this.accountType = '';
        this.industry = '';
        this.phone = '';
        this.website = '';
    }
    
    // Handle form input changes
    handleInputChange(event) {
        const fieldName = event.target.name;
        const value = event.target.value;
        
        switch(fieldName) {
            case 'accountName':
                this.accountName = value;
                break;
            case 'accountType':
                this.accountType = value;
                break;
            case 'industry':
                this.industry = value;
                break;
            case 'phone':
                this.phone = value;
                break;
            case 'website':
                this.website = value;
                break;
        }
    }
    
    // Create new account
    createNewAccount() {
        // Validation
        if (!this.accountName) {
            this.showToast('Error', 'Account Name is required', 'error');
            return;
        }
        
        this.isLoading = true;
        
        // Prepare account data
        const accountData = {
            Name: this.accountName,
            Type: this.accountType,
            Industry: this.industry,
            Phone: this.phone,
            Website: this.website
        };
        
        createAccount({ accountData: accountData })
            .then(result => {
                console.log('Account created:', result);
                this.showToast('Success', 'Account created successfully!', 'success');
                this.closeModal();
                
                // Refresh data
                return Promise.all([
                    refreshApex(this.wiredAccountCount),
                    refreshApex(this.wiredRecentAccounts)
                ]);
            })
            .catch(error => {
                console.error('Error creating account:', error);
                this.showToast('Error', 'Failed to create account: ' + (error.body?.message || error.message), 'error');
            })
            .finally(() => {
                this.isLoading = false;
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
}