public class TagihanHandler {
    
    @future(callout=true)
    public static void sendToPaymentGateway(List<Id> tagihanIds) {
        
        List<Tagihan__c> tagihans = [
            SELECT Id, Customer__r.Name, Payment_Method__c, Status__c, 
            Payment_Date__c, Expired_Date__c, Payment_Method_Details__c, Amount__c
            FROM Tagihan__c 
            WHERE Id IN :tagihanIds
        ];
        
        List<Tagihan__c> tagihanToUpdate = new List<Tagihan__c>();
        
        for (Tagihan__c tagihan : tagihans) {
            Map<String, Object> result = PaymentGatewayService.createPayment(tagihan);
            
            System.debug('Payment Result: ' + result);
            
            if ((Boolean) result.get('success') == true) {
                String serverId = (String) result.get('serverId');
                
                String externalId = 'LEO-' + serverId;
                
                Tagihan__c updateTagihan = new Tagihan__c();
                updateTagihan.Id = tagihan.Id;
                updateTagihan.External_Id__c = externalId;
                
                tagihanToUpdate.add(updateTagihan);
            }
        }
        
        if (!tagihanToUpdate.isEmpty()) {
            update tagihanToUpdate;
            System.debug('Updated ' + tagihanToUpdate.size() + ' records with External ID');
        }
    }

    @future(callout=true)
    public static void updatePaymentGateway(List<Id> tagihanIds) {
        
        List<Tagihan__c> tagihans = [
            SELECT Id, External_Id__c, Customer__r.Name, Payment_Method__c, Status__c, 
            Payment_Date__c, Expired_Date__c, Payment_Method_Details__c, Amount__c
            FROM Tagihan__c 
            WHERE Id IN :tagihanIds
            AND External_Id__c != null
        ];
        
        for (Tagihan__c tagihan : tagihans) {
            Map<String, Object> result = PaymentGatewayService.updatePayment(tagihan);
            
            System.debug('Update Payment Result: ' + result);
        }
    }

    @future(callout=true)
    public static void deletePaymentGateway(List<String> externalIds) {
        
        for (String externalId : externalIds) {
            if (String.isNotBlank(externalId)) {
                Map<String, Object> result = PaymentGatewayService.deletePayment(externalId);
                
                System.debug('Delete Payment Result: ' + result);
            }
        }
    }


    public static void checkExpiredDate(List<Tagihan__c> tagihans) {
        for (Tagihan__c tagihan : tagihans) {
            if (tagihan.Payment_Date__c != null && 
                tagihan.Expired_Date__c != null && 
                tagihan.Payment_Date__c > tagihan.Expired_Date__c) {
                
                tagihan.Status__c = 'Cancel';
                tagihan.Payment_Method_Details__c = 'Expired - Payment date (' + 
                    tagihan.Payment_Date__c.format('dd/MM/yyyy HH:mm') + 
                    ') exceeded expired date (' + 
                    tagihan.Expired_Date__c.format('dd/MM/yyyy HH:mm') + '). Status changed to Cancel.';
                
                
                if (String.isNotBlank(tagihan.External_Id__c) && tagihan.External_Id__c.startsWith('LEO-')) {
                    tagihan.External_Id__c = tagihan.External_Id__c.replace('LEO-', 'EXP-');
                }
            }
            
            if (tagihan.Expired_Date__c != null && 
                tagihan.Expired_Date__c < System.now() &&
                tagihan.Status__c != 'Paid') {
                
                tagihan.Status__c = 'Cancel';
                tagihan.Payment_Method_Details__c = 'Expired - Payment deadline has passed on ' + 
                    tagihan.Expired_Date__c.format('dd/MM/yyyy HH:mm') + '. Status changed to Cancel automatically.';
                
                
                if (String.isNotBlank(tagihan.External_Id__c) && tagihan.External_Id__c.startsWith('LEO-')) {
                    tagihan.External_Id__c = tagihan.External_Id__c.replace('LEO-', 'EXP-');
                }
            }
        }
    }
}