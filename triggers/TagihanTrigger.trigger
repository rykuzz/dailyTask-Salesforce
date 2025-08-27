trigger TagihanTrigger on Tagihan__c (before insert, before update, after insert, after update, after delete) {
    
    
    if (Trigger.isBefore && (Trigger.isInsert || Trigger.isUpdate)) {
        TagihanHandler.checkExpiredDate(Trigger.new);
    }
    
    if (Trigger.isAfter && Trigger.isInsert) {
        List<Id> tagihanIds = new List<Id>();
        
        for (Tagihan__c tagihan : Trigger.new) {
            tagihanIds.add(tagihan.Id);
        }
        
        if (!tagihanIds.isEmpty()) {
            TagihanHandler.sendToPaymentGateway(tagihanIds);
        }
    }
    
    if (Trigger.isAfter && Trigger.isUpdate) {
        List<Id> tagihanIds = new List<Id>();
        
        for (Tagihan__c tagihan : Trigger.new) {
            Tagihan__c oldTagihan = Trigger.oldMap.get(tagihan.Id);
            
            if (tagihan.Status__c != oldTagihan.Status__c || 
                tagihan.Amount__c != oldTagihan.Amount__c ||
                tagihan.Payment_Method__c != oldTagihan.Payment_Method__c ||
                tagihan.Payment_Method_Details__c != oldTagihan.Payment_Method_Details__c) {
                
                tagihanIds.add(tagihan.Id);
            }
        }
        
        if (!tagihanIds.isEmpty()) {
            TagihanHandler.updatePaymentGateway(tagihanIds);
        }
    }
    
    if (Trigger.isAfter && Trigger.isDelete) {
        List<String> externalIds = new List<String>();
        
        for (Tagihan__c tagihan : Trigger.old) {
            if (String.isNotBlank(tagihan.External_Id__c)) {
                externalIds.add(tagihan.External_Id__c);
            }
        }
        
        if (!externalIds.isEmpty()) {
            TagihanHandler.deletePaymentGateway(externalIds);
        }
    }
}