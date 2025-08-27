({
    loadPaymentData: function(component) {
        console.log('=== Loading Payment Data ===');
        component.set("v.isLoading", true);
        component.set("v.errorMessage", "");
        
        var action = component.get("c.getPaymentDataFromNgrok");
        
        action.setCallback(this, function(response) {
            var state = response.getState();
            console.log('Response State:', state);
            component.set("v.isLoading", false);
            
            if (state === "SUCCESS") {
                var result = response.getReturnValue();
                console.log('✓ Payment data loaded successfully');
                console.log('Total records:', result.length);
                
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
                console.error('❌ Error loading payment data');
                var errors = response.getError();
                var message = 'Failed to load payment data';
                if (errors && Array.isArray(errors) && errors.length > 0) {
                    message = errors[0].message;
                }
                component.set("v.errorMessage", message);
                console.error('Error details:', message);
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
            
            component.set("v.paymentList", paginatedData);
            console.log('Page:', currentPage, 'Records:', startIndex + 1, 'to', Math.min(endIndex, allData.length));
        } else {
            component.set("v.paymentList", []);
        }
    },

    showPaymentDetail: function(component, paymentId) {
        console.log('=== Showing Payment Detail for ID:', paymentId);
        
        // Find payment in current data first
        var allData = component.get("v.allData");
        var selectedPayment = null;
        
        for (var i = 0; i < allData.length; i++) {
            if (allData[i].id == paymentId) {
                selectedPayment = allData[i];
                break;
            }
        }
        
        if (selectedPayment) {
            component.set("v.selectedPayment", selectedPayment);
            component.set("v.showModal", true);
            
            // Load additional detail from server
            this.loadPaymentDetail(component, paymentId);
        } else {
            console.error('Payment not found in current data');
        }
    },

    loadPaymentDetail: function(component, paymentId) {
        console.log('=== Loading Payment Detail from Server ===');
        component.set("v.loadingDetail", true);
        
        var action = component.get("c.getPaymentById");
        action.setParams({
            "paymentId": paymentId
        });
        
        action.setCallback(this, function(response) {
            var state = response.getState();
            component.set("v.loadingDetail", false);
            
            if (state === "SUCCESS") {
                var result = response.getReturnValue();
                console.log('✓ Payment detail loaded:', result);
                
                if (result && !result.error) {
                    component.set("v.selectedPayment", result);
                } else {
                    console.warn('No additional details available from server');
                }
                
            } else if (state === "ERROR") {
                console.error('❌ Error loading payment detail');
                var errors = response.getError();
                if (errors && Array.isArray(errors) && errors.length > 0) {
                    console.error('Error details:', errors[0].message);
                }
            }
        });
        
        $A.enqueueAction(action);
    },

    validateAndCreatePayment: function(component) {
        console.log('=== Validating and Creating Payment ===');
        
        var newPayment = component.get("v.newPayment");
        
        // Validate required fields - hapus validasi opportunityId dan accountId
        if (!newPayment.amount || !newPayment.customerName || !newPayment.customerEmail) {
            this.showToast('Error', 'Please fill in all required fields (Amount, Customer Name, Customer Email)', 'error');
            return;
        }
        
        // Validate email format
        var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(newPayment.customerEmail)) {
            this.showToast('Error', 'Please enter a valid email address', 'error');
            return;
        }
        
        // Validate amount - pastikan bisa dikonversi ke number
        var amountNum = parseFloat(newPayment.amount.toString().replace(/[^\d.-]/g, ''));
        if (isNaN(amountNum) || amountNum <= 0) {
            this.showToast('Error', 'Please enter a valid amount greater than 0', 'error');
            return;
        }
        
        this.createPayment(component, newPayment);
    },

    createPayment: function(component, paymentData) {
        console.log('=== Creating New Payment ===');
        component.set("v.isCreating", true);
        
        // Convert amount to number
        var amountNum = parseFloat(paymentData.amount.toString().replace(/[^\d.-]/g, ''));
        
        var action = component.get("c.createNewPayment");
        action.setParams({
            "amount": amountNum,
            "paymentStatus": paymentData.status || 'pending',
            "paymentMethod": paymentData.paymentMethod || '',
            "description": paymentData.description || '',
            "customerName": paymentData.customerName,
            "customerEmail": paymentData.customerEmail,
            "customerPhone": paymentData.customerPhone || ''
        });
        
        action.setCallback(this, function(response) {
            var state = response.getState();
            component.set("v.isCreating", false);
            
            if (state === "SUCCESS") {
                var result = response.getReturnValue();
                console.log('✓ Payment created successfully:', result);
                
                this.showToast('Success', 'Payment created successfully!', 'success');
                component.set("v.showNewPaymentModal", false);
                
                // Refresh the payment list
                this.loadPaymentData(component);
                
            } else if (state === "ERROR") {
                console.error('❌ Error creating payment');
                var errors = response.getError();
                var message = 'Failed to create payment';
                if (errors && Array.isArray(errors) && errors.length > 0) {
                    message = errors[0].message;
                }
                this.showToast('Error', message, 'error');
                console.error('Error details:', message);
            }
        });
        
        $A.enqueueAction(action);
    },

    showToast: function(title, message, type) {
        var toastEvent = $A.get("e.force:showToast");
        if (toastEvent) {
            toastEvent.setParams({
                title: title,
                message: message,
                type: type,
                duration: 3000
            });
            toastEvent.fire();
        } else {
            // Fallback for environments without toast
            alert(title + ': ' + message);
        }
    }
})