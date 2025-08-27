public with sharing class lwcAccountManagement {
    
    @AuraEnabled(cacheable=true)
    public static Integer getAccountCount() {
        System.debug('=== lwcAccountManagement.getAccountCount called ===');
        
        try {
            Integer count = [SELECT COUNT() FROM Account];
            System.debug('Total Account count: ' + count);
            return count;
        } catch (Exception e) {
            System.debug(LoggingLevel.ERROR, 'Error getting account count: ' + e.getMessage());
            throw new AuraHandledException('Error getting account count: ' + e.getMessage());
        }
    }
    
    @AuraEnabled
    public static String createAccount(Map<String, Object> accountData) {
        System.debug('=== lwcAccountManagement.createAccount called ===');
        System.debug('Account Data: ' + JSON.serialize(accountData));
        
        try {
            // Validate required fields
            if (!accountData.containsKey('Name') || String.isBlank((String) accountData.get('Name'))) {
                throw new AuraHandledException('Account Name is required');
            }

            // Create new Account
            Account newAccount = new Account();
            newAccount.Name = (String) accountData.get('Name');
            
            // Optional fields
            if (accountData.containsKey('Type') && String.isNotBlank((String) accountData.get('Type'))) {
                newAccount.Type = (String) accountData.get('Type');
            }
            if (accountData.containsKey('Industry') && String.isNotBlank((String) accountData.get('Industry'))) {
                newAccount.Industry = (String) accountData.get('Industry');
            }
            if (accountData.containsKey('Phone') && String.isNotBlank((String) accountData.get('Phone'))) {
                newAccount.Phone = (String) accountData.get('Phone');
            }
            if (accountData.containsKey('Website') && String.isNotBlank((String) accountData.get('Website'))) {
                newAccount.Website = (String) accountData.get('Website');
            }
            
            insert newAccount;
            System.debug('✓ Account created with ID: ' + newAccount.Id);
            
            return newAccount.Id;
            
        } catch (Exception e) {
            System.debug(LoggingLevel.ERROR, 'Error creating account: ' + e.getMessage());
            throw new AuraHandledException('Error creating account: ' + e.getMessage());
        }
    }

}