public class AccountInsertBatch implements Database.Batchable<sObject> {
    
    private List<Map<String, String>> accountDataList;
    

    public AccountInsertBatch(List<Map<String, String>> accountData) {
        this.accountDataList = accountData;
    }
    

    public AccountInsertBatch() {
        this.accountDataList = getSampleAccountData();
    }
    
    public Database.QueryLocator start(Database.BatchableContext bc) {
        return Database.getQueryLocator('SELECT Id FROM Account LIMIT 1');
    }
    
    public void execute(Database.BatchableContext bc, List<sObject> scope) {
        
        List<Account> accountsToInsert = new List<Account>();
        
        for (Map<String, String> accountData : accountDataList) {
            Account newAccount = new Account();
            newAccount.Name = accountData.get('name');
            newAccount.Type = accountData.get('type');
            newAccount.Industry = accountData.get('industry');
            newAccount.Phone = accountData.get('phone');
            newAccount.Website = accountData.get('website');
            newAccount.BillingStreet = accountData.get('billingStreet');
            newAccount.BillingCity = accountData.get('billingCity');
            newAccount.BillingState = accountData.get('billingState');
            newAccount.BillingCountry = accountData.get('billingCountry');
            newAccount.Description = accountData.get('description');
            
            accountsToInsert.add(newAccount);
        }
        
        try {
            if (!accountsToInsert.isEmpty()) {
                Database.SaveResult[] results = Database.insert(accountsToInsert, false);

                for (Integer i = 0; i < results.size(); i++) {
                    if (results[i].isSuccess()) {
                        System.debug('Successfully inserted Account: ' + accountsToInsert[i].Name + 
                                   ' with ID: ' + results[i].getId());
                    } else {
                        System.debug('Failed to insert Account: ' + accountsToInsert[i].Name);
                        for (Database.Error error : results[i].getErrors()) {
                            System.debug('Error: ' + error.getMessage());
                        }
                    }
                }
            }
            
        } catch (Exception e) {
            System.debug('Exception in AccountInsertBatch: ' + e.getMessage());
        }
    }
    
    public void finish(Database.BatchableContext bc) {
        System.debug('AccountInsertBatch completed successfully');
        AsyncApexJob job = [SELECT Id, Status, NumberOfErrors, JobItemsProcessed, TotalJobItems 
                           FROM AsyncApexJob WHERE Id = :bc.getJobId()];
        
        System.debug('Job Status: ' + job.Status);
        System.debug('Number of batches processed: ' + job.JobItemsProcessed);
        System.debug('Number of failures: ' + job.NumberOfErrors);
    }

    private List<Map<String, String>> getSampleAccountData() {
        List<Map<String, String>> sampleData = new List<Map<String, String>>();
        
        for (Integer i = 1; i <= 100; i++) {
            Map<String, String> accountData = new Map<String, String>();
            accountData.put('name', 'Sample Account ' + i);
            accountData.put('type', 'Customer');
            accountData.put('industry', 'Technology');
            accountData.put('phone', '021-' + (1000000 + i));
            accountData.put('website', 'www.sample' + i + '.com');
            accountData.put('billingStreet', 'Jl. Sample ' + i);
            accountData.put('billingCity', 'Jakarta');
            accountData.put('billingState', 'DKI Jakarta');
            accountData.put('billingCountry', 'Indonesia');
            accountData.put('description', 'Sample account created by batch process');
            
            sampleData.add(accountData);
        }
        
        return sampleData;
    }
}