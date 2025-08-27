public with sharing class lwcPaymentController {
    
@AuraEnabled(cacheable=true)
public static List<Tagihan__c> getTagihanList() {
    System.debug('=== lwcPaymentController.getTagihanList called ===');
    
    try {
        List<Tagihan__c> tagihanList = [
            SELECT Id, Name, Customer__r.Name, Payment_Method__c, Amount__c, Status__c, External_Id__c,
                   Payment_Date__c, Expired_Date__c, Payment_Method_Details__c, Customer__c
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
public static String createTagihan(Map<String, Object> tagihanData) {
    System.debug('=== lwcPaymentController.createTagihan called ===');
    System.debug('Tagihan Data: ' + JSON.serialize(tagihanData));
    
    try {
        // Validate required fields
        if (!tagihanData.containsKey('Customer__c') || 
            !tagihanData.containsKey('Payment_Method__c') || 
            !tagihanData.containsKey('Amount__c')) {
            throw new AuraHandledException('Missing required fields');
        }

        // Create Tagihan record in Salesforce first
        Tagihan__c newTagihan = new Tagihan__c();
        newTagihan.Customer__c = (String) tagihanData.get('Customer__c');
        newTagihan.Payment_Method__c = (String) tagihanData.get('Payment_Method__c');
        newTagihan.Amount__c = (Decimal) tagihanData.get('Amount__c');
        newTagihan.Status__c = String.isNotBlank((String) tagihanData.get('Status__c')) ? 
                              (String) tagihanData.get('Status__c') : 'Pending';
        
        // Set new fields
        if (tagihanData.containsKey('Payment_Date__c') && String.isNotBlank((String) tagihanData.get('Payment_Date__c'))) {
            newTagihan.Payment_Date__c = Date.valueOf((String) tagihanData.get('Payment_Date__c'));
        }
        if (tagihanData.containsKey('Expired_Date__c') && String.isNotBlank((String) tagihanData.get('Expired_Date__c'))) {
            newTagihan.Expired_Date__c = Date.valueOf((String) tagihanData.get('Expired_Date__c'));
        }
        if (tagihanData.containsKey('Payment_Method_Details__c')) {
            newTagihan.Payment_Method_Details__c = (String) tagihanData.get('Payment_Method_Details__c');
        }
        
        insert newTagihan;
        System.debug('✓ Tagihan created in Salesforce with ID: ' + newTagihan.Id);
        
        // Sync with PaymentGatewayService
        try {
            // Reload record to get all fields populated including Account relationship
            Tagihan__c reloadedTagihan = [
                SELECT Id, Name, Customer__r.Name, Payment_Method__c, Amount__c, Status__c,
                       Payment_Date__c, Expired_Date__c, Payment_Method_Details__c, Customer__c
                FROM Tagihan__c 
                WHERE Id = :newTagihan.Id 
                LIMIT 1
            ];
            
            System.debug('Syncing with PaymentGatewayService...');
            Map<String, Object> apiResult = PaymentGatewayService.createPayment(reloadedTagihan);
            System.debug('API sync result: ' + JSON.serialize(apiResult));
            
            Boolean apiSuccess = (Boolean) apiResult.get('success');
            if (apiSuccess && apiResult.containsKey('serverId')) {
                // Update Tagihan with External ID from API
                String serverId = (String) apiResult.get('serverId');
                reloadedTagihan.External_Id__c = serverId;
                update reloadedTagihan;
                System.debug('✓ Updated Tagihan with External ID: ' + serverId);
            }
            
        } catch (Exception apiEx) {
            System.debug('API sync warning: ' + apiEx.getMessage());
            // Don't throw error, just log warning - Tagihan still created in Salesforce
        }
        
        return newTagihan.Id;
        
    } catch (Exception e) {
        System.debug(LoggingLevel.ERROR, 'Error creating tagihan: ' + e.getMessage());
        throw new AuraHandledException('Error creating tagihan: ' + e.getMessage());
    }
}

    @AuraEnabled
    public static void deleteTagihan(String tagihanId) {
        System.debug('=== lwcPaymentController.deleteTagihan called ===');
        System.debug('Deleting Tagihan ID: ' + tagihanId);
        
        try {
            if (String.isBlank(tagihanId)) {
                throw new AuraHandledException('Tagihan ID is required');
            }

            // Get the record first to check External_Id
            Tagihan__c tagihanToDelete = [
                SELECT Id, External_Id__c 
                FROM Tagihan__c 
                WHERE Id = :tagihanId 
                LIMIT 1
            ];
            
            // Try to delete from API first if External_Id exists
            if (String.isNotBlank(tagihanToDelete.External_Id__c)) {
                try {
                    System.debug('Deleting from PaymentGatewayService...');
                    Map<String, Object> apiResult = PaymentGatewayService.deletePayment(tagihanToDelete.External_Id__c);
                    System.debug('API delete result: ' + JSON.serialize(apiResult));
                } catch (Exception apiEx) {
                    System.debug('API delete warning: ' + apiEx.getMessage());
                    // Continue with Salesforce delete even if API fails
                }
            }
            
            // Delete from Salesforce
            delete tagihanToDelete;
            System.debug('✓ Tagihan deleted from Salesforce');
            
        } catch (Exception e) {
            System.debug(LoggingLevel.ERROR, 'Error deleting tagihan: ' + e.getMessage());
            throw new AuraHandledException('Error deleting tagihan: ' + e.getMessage());
        }
    }

@AuraEnabled
public static String updateTagihan(Map<String, Object> tagihanData) {
    System.debug('=== lwcPaymentController.updateTagihan called ===');
    System.debug('Update Data: ' + JSON.serialize(tagihanData));
    
    try {
        if (!tagihanData.containsKey('Id') || String.isBlank((String) tagihanData.get('Id'))) {
            throw new AuraHandledException('Tagihan ID is required for update');
        }

        String tagihanId = (String) tagihanData.get('Id');
        System.debug('Looking for Tagihan with ID: ' + tagihanId);
        
        // Check if record exists first
        List<Tagihan__c> existingTagihans = [
            SELECT Id, Name, Customer__r.Name, Payment_Method__c, Amount__c, Status__c, External_Id__c,
                   Payment_Date__c, Expired_Date__c, Payment_Method_Details__c, Customer__c
            FROM Tagihan__c 
            WHERE Id = :tagihanId 
            LIMIT 1
        ];
        
        if (existingTagihans.isEmpty()) {
            throw new AuraHandledException('Tagihan not found with ID: ' + tagihanId);
        }
        
        Tagihan__c existingTagihan = existingTagihans[0];
        System.debug('Found existing tagihan: ' + existingTagihan.Name);
        
        // Update fields
        if (tagihanData.containsKey('Customer__c') && String.isNotBlank((String) tagihanData.get('Customer__c'))) {
            existingTagihan.Customer__c = (String) tagihanData.get('Customer__c');
        }
        if (tagihanData.containsKey('Payment_Method__c') && String.isNotBlank((String) tagihanData.get('Payment_Method__c'))) {
            existingTagihan.Payment_Method__c = (String) tagihanData.get('Payment_Method__c');
        }
        if (tagihanData.containsKey('Amount__c')) {
            existingTagihan.Amount__c = (Decimal) tagihanData.get('Amount__c');
        }
        if (tagihanData.containsKey('Status__c') && String.isNotBlank((String) tagihanData.get('Status__c'))) {
            existingTagihan.Status__c = (String) tagihanData.get('Status__c');
        }
        
        // Update date fields
        if (tagihanData.containsKey('Payment_Date__c')) {
            String paymentDateStr = (String) tagihanData.get('Payment_Date__c');
            if (String.isNotBlank(paymentDateStr)) {
                existingTagihan.Payment_Date__c = Date.valueOf(paymentDateStr);
            } else {
                existingTagihan.Payment_Date__c = null;
            }
        }
        
        if (tagihanData.containsKey('Expired_Date__c')) {
            String expiredDateStr = (String) tagihanData.get('Expired_Date__c');
            if (String.isNotBlank(expiredDateStr)) {
                existingTagihan.Expired_Date__c = Date.valueOf(expiredDateStr);
            } else {
                existingTagihan.Expired_Date__c = null;
            }
        }
        
        if (tagihanData.containsKey('Payment_Method_Details__c')) {
            existingTagihan.Payment_Method_Details__c = (String) tagihanData.get('Payment_Method_Details__c');
        }
        
        // Update in Salesforce
        update existingTagihan;
        System.debug('✓ Updated tagihan in Salesforce: ' + existingTagihan.Id);
        
        // Sync with PaymentGatewayService if External_Id exists
        if (String.isNotBlank(existingTagihan.External_Id__c)) {
            try {
                System.debug('Syncing update with PaymentGatewayService...');
                
                // Reload record untuk mendapatkan Customer relationship
                Tagihan__c reloadedTagihan = [
                    SELECT Id, Name, Customer__r.Name, Payment_Method__c, Amount__c, Status__c, External_Id__c,
                           Payment_Date__c, Expired_Date__c, Payment_Method_Details__c, Customer__c
                    FROM Tagihan__c 
                    WHERE Id = :existingTagihan.Id 
                    LIMIT 1
                ];
                
                Map<String, Object> apiResult = PaymentGatewayService.updatePayment(reloadedTagihan);
                System.debug('API update result: ' + JSON.serialize(apiResult));
            } catch (Exception apiEx) {
                System.debug('API update warning: ' + apiEx.getMessage());
                // Don't throw error, just log warning since Salesforce update succeeded
            }
        }
        
        return existingTagihan.Id;
        
    } catch (QueryException qe) {
        System.debug(LoggingLevel.ERROR, 'Query error in updateTagihan: ' + qe.getMessage());
        throw new AuraHandledException('Record not found or query error: ' + qe.getMessage());
    } catch (DmlException dmlEx) {
        System.debug(LoggingLevel.ERROR, 'DML error in updateTagihan: ' + dmlEx.getMessage());
        throw new AuraHandledException('Database error: ' + dmlEx.getMessage());
    } catch (Exception e) {
        System.debug(LoggingLevel.ERROR, 'Error updating tagihan: ' + e.getMessage());
        throw new AuraHandledException('Error updating tagihan: ' + e.getMessage());
    }
}
}