({
    setTableHeaders: function(component) {
        var headers = [
            { columnLabel: "First Name" },
            { columnLabel: "Last Name" },
            { columnLabel: "Email" },
            { columnLabel: "Company" }
        ];
        component.set("v.tableHeaders", headers);
    },

    checkLeadCount: function(component) {
        var action = component.get("c.getLeadCount");
        
        action.setCallback(this, function(response) {
            var state = response.getState();
            if (state === "SUCCESS") {
                var count = response.getReturnValue();
                console.log('Total leads in database:', count);
            }
        });
        
        $A.enqueueAction(action);
    },

    loadLeads: function(component) {
        console.log('=== Loading Leads ===');
        component.set("v.isLoading", true);
        
        var action = component.get("c.getLeadsWithPagination");
        action.setParams({
            pageSize: component.get("v.pageSize"),
            offset: component.get("v.offset")
        });
        
        action.setCallback(this, function(response) {
            var state = response.getState();
            console.log('Load leads response state:', state);
            
            component.set("v.isLoading", false);
            
            if (state === "SUCCESS") {
                var result = response.getReturnValue();
                console.log('Lead data received:', result);
                
                component.set("v.leads", result.records);
                component.set("v.hasMore", result.hasMore);
                
                console.log('Current leads count:', result.records.length);
                console.log('Has more data:', result.hasMore);
                
            } else if (state === "ERROR") {
                console.error('Error loading leads:', response.getError());
                var errors = response.getError();
                var message = 'Unknown error';
                if (errors && Array.isArray(errors) && errors.length > 0) {
                    message = errors[0].message;
                }
                this.showToast("Error", "Failed to load leads: " + message, "error");
            }
        });
        
        $A.enqueueAction(action);
    },

    loadMoreLeads: function(component) {
        if (!component.get("v.hasMore")) {
            console.log('No more data to load');
            return;
        }

        console.log('=== Loading More Leads ===');
        component.set("v.isLoading", true);
        
        var action = component.get("c.getLeadsWithPagination");
        var currentOffset = component.get("v.offset");
        var pageSize = component.get("v.pageSize");
        var newOffset = currentOffset + pageSize;
        
        action.setParams({
            pageSize: pageSize,
            offset: newOffset
        });
        
        action.setCallback(this, function(response) {
            var state = response.getState();
            component.set("v.isLoading", false);
            
            if (state === "SUCCESS") {
                var result = response.getReturnValue();
                var currentLeads = component.get("v.leads");
                var newLeads = currentLeads.concat(result.records);
                
                component.set("v.leads", newLeads);
                component.set("v.offset", newOffset);
                component.set("v.hasMore", result.hasMore);
                
                console.log('Loaded additional leads:', result.records.length);
                console.log('Total leads now:', newLeads.length);
                
            } else if (state === "ERROR") {
                console.error('Error loading more leads:', response.getError());
            }
        });
        
        $A.enqueueAction(action);
    },

    clearCreateForm: function(component) {
        console.log('Clearing create form...');
        component.set("v.firstName", "");
        component.set("v.lastName", "");
        component.set("v.company", "");
        component.set("v.email", "");
        component.set("v.emailError", "");
        component.set("v.lastNameError", "");
    },

    clearEditForm: function(component) {
        console.log('Clearing edit form...');
        component.set("v.editEmailError", "");
        component.set("v.editLastNameError", "");
        component.set("v.isSaving", false);
    },

    validateCreateForm: function(component) {
        var isValid = true;
        var lastName = component.get("v.lastName");
        var email = component.get("v.email");

        console.log('Validating create form...');

        // Validate Last Name (Required)
        if (!lastName || lastName.trim() === "") {
            component.set("v.lastNameError", "Last Name is required");
            isValid = false;
        } else {
            component.set("v.lastNameError", "");
        }

        // Validate Email format if provided
        if (email && email.trim() !== "") {
            var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                component.set("v.emailError", "Please enter a valid email address");
                isValid = false;
            } else {
                component.set("v.emailError", "");
            }
        } else {
            component.set("v.emailError", "");
        }

        return isValid;
    },

    validateEditForm: function(component) {
        var isValid = true;
        var lastName = component.get("v.editLastName");
        var email = component.get("v.editEmail");

        console.log('Validating edit form...');

        // Validate Last Name (Required)
        if (!lastName || lastName.trim() === "") {
            component.set("v.editLastNameError", "Last Name is required");
            isValid = false;
        } else {
            component.set("v.editLastNameError", "");
        }

        // Validate Email format if provided
        if (email && email.trim() !== "") {
            var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                component.set("v.editEmailError", "Please enter a valid email address");
                isValid = false;
            } else {
                component.set("v.editEmailError", "");
            }
        } else {
            component.set("v.editEmailError", "");
        }

        return isValid;
    },

    handleSave: function(component) {
        console.log('=== Saving Lead ===');
        
        // Validate form
        var isValid = this.validateCreateForm(component);
        
        if (!isValid) {
            console.log('Create form validation failed');
            return;
        }

        var firstName = component.get("v.firstName");
        var lastName = component.get("v.lastName");
        var company = component.get("v.company");
        var email = component.get("v.email");

        var action = component.get("c.createLead");
        action.setParams({
            firstName: firstName,
            lastName: lastName,
            company: company,
            email: email
        });

        action.setCallback(this, function(response) {
            var state = response.getState();
            
            if (state === "SUCCESS") {
                console.log('✓ Lead created successfully');
                this.showToast("Success", "Lead created successfully!", "success");
                
                // Close modal and clear form
                component.set("v.showFormNew", false);
                this.clearCreateForm(component);
                
                // Refresh data
                this.refreshLeads(component);
                
            } else if (state === "ERROR") {
                console.error('❌ Error creating lead');
                var errors = response.getError();
                var message = 'Unknown error';
                if (errors && Array.isArray(errors) && errors.length > 0) {
                    message = errors[0].message;
                }
                this.showToast("Error", "Failed to create lead: " + message, "error");
            }
        });

        $A.enqueueAction(action);
    },

    handleUpdate: function(component) {
        console.log('=== Updating Lead ===');
        
        // Validate form
        var isValid = this.validateEditForm(component);
        
        if (!isValid) {
            console.log('Edit form validation failed');
            return;
        }

        component.set("v.isSaving", true);

        var selectedLead = component.get("v.selectedLead");
        var firstName = component.get("v.editFirstName");
        var lastName = component.get("v.editLastName");
        var company = component.get("v.editCompany");
        var email = component.get("v.editEmail");

        var action = component.get("c.updateLead");
        action.setParams({
            leadId: selectedLead.Id,
            firstName: firstName,
            lastName: lastName,
            company: company,
            email: email
        });

        action.setCallback(this, function(response) {
            var state = response.getState();
            component.set("v.isSaving", false);
            
            if (state === "SUCCESS") {
                console.log('✓ Lead updated successfully');
                this.showToast("Success", "Lead updated successfully!", "success");
                
                // Close modal and clear form
                component.set("v.showFormEdit", false);
                component.set("v.selectedLead", null);
                this.clearEditForm(component);
                
                // Refresh data
                this.refreshLeads(component);
                
            } else if (state === "ERROR") {
                console.error('❌ Error updating lead');
                var errors = response.getError();
                var message = 'Unknown error';
                if (errors && Array.isArray(errors) && errors.length > 0) {
                    message = errors[0].message;
                }
                this.showToast("Error", "Failed to update lead: " + message, "error");
            }
        });

        $A.enqueueAction(action);
    },

    handleDelete: function(component, selectedLead) {
        console.log('=== Deleting Lead ===');
        console.log('Lead to delete:', selectedLead.FirstName + ' ' + selectedLead.LastName);
        console.log('Lead ID:', selectedLead.Id);
        
        // Set deleting state
        component.set("v.isDeleting", true);

        var action = component.get("c.deleteLead");
        action.setParams({
            leadId: selectedLead.Id
        });

        action.setCallback(this, function(response) {
            var state = response.getState();
            component.set("v.isDeleting", false);
            
            if (state === "SUCCESS") {
                console.log('✓ Lead deleted successfully');
                var leadName = (selectedLead.FirstName ? selectedLead.FirstName + ' ' : '') + selectedLead.LastName;
                this.showToast("Success", "Lead '" + leadName + "' has been deleted successfully!", "success");
                
                // Refresh data
                this.refreshLeads(component);
                
            } else if (state === "ERROR") {
                console.error('❌ Error deleting lead');
                var errors = response.getError();
                var message = 'Unknown error';
                if (errors && Array.isArray(errors) && errors.length > 0) {
                    message = errors[0].message;
                }
                this.showToast("Error", "Failed to delete lead: " + message, "error");
            }
        });

        $A.enqueueAction(action);
    },

    refreshLeads: function(component) {
        console.log('=== Refreshing Leads ===');
        
        // Reset pagination
        component.set("v.offset", 0);
        component.set("v.hasMore", true);
        
        // Reload leads
        this.loadLeads(component);
    },

    showToast: function(title, message, type) {
        console.log('Showing toast:', type, title, message);
        var toastEvent = $A.get("e.force:showToast");
        if (toastEvent) {
            toastEvent.setParams({
                title: title,
                message: message,
                type: type,
                duration: 3000
            });
            toastEvent.fire();
        }
    }
})