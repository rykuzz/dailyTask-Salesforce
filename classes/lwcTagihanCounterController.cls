public with sharing class lwcTagihanCounterController {
    
    @AuraEnabled(cacheable=true)
    public static Integer getTagihanCount() {
        System.debug('=== lwcTagihanCounterController.getTagihanCount called ===');
        
        try {
            Integer count = [SELECT COUNT() FROM Tagihan__c];
            System.debug('Total Tagihan count: ' + count);
            return count;
        } catch (Exception e) {
            System.debug(LoggingLevel.ERROR, 'Error getting tagihan count: ' + e.getMessage());
            throw new AuraHandledException('Error getting tagihan count: ' + e.getMessage());
        }
    }
    
    @AuraEnabled(cacheable=true)
    public static List<StatusCount> getTagihanCountByStatus() {
        System.debug('=== lwcTagihanCounterController.getTagihanCountByStatus called ===');
        
        try {
            List<AggregateResult> results = [
                SELECT Status__c status, COUNT(Id)
                FROM Tagihan__c
                WHERE Status__c != null
                GROUP BY Status__c
                ORDER BY Status__c
            ];
            
            List<StatusCount> statusCounts = new List<StatusCount>();
            for (AggregateResult result : results) {
                StatusCount statusCount = new StatusCount();
                statusCount.status = (String) result.get('status');
                statusCount.count = (Integer) result.get('expr0');
                statusCounts.add(statusCount);
            }
            
            System.debug('Status counts retrieved: ' + statusCounts.size() + ' statuses');
            return statusCounts;
            
        } catch (Exception e) {
            System.debug(LoggingLevel.ERROR, 'Error getting tagihan count by status: ' + e.getMessage());
            throw new AuraHandledException('Error getting tagihan count by status: ' + e.getMessage());
        }
    }
    
    // Inner class untuk return status count
    public class StatusCount {
        @AuraEnabled
        public String status { get; set; }
        
        @AuraEnabled
        public Integer count { get; set; }
    }
}