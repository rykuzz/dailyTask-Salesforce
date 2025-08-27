public with sharing class PaymentController {
    
    @AuraEnabled
    public static List<Map<String, Object>> getPaymentDataFromNgrok() {
        try {
            HttpResponse response = BootcampPaymentGatewayService.getPayments();
            
            if (response.getStatusCode() == 200) {
                String responseBody = response.getBody();
                
                // Parse JSON response directly to List<Map<String, Object>>
                List<Object> paymentList = (List<Object>) JSON.deserializeUntyped(responseBody);
                
                // Use bulk processing helper method
                return formatPaymentList(paymentList);
                
            } else {
                throw new AuraHandledException('Server error: ' + response.getStatusCode());
            }
        } catch (Exception e) {
            throw new AuraHandledException('Error: ' + e.getMessage());
        }
    }

    @AuraEnabled
    public static Map<String, Object> getPaymentById(String paymentId) {
        try {
            HttpResponse response = BootcampPaymentGatewayService.getPaymentsById(paymentId);
            
            if (response != null && response.getStatusCode() == 200) {
                String responseBody = response.getBody();
                Map<String, Object> paymentMap = (Map<String, Object>) JSON.deserializeUntyped(responseBody);
                return formatSinglePayment(paymentMap);
            }
            
            throw new AuraHandledException('Payment not found');
            
        } catch (Exception e) {
            throw new AuraHandledException('Error: ' + e.getMessage());
        }
    }

    @AuraEnabled
    public static Map<String, Object> createNewPayment(
        Decimal amount,
        String paymentStatus,
        String paymentMethod,
        String description,
        String customerName,
        String customerEmail,
        String customerPhone
    ) {
        try {
            // Validate required parameters
            if (amount == null || amount <= 0 || String.isBlank(customerName) || 
                String.isBlank(customerEmail)) {
                throw new AuraHandledException('Missing required fields: amount, customerName, customerEmail');
            }
            
            // Set default values if needed
            if (String.isBlank(paymentStatus)) paymentStatus = 'pending';
            if (String.isBlank(paymentMethod)) paymentMethod = 'credit_card';
            if (String.isBlank(description)) description = 'Payment from Salesforce';
            if (String.isBlank(customerPhone)) customerPhone = '';
            
            // Call BootcampPaymentGatewayService.createPayment() dengan parameter yang benar
            HttpResponse response = BootcampPaymentGatewayService.createPayment(
                amount,
                paymentStatus,
                paymentMethod,
                description,
                customerName,
                customerEmail,
                customerPhone,
                Datetime.now()
            );
            
            if (response.getStatusCode() == 201 || response.getStatusCode() == 200) {
                String responseBody = response.getBody();
                Map<String, Object> paymentResult = (Map<String, Object>) JSON.deserializeUntyped(responseBody);
                
                return new Map<String, Object>{
                    'success' => true,
                    'message' => 'Payment created successfully',
                    'payment' => formatSinglePayment(paymentResult)
                };
                
            } else {
                throw new AuraHandledException('Server error: ' + response.getStatusCode() + ' - ' + response.getBody());
            }
            
        } catch (Exception e) {
            throw new AuraHandledException('Error creating payment: ' + e.getMessage());
        }
    }

    // Best Practice: Bulk processing helper method
    private static List<Map<String, Object>> formatPaymentList(List<Object> paymentList) {
        if (paymentList == null || paymentList.isEmpty()) {
            return new List<Map<String, Object>>();
        }
        
        List<Map<String, Object>> formattedPayments = new List<Map<String, Object>>();
        
        // Reserve capacity for better performance
        formattedPayments = new List<Map<String, Object>>(paymentList.size());
        
        for (Object payment : paymentList) {
            if (payment instanceof Map<String, Object>) {
                Map<String, Object> paymentMap = (Map<String, Object>) payment;
                formattedPayments.add(formatBasicPayment(paymentMap));
            }
        }
        
        return formattedPayments;
    }

    // Best Practice: Separate formatting logic
    private static Map<String, Object> formatBasicPayment(Map<String, Object> paymentMap) {
        return new Map<String, Object>{
            'id' => getValueOrDefault(paymentMap, 'id', 'Anonymous'),
            'amount' => getAmountValue(paymentMap.get('amount')),
            'status' => getValueOrDefault(paymentMap, 'status', 'Anonymous')
        };
    }

    // Best Practice: Enhanced single payment formatter
    private static Map<String, Object> formatSinglePayment(Map<String, Object> payment) {
        Map<String, Object> formatted = formatBasicPayment(payment);
        
        // Add detailed fields using Map.putAll for efficiency
        formatted.putAll(new Map<String, Object>{
            'customer' => getValueOrDefault(payment, 'customer', 'Anonymous'),
            'paymentMethod' => getValueOrDefault(payment, 'payment_method', 'Anonymous'),
            'description' => getValueOrDefault(payment, 'description', 'Anonymous'),
            'transactionId' => getValueOrDefault(payment, 'transaction_id', 'Anonymous'),
            'currency' => getValueOrDefault(payment, 'currency', 'Anonymous'),
            'paymentDate' => getValueOrDefault(payment, 'payment_date', 'Anonymous'),
            'expiredDate' => getValueOrDefault(payment, 'expired_date', 'Anonymous'),
            'updatedDate' => getValueOrDefault(payment, 'updated_date', 'Anonymous')
        });
        
        return formatted;
    }

    // Best Practice: Utility method for safe value extraction
    private static Object getValueOrDefault(Map<String, Object> sourceMap, String key, Object defaultValue) {
        Object value = sourceMap.get(key);
        return value != null ? String.valueOf(value) : defaultValue;
    }

    // Best Practice: Specialized method for amount handling
    private static Decimal getAmountValue(Object amountValue) {
        if (amountValue == null) {
            return 0;
        }
        
        try {
            return Decimal.valueOf(String.valueOf(amountValue));
        } catch (Exception e) {
            System.debug('Error parsing amount: ' + amountValue + ', returning 0');
            return 0;
        }
    }
}