({
    doInit: function(component, event, helper) {
        console.log('PaymentAura - Component initialized');
        helper.loadPaymentData(component);
    },

    refreshData: function(component, event, helper) {
        console.log('PaymentAura - Refreshing data');
        component.set("v.currentPage", 1);
        helper.loadPaymentData(component);
    },

    handlePrevious: function(component, event, helper) {
        var currentPage = component.get("v.currentPage");
        if (currentPage > 1) {
            component.set("v.currentPage", currentPage - 1);
            helper.paginateData(component);
        }
    },

    handleNext: function(component, event, helper) {
        var currentPage = component.get("v.currentPage");
        var totalPages = component.get("v.totalPages");
        if (currentPage < totalPages) {
            component.set("v.currentPage", currentPage + 1);
            helper.paginateData(component);
        }
    },

    handleRowClick: function(component, event, helper) {
        var paymentId = event.currentTarget.dataset.paymentId;
        console.log('Row clicked - Payment ID:', paymentId);
        
        if (paymentId) {
            helper.showPaymentDetail(component, paymentId);
        }
    },

    closeModal: function(component, event, helper) {
        component.set("v.showModal", false);
        component.set("v.selectedPayment", {});
        component.set("v.loadingDetail", false);
    },

    refreshPaymentDetail: function(component, event, helper) {
        var paymentId = component.get("v.selectedPayment.id");
        if (paymentId) {
            helper.loadPaymentDetail(component, paymentId);
        }
    },

    // New Payment Modal handlers
    openNewPaymentModal: function(component, event, helper) {
        component.set("v.showNewPaymentModal", true);
        // Reset form - hapus opportunityId, accountId, currency
        component.set("v.newPayment", {
            'amount': '',
            'status': 'pending',
            'paymentMethod': '',
            'description': '',
            'customerName': '',
            'customerEmail': '',
            'customerPhone': ''
        });
    },

    closeNewPaymentModal: function(component, event, helper) {
        component.set("v.showNewPaymentModal", false);
        component.set("v.isCreating", false);
    },

    createNewPayment: function(component, event, helper) {
        helper.validateAndCreatePayment(component);
    }
})