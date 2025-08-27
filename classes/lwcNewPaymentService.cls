/**
 * @description Service class for handling HTTP callouts to the external payment API at salesforce.fuzitech.site.
 * This class provides methods to interact with the payments endpoint.
 */
public with sharing class lwcNewPaymentService {
    
    private static final String BASE_URL = 'https://salesforce.fuzitech.site'; // Updated base URL from documentation
    private static final String PAYMENTS_ENDPOINT = '/payments';
    
    /**
     * @description Retrieves all payments from the external API.
     * @return List of payments as a JSON string.
     */
    public static String getAllPayments() {
        Http http = new Http();
        HttpRequest request = new HttpRequest();
        request.setEndpoint(BASE_URL + PAYMENTS_ENDPOINT);
        request.setMethod('GET');
        request.setHeader('Content-Type', 'application/json');
        
        HttpResponse response = http.send(request);
        
        if (response.getStatusCode() == 200) {
            return response.getBody();
        } else {
            throw new AuraHandledException('Error fetching payments: ' + response.getStatusCode() + ' - ' + response.getBody());
        }
    }
    
    /**
     * @description Retrieves a specific payment by ID from the external API.
     * @param paymentId The ID of the payment (e.g., UUID or custom ID returned by the API).
     * @return Payment details as a JSON string.
     */
    public static String getPaymentById(String paymentId) {
        Http http = new Http();
        HttpRequest request = new HttpRequest();
        request.setEndpoint(BASE_URL + PAYMENTS_ENDPOINT + '/' + paymentId);
        request.setMethod('GET');
        request.setHeader('Content-Type', 'application/json');
        
        HttpResponse response = http.send(request);
        
        if (response.getStatusCode() == 200) {
            return response.getBody();
        } else {
            throw new AuraHandledException('Error fetching payment: ' + response.getStatusCode() + ' - ' + response.getBody());
        }
    }
    
    /**
     * @description Creates a new payment in the external API.
     * @param paymentJson JSON string representing the payment data.
     *                    Example: {
     *                        "payment_method": "bank_transfer",
     *                        "payment_details": "BCA",
     *                        "transaction_detail": {
     *                            "salesforce_id": "SF12345",
     *                            "amount": 100000
     *                        },
     *                        "customer": {
     *                            "first_name": "Budi",
     *                            "last_name": "Santoso",
     *                            "email": "budi.santoso@example.com"
     *                        }
     *                    }
     * @return Created payment details as a JSON string.
     */
    public static String createPayment(String paymentJson) {
        Http http = new Http();
        HttpRequest request = new HttpRequest();
        request.setEndpoint(BASE_URL + PAYMENTS_ENDPOINT);
        request.setMethod('POST');
        request.setHeader('Content-Type', 'application/json');
        request.setBody(paymentJson);
        
        HttpResponse response = http.send(request);
        
        if (response.getStatusCode() == 200 || response.getStatusCode() == 201) {
            return response.getBody();
        } else {
            throw new AuraHandledException('Error creating payment: ' + response.getStatusCode() + ' - ' + response.getBody());
        }
    }
    
    /**
     * @description Updates an existing payment in the external API.
     * @param paymentId The ID of the payment to update.
     * @param updateJson JSON string representing the fields to update.
     *                   Example: {
     *                       "transaction_status": "cancel",
     *                       "amount": 100000
     *                   }
     * @return Updated payment details as a JSON string.
     */
    public static String updatePayment(String paymentId, String updateJson) {
        Http http = new Http();
        HttpRequest request = new HttpRequest();
        request.setEndpoint(BASE_URL + PAYMENTS_ENDPOINT + '/' + paymentId);
        request.setMethod('PUT');
        request.setHeader('Content-Type', 'application/json');
        request.setBody(updateJson);
        
        HttpResponse response = http.send(request);
        
        if (response.getStatusCode() == 200) {
            return response.getBody();
        } else {
            throw new AuraHandledException('Error updating payment: ' + response.getStatusCode() + ' - ' + response.getBody());
        }
    }
    
    /**
     * @description Deletes a payment from the external API.
     * @param paymentId The ID of the payment to delete.
     * @return Success message or response body.
     */
    public static String deletePayment(String paymentId) {
        Http http = new Http();
        HttpRequest request = new HttpRequest();
        request.setEndpoint(BASE_URL + PAYMENTS_ENDPOINT + '/' + paymentId);
        request.setMethod('DELETE');
        request.setHeader('Content-Type', 'application/json');
        
        HttpResponse response = http.send(request);
        
        if (response.getStatusCode() == 200 || response.getStatusCode() == 204) {
            return 'Payment deleted successfully.';
        } else {
            throw new AuraHandledException('Error deleting payment: ' + response.getStatusCode() + ' - ' + response.getBody());
        }
    }
}