public with sharing class BootcampSalesforceLeadsController {
    
    @AuraEnabled
    public static PaginationWrapper getLeadsWithPagination(Integer pageSize, Integer offset) {
        try {
            List<Lead> leads = [SELECT Id, FirstName, LastName, Email, Company 
                               FROM Lead 
                               ORDER BY CreatedDate DESC 
                               LIMIT :pageSize 
                               OFFSET :offset];
            
            Integer totalCount = [SELECT COUNT() FROM Lead];
            Boolean hasMore = (offset + pageSize) < totalCount;
            
            PaginationWrapper wrapper = new PaginationWrapper();
            wrapper.records = leads;
            wrapper.hasMore = hasMore;
            
            return wrapper;
        } catch (Exception e) {
            throw new AuraHandledException('Error loading leads: ' + e.getMessage());
        }
    }
    
    @AuraEnabled
    public static String createLead(String firstName, String lastName, String company, String email) {
        try {
            // Validation
            if (String.isBlank(lastName)) {
                throw new AuraHandledException('Last Name is required');
            }
            
            Lead newLead = new Lead();
            newLead.FirstName = String.isBlank(firstName) ? null : firstName.trim();
            newLead.LastName = lastName.trim();
            newLead.Company = String.isBlank(company) ? 'No Company' : company.trim();
            newLead.Email = String.isBlank(email) ? null : email.trim();
            
            insert newLead;
            
            return 'SUCCESS';
        } catch (Exception e) {
            throw new AuraHandledException('Error creating lead: ' + e.getMessage());
        }
    }

    @AuraEnabled
    public static String updateLead(String leadId, String firstName, String lastName, String company, String email) {
        try {
            if (String.isBlank(leadId) || String.isBlank(lastName)) {
                throw new AuraHandledException('Lead ID and Last Name are required');
            }
            
            Lead lead = [SELECT Id FROM Lead WHERE Id = :leadId LIMIT 1];
            lead.FirstName = String.isBlank(firstName) ? null : firstName.trim();
            lead.LastName = lastName.trim();
            lead.Company = String.isBlank(company) ? 'No Company' : company.trim();
            lead.Email = String.isBlank(email) ? null : email.trim();
            
            update lead;
            
            return 'SUCCESS';
        } catch (Exception e) {
            throw new AuraHandledException('Error updating lead: ' + e.getMessage());
        }
    }

    @AuraEnabled
    public static String deleteLead(String leadId) {
        System.debug('=== deleteLead called ===');
        System.debug('Lead ID to delete: ' + leadId);
        
        try {
            if (String.isBlank(leadId)) {
                throw new AuraHandledException('Lead ID is required');
            }
            
            // Get lead info before deletion for logging
            Lead leadToDelete = [SELECT Id, FirstName, LastName FROM Lead WHERE Id = :leadId LIMIT 1];
            System.debug('Deleting lead: ' + leadToDelete.FirstName + ' ' + leadToDelete.LastName);
            
            delete leadToDelete;
            
            System.debug('✓ Lead deleted successfully: ' + leadId);
            return 'SUCCESS';
            
        } catch (Exception e) {
            System.debug(LoggingLevel.ERROR, 'Error deleting lead: ' + e.getMessage());
            throw new AuraHandledException('Error deleting lead: ' + e.getMessage());
        }
    }
    
    // Debug method to check if there are any leads
    @AuraEnabled
    public static Integer getLeadCount() {
        return [SELECT COUNT() FROM Lead];
    }
    
    // Wrapper class for pagination
    public class PaginationWrapper {
        @AuraEnabled public List<Lead> records { get; set; }
        @AuraEnabled public Boolean hasMore { get; set; }
        
        public PaginationWrapper() {
            this.records = new List<Lead>();
            this.hasMore = false;
        }
    }
}