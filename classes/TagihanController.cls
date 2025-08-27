public with sharing class TagihanController {
    
    @AuraEnabled
    public static List<Tagihan__c> getTagihanList() {
        System.debug('=== TagihanController.getTagihanList called ===');
        
        try {
            List<Tagihan__c> tagihanList = [
                SELECT Id, Name, Customer__r.Name, Payment_Method__c, Amount__c, Status__c, External_Id__c
                FROM Tagihan__c
                WHERE Customer__c != null
                ORDER BY CreatedDate DESC
                LIMIT 100
            ];
            
            System.debug('Successfully retrieved ' + tagihanList.size() + ' tagihan records');
            return tagihanList;
            
        } catch (Exception e) {
            System.debug(LoggingLevel.ERROR, 'Error retrieving tagihan: ' + e.getMessage());
            throw new AuraHandledException('Error retrieving tagihan: ' + e.getMessage());
        }
    }
    
    @AuraEnabled
    public static PaginationWrapper getTagihanListWithPagination(Integer pageSize, Integer offset) {
        System.debug('=== TagihanController.getTagihanListWithPagination called ===');
        System.debug('PageSize: ' + pageSize + ', Offset: ' + offset);
        
        try {
            // Get total count
            Integer totalCount = [
                SELECT COUNT() 
                FROM Tagihan__c 
                WHERE Customer__c != null
            ];
            
            // Get paginated records
            List<Tagihan__c> tagihanList = [
                SELECT Id, Name, Customer__r.Name, Payment_Method__c, Amount__c, Status__c, External_Id__c
                FROM Tagihan__c
                WHERE Customer__c != null
                ORDER BY CreatedDate DESC
                LIMIT :pageSize
                OFFSET :offset
            ];
            
            System.debug('Successfully retrieved ' + tagihanList.size() + ' tagihan records');
            System.debug('Total count: ' + totalCount);
            
            PaginationWrapper wrapper = new PaginationWrapper();
            wrapper.records = tagihanList;
            wrapper.totalCount = totalCount;
            
            return wrapper;
            
        } catch (Exception e) {
            System.debug(LoggingLevel.ERROR, 'Error retrieving paginated tagihan: ' + e.getMessage());
            throw new AuraHandledException('Error retrieving paginated tagihan: ' + e.getMessage());
        }
    }
    
    @AuraEnabled
    public static String updateTagihan(String tagihanId, String paymentMethod, Decimal amount, String status) {
        System.debug('=== TagihanController.updateTagihan called ===');
        System.debug('Updating Tagihan ID: ' + tagihanId);
        System.debug('New values - PaymentMethod: ' + paymentMethod + ', Amount: ' + amount + ', Status: ' + status);
        
        try {
            // Get existing record
            Tagihan__c existingTagihan = [
                SELECT Id, Name, Customer__r.Name, Payment_Method__c, Amount__c, Status__c, External_Id__c,
                       Payment_Date__c, Expired_Date__c, Payment_Method_Details__c
                FROM Tagihan__c 
                WHERE Id = :tagihanId 
                LIMIT 1
            ];
            
            // Store old values for logging
            String oldPaymentMethod = existingTagihan.Payment_Method__c;
            Decimal oldAmount = existingTagihan.Amount__c;
            String oldStatus = existingTagihan.Status__c;
            
            // Update fields
            existingTagihan.Payment_Method__c = paymentMethod;
            existingTagihan.Amount__c = amount;
            existingTagihan.Status__c = status;
            
            // Update in Salesforce
            update existingTagihan;
            System.debug('✓ Successfully updated tagihan in Salesforce');
            
            // Log changes
            System.debug('Changes: PaymentMethod(' + oldPaymentMethod + '->' + paymentMethod + 
                        '), Amount(' + oldAmount + '->' + amount + 
                        '), Status(' + oldStatus + '->' + status + ')');
            
            // Sync with API if External_Id exists
            if (String.isNotBlank(existingTagihan.External_Id__c)) {
                try {
                    System.debug('Syncing with PaymentGatewayService...');
                    Map<String, Object> apiResult = PaymentGatewayService.updatePayment(existingTagihan);
                    System.debug('API sync result: ' + JSON.serialize(apiResult));
                    
                    Boolean apiSuccess = (Boolean) apiResult.get('success');
                    if (apiSuccess) {
                        return 'SUCCESS: Data updated in Salesforce and synced with API';
                    } else {
                        return 'PARTIAL: Data updated in Salesforce but API sync failed';
                    }
                } catch (Exception apiEx) {
                    System.debug('API sync error: ' + apiEx.getMessage());
                    return 'PARTIAL: Data updated in Salesforce but API sync failed - ' + apiEx.getMessage();
                }
            } else {
                return 'SUCCESS: Data updated in Salesforce (No External ID for API sync)';
            }
            
        } catch (Exception e) {
            System.debug(LoggingLevel.ERROR, 'Error updating tagihan: ' + e.getMessage());
            throw new AuraHandledException('Failed to update tagihan: ' + e.getMessage());
        }
    }
    
    // Wrapper class for pagination
    public class PaginationWrapper {
        @AuraEnabled public List<Tagihan__c> records { get; set; }
        @AuraEnabled public Integer totalCount { get; set; }
        
        public PaginationWrapper() {
            this.records = new List<Tagihan__c>();
            this.totalCount = 0;
        }
    }
}