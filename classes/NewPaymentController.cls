public with sharing class NewPaymentController {
    @AuraEnabled(cacheable=true)
    public static List<NewPaymentService.PaymentWrapper> getPayments() {
        try {
            return NewPaymentService.getAllPayments();
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static NewPaymentService.PaymentWrapper getPayment(String paymentId) {
        try {
            return NewPaymentService.getPaymentById(paymentId);
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static NewPaymentService.PaymentWrapper createPayment(NewPaymentService.PaymentWrapper payment) {
        try {
            return NewPaymentService.createPayment(payment);
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static NewPaymentService.PaymentWrapper updatePayment(String paymentId, NewPaymentService.PaymentWrapper payment) {
        try {
            return NewPaymentService.updatePayment(paymentId, payment);
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static void deletePayment(String paymentId) {
        try {
            NewPaymentService.deletePayment(paymentId);
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }
}