({
    doInit: function(component, event, helper) {
        console.log('TagihanAura - doInit called');
        helper.loadTagihan(component);
    },
    
    handlePrevious: function(component, event, helper) {
        console.log('=== Previous Button Clicked ===');
        var currentPage = component.get("v.currentPage");
        if (currentPage > 1) {
            component.set("v.currentPage", currentPage - 1);
            helper.paginateData(component);
        }
    },
    
    handleNext: function(component, event, helper) {
        console.log('=== Next Button Clicked ===');
        var currentPage = component.get("v.currentPage");
        var totalPages = component.get("v.totalPages");
        if (currentPage < totalPages) {
            component.set("v.currentPage", currentPage + 1);
            helper.paginateData(component);
        }
    },
    
    handleRowClick: function(component, event, helper) {
        console.log('=== Row Clicked ===');
        
        var target = event.currentTarget;
        var index = parseInt(target.getAttribute('data-index'));
        var tagihanList = component.get("v.tagihanList");
        var selectedTagihan = tagihanList[index];
        
        console.log('Selected Tagihan:', selectedTagihan.Name);
        
        // Set selected tagihan and populate edit form
        component.set("v.selectedTagihan", selectedTagihan);
        component.set("v.editPaymentMethod", selectedTagihan.Payment_Method__c);
        component.set("v.editAmount", selectedTagihan.Amount__c);
        component.set("v.editStatus", selectedTagihan.Status__c);
        
        // Show modal and set select values
        component.set("v.showEditModal", true);
        
        // Set select values after modal is shown
        setTimeout(function() {
            helper.setSelectValues(component);
        }, 100);
    },
    
    handleCloseModal: function(component, event, helper) {
        console.log('=== Close Modal ===');
        component.set("v.showEditModal", false);
        component.set("v.selectedTagihan", null);
        component.set("v.isSaving", false);
    },
    
    handlePaymentMethodChange: function(component, event, helper) {
        var selectedValue = event.target.value;
        component.set("v.editPaymentMethod", selectedValue);
        console.log('Payment Method changed to:', selectedValue);
    },
    
    handleAmountChange: function(component, event, helper) {
        var selectedValue = event.getSource().get("v.value");
        component.set("v.editAmount", selectedValue);
        console.log('Amount changed to:', selectedValue);
    },
    
    handleStatusChange: function(component, event, helper) {
        var selectedValue = event.target.value;
        component.set("v.editStatus", selectedValue);
        console.log('Status changed to:', selectedValue);
    },
    
    handleSave: function(component, event, helper) {
        console.log('=== Save Button Clicked ===');
        helper.saveTagihan(component);
    }
})