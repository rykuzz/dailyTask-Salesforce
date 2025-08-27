/**
 * @description Controller class for LWC components to interact with the payment service.
 * This class exposes AuraEnabled methods that can be called from Lightning Web Components.
 */
public with sharing class lwcNewPaymentController {
    
    /**
     * @description Retrieves all payments via the service.
     * @return JSON string of all payments.
     */
    @AuraEnabled(cacheable=true)
    public static String getAllPayments() {
        try {
            return lwcNewPaymentService.getAllPayments();
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }
    
    /**
     * @description Retrieves a specific payment by ID via the service.
     * @param paymentId The ID of the payment.
     * @return JSON string of the payment details.
     */
    @AuraEnabled(cacheable=true)
    public static String getPaymentById(String paymentId) {
        try {
            return lwcNewPaymentService.getPaymentById(paymentId);
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }
    
    /**
     * @description Creates a new payment via the service.
     * @param paymentJson JSON string of the payment data.
     * @return JSON string of the created payment.
     */
    @AuraEnabled
    public static String createPayment(String paymentJson) {
        try {
            return lwcNewPaymentService.createPayment(paymentJson);
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }
    
    /**
     * @description Updates an existing payment via the service.
     * @param paymentId The ID of the payment.
     * @param updateJson JSON string of the update data.
     * @return JSON string of the updated payment.
     */
    @AuraEnabled
    public static String updatePayment(String paymentId, String updateJson) {
        try {
            return lwcNewPaymentService.updatePayment(paymentId, updateJson);
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }
    
    /**
     * @description Deletes a payment via the service.
     * @param paymentId The ID of the payment.
     * @return Success message.
     */
    @AuraEnabled
    public static String deletePayment(String paymentId) {
        try {
            return lwcNewPaymentService.deletePayment(paymentId);
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }
}