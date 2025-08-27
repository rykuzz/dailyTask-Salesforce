import { LightningElement, track, wire } from 'lwc';
import { refreshApex } from '@salesforce/apex';
import getTagihanCount from '@salesforce/apex/lwcTagihanCounterController.getTagihanCount';
import getTagihanCountByStatus from '@salesforce/apex/lwcTagihanCounterController.getTagihanCountByStatus';

export default class LwcTagihanCounter extends LightningElement {
    
    @track totalTagihan = 0;
    @track statusCounts = [];
    @track isLoading = false;

    // Wire to get total tagihan count
    wiredTagihanCount;
    @wire(getTagihanCount)
    wiredGetTagihanCount(result) {
        this.wiredTagihanCount = result;
        if (result.data) {
            this.totalTagihan = result.data;
        } else if (result.error) {
            console.error('Error fetching tagihan count:', result.error);
        }
    }

    // Wire to get tagihan count by status
    wiredStatusCounts;
    @wire(getTagihanCountByStatus)
    wiredGetTagihanCountByStatus(result) {
        this.wiredStatusCounts = result;
        if (result.data) {
            this.statusCounts = result.data.map(item => ({
                ...item,
                variant: this.getStatusVariant(item.status)
            }));
        } else if (result.error) {
            console.error('Error fetching status counts:', result.error);
        }
    }

    // Refresh data
    handleRefresh() {
        this.isLoading = true;
        Promise.all([
            refreshApex(this.wiredTagihanCount),
            refreshApex(this.wiredStatusCounts)
        ]).finally(() => {
            this.isLoading = false;
        });
    }

    // Get status badge variant
    getStatusVariant(status) {
        switch(status?.toLowerCase()) {
            case 'paid': return 'success';
            case 'pending': return 'warning';
            case 'failed': return 'error';
            case 'cancelled': return 'inverse';
            default: return 'base';
        }
    }
}