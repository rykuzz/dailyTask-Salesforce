({
    loadTagihan: function(component) {
        console.log('=== Loading Tagihan Data ===');
        
        component.set("v.isLoading", true);
        
        var action = component.get("c.getTagihanList");
        
        action.setCallback(this, function(response) {
            var state = response.getState();
            console.log('Response State:', state);
            
            component.set("v.isLoading", false);
            
            if (state === "SUCCESS") {
                var result = response.getReturnValue();
                console.log('✓ Tagihan data loaded successfully');
                console.log('Total records from server:', result.length);
                
                // Store all data for pagination
                component.set("v.allData", result);
                component.set("v.totalRecords", result.length);
                
                // Calculate total pages
                var pageSize = component.get("v.pageSize");
                var totalPages = Math.ceil(result.length / pageSize);
                component.set("v.totalPages", totalPages);
                
                // Load first page
                this.paginateData(component);
                
            } else if (state === "ERROR") {
                console.error('❌ Error loading tagihan data');
                var errors = response.getError();
                var message = 'Unknown error';
                if (errors && Array.isArray(errors) && errors.length > 0) {
                    message = errors[0].message;
                }
                console.error('Failed to load data:', message);
            }
        });
        
        $A.enqueueAction(action);
    },
    
    paginateData: function(component) {
        console.log('=== Paginating Data ===');
        
        var allData = component.get("v.allData");
        var currentPage = component.get("v.currentPage");
        var pageSize = component.get("v.pageSize");
        
        if (allData && allData.length > 0) {
            var startIndex = (currentPage - 1) * pageSize;
            var endIndex = startIndex + pageSize;
            
            var paginatedData = allData.slice(startIndex, endIndex);
            component.set("v.tagihanList", paginatedData);
            
            console.log('Showing page:', currentPage, 'Records:', startIndex + 1, 'to', Math.min(endIndex, allData.length));
        }
    },
    
    setSelectValues: function(component) {
        var paymentMethod = component.get("v.editPaymentMethod");
        var status = component.get("v.editStatus");
        
        // Set Payment Method select value
        var paymentMethodSelect = component.find("paymentMethodSelect");
        if (paymentMethodSelect) {
            paymentMethodSelect.getElement().value = paymentMethod;
        }
        
        // Set Status select value
        var statusSelect = component.find("statusSelect");
        if (statusSelect) {
            statusSelect.getElement().value = status;
        }
        
        console.log('Set select values - PaymentMethod:', paymentMethod, 'Status:', status);
    },
    
    saveTagihan: function(component) {
        console.log('=== Saving Tagihan ===');
        
        component.set("v.isSaving", true);
        
        var selectedTagihan = component.get("v.selectedTagihan");
        var paymentMethod = component.get("v.editPaymentMethod");
        var amount = component.get("v.editAmount");
        var status = component.get("v.editStatus");
        
        console.log('Save data:', {
            id: selectedTagihan.Id,
            paymentMethod: paymentMethod,
            amount: amount,
            status: status
        });
        
        var action = component.get("c.updateTagihan");
        action.setParams({
            tagihanId: selectedTagihan.Id,
            paymentMethod: paymentMethod,
            amount: amount,
            status: status
        });
        
        action.setCallback(this, function(response) {
            var state = response.getState();
            
            component.set("v.isSaving", false);
            
            if (state === "SUCCESS") {
                var result = response.getReturnValue();
                console.log('✓ Save result:', result);
                
                // Close modal and reload data
                component.set("v.showEditModal", false);
                component.set("v.selectedTagihan", null);
                this.loadTagihan(component);
                
            } else if (state === "ERROR") {
                console.error('❌ Error saving tagihan');
                var errors = response.getError();
                var message = 'Unknown error';
                if (errors && Array.isArray(errors) && errors.length > 0) {
                    message = errors[0].message;
                }
                console.error('Failed to save:', message);
            }
        });
        
        $A.enqueueAction(action);
    }
})