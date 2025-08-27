({
    doInit: function(component, event, helper) {
        console.log('=== doInit called ===');
        helper.setTableHeaders(component);
        helper.loadLeads(component);
    },

    handleClick: function(component, event, helper) {
        var buttonName = event.getSource().get("v.name");
        console.log('Button clicked:', buttonName);

        if (buttonName === "buttonNew") {
            // Clear form and errors when opening create modal
            helper.clearCreateForm(component);
            component.set("v.showFormNew", true);
        } else if (buttonName === "buttonClose") {
            helper.clearCreateForm(component);
            component.set("v.showFormNew", false);
        } else if (buttonName === "buttonSave") {
            helper.handleSave(component);
        } else if (buttonName === "buttonCloseEdit") {
            helper.clearEditForm(component);
            component.set("v.showFormEdit", false);
        } else if (buttonName === "buttonCancelEdit") {
            helper.clearEditForm(component);
            component.set("v.showFormEdit", false);
        } else if (buttonName === "buttonUpdate") {
            helper.handleUpdate(component);
        }
    },

    handleRowClick: function(component, event, helper) {
        console.log('=== Row Clicked for Edit ===');
        
        // Get the parent tr element with data attributes
        var target = event.currentTarget;
        
        // Extract lead data from data attributes
        var leadData = {
            Id: target.getAttribute('data-lead-id'),
            FirstName: target.getAttribute('data-lead-firstname'),
            LastName: target.getAttribute('data-lead-lastname'),
            Company: target.getAttribute('data-lead-company'),
            Email: target.getAttribute('data-lead-email')
        };
        
        console.log('Selected Lead for Edit:', leadData);
        
        // Set selected lead and populate edit form
        component.set("v.selectedLead", leadData);
        component.set("v.editFirstName", leadData.FirstName || "");
        component.set("v.editLastName", leadData.LastName || "");
        component.set("v.editCompany", leadData.Company || "");
        component.set("v.editEmail", leadData.Email || "");
        
        // Clear any previous validation errors
        helper.clearEditForm(component);
        
        // Show edit modal
        component.set("v.showFormEdit", true);
    },

    handleDeleteClick: function(component, event, helper) {
        console.log('=== Delete Button Clicked ===');
        
        // Stop the event from bubbling up to the row click
        event.stopPropagation();
        
        // Get the parent tr element with data attributes
        var target = event.currentTarget;
        var parentRow = target.closest('tr[data-lead-id]');
        
        if (!parentRow) {
            console.error('Cannot find parent row with lead data');
            helper.showToast("Error", "Unable to identify lead for deletion", "error");
            return;
        }
        
        // Extract lead data from data attributes
        var leadData = {
            Id: parentRow.getAttribute('data-lead-id'),
            FirstName: parentRow.getAttribute('data-lead-firstname'),
            LastName: parentRow.getAttribute('data-lead-lastname'),
            Company: parentRow.getAttribute('data-lead-company'),
            Email: parentRow.getAttribute('data-lead-email')
        };
        
        console.log('Selected Lead for Delete:', leadData);
        
        // Call helper to delete lead directly
        helper.handleDelete(component, leadData);
    },

    handleScroll: function(component, event, helper) {
        var target = event.target;
        if (target.scrollTop + target.offsetHeight >= target.scrollHeight) {
            if (!component.get("v.isLoading")) {
                helper.loadMoreLeads(component);
            }
        }
    },

    validateLastName: function(component, event, helper) {
        var lastName = event.getSource().get("v.value");
        component.set("v.lastName", lastName);
        
        if (!lastName || lastName.trim() === "") {
            component.set("v.lastNameError", "Last Name is required");
        } else {
            component.set("v.lastNameError", "");
        }
    },

    validateEmail: function(component, event, helper) {
        var email = event.getSource().get("v.value");
        component.set("v.email", email);
        
        if (email && email.trim() !== "") {
            var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                component.set("v.emailError", "Please enter a valid email address");
            } else {
                component.set("v.emailError", "");
            }
        } else {
            component.set("v.emailError", "");
        }
    },

    validateEditLastName: function(component, event, helper) {
        var lastName = event.getSource().get("v.value");
        component.set("v.editLastName", lastName);
        
        if (!lastName || lastName.trim() === "") {
            component.set("v.editLastNameError", "Last Name is required");
        } else {
            component.set("v.editLastNameError", "");
        }
    },

    validateEditEmail: function(component, event, helper) {
        var email = event.getSource().get("v.value");
        component.set("v.editEmail", email);
        
        if (email && email.trim() !== "") {
            var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                component.set("v.editEmailError", "Please enter a valid email address");
            } else {
                component.set("v.editEmailError", "");
            }
        } else {
            component.set("v.editEmailError", "");
        }
    }
})