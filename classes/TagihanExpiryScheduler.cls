public class TagihanExpiryScheduler implements Schedulable {
    
    public void execute(SchedulableContext sc) {
        processExpiredTagihan();
    }
    
    public static void processExpiredTagihan() {
        try {
            List<Tagihan__c> expiredTagihans = [
                SELECT Id, External_Id__c, Status__c, Payment_Method_Details__c, 
                    Payment_Date__c, Expired_Date__c, Customer__r.Name,
                    Payment_Method__c, Amount__c
                FROM Tagihan__c 
                WHERE Expired_Date__c < :System.now()
                AND Status__c IN ('Pending')
                LIMIT 200
            ];
            
            if (expiredTagihans.isEmpty()) {
                System.debug('No expired tagihan to process');
                return;
            }
            
            List<Tagihan__c> tagihanToUpdate = new List<Tagihan__c>();
            List<Id> tagihanIds = new List<Id>();
            
            for (Tagihan__c tagihan : expiredTagihans) {
                if (tagihan.Payment_Method_Details__c == null || 
                    !tagihan.Payment_Method_Details__c.contains('Expired')) {
                    
                    tagihan.Status__c = 'Cancel';
                    tagihan.Payment_Method_Details__c = 'Expired - Payment deadline has passed on ' + 
                        tagihan.Expired_Date__c.format('dd/MM/yyyy HH:mm') + '. Status changed to Cancel automatically.';
                    
                    
                    if (String.isNotBlank(tagihan.External_Id__c) && tagihan.External_Id__c.startsWith('LEO-')) {
                        tagihan.External_Id__c = tagihan.External_Id__c.replace('LEO-', 'EXP-');
                    }
                    
                    tagihanToUpdate.add(tagihan);
                    tagihanIds.add(tagihan.Id);
                }
            }
            
            if (!tagihanToUpdate.isEmpty()) {
                update tagihanToUpdate;
                System.debug('Updated ' + tagihanToUpdate.size() + ' expired tagihan to Cancel status with EXP- prefix');
                
                syncExpiredToAPI(tagihanIds);
            }
            
        } catch (Exception e) {
            System.debug('Error in processExpiredTagihan: ' + e.getMessage());
        }
    }
    
    @future(callout=true)
    public static void syncExpiredToAPI(List<Id> tagihanIds) {
        
        List<Tagihan__c> tagihans = [
            SELECT Id, External_Id__c, Customer__r.Name, Payment_Method__c, Status__c, 
                Payment_Date__c, Expired_Date__c, Payment_Method_Details__c, Amount__c
            FROM Tagihan__c 
            WHERE Id IN :tagihanIds
            AND External_Id__c != null
        ];
        
        for (Tagihan__c tagihan : tagihans) {
            try {
                Map<String, Object> result = PaymentGatewayService.updatePayment(tagihan);
                System.debug('API Sync Result for ' + tagihan.External_Id__c + ': ' + result);
                
            } catch (Exception e) {
                System.debug('Error syncing to API for ' + tagihan.External_Id__c + ': ' + e.getMessage());
            }
        }
    }
}

     // Schedule untuk run setiap 30 menit
// String cronExpression = '0 0,30 * * * ?';
// TagihanExpiryScheduler scheduler = new TagihanExpiryScheduler();
// System.schedule('Tagihan Expiry Check Every 30 Minutes', cronExpression, scheduler);