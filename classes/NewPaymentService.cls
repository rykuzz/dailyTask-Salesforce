public with sharing class NewPaymentService {
    private static final String BASE_URL = 'https://salesforce.fuzitech.site'; // From Postman variable

    public static List<PaymentWrapper> getAllPayments() {
        Http http = new Http();
        HttpRequest request = new HttpRequest();
        request.setEndpoint(BASE_URL + '/payments');
        request.setMethod('GET');
        request.setHeader('Content-Type', 'application/json');
        
        HttpResponse response = http.send(request);
        if (response.getStatusCode() == 200) {
            return (List<PaymentWrapper>) JSON.deserialize(response.getBody(), List<PaymentWrapper>.class);
        } else {
            throw new AuraHandledException('Error fetching payments: ' + response.getStatus());
        }
    }

    public static PaymentWrapper getPaymentById(String paymentId) {
        Http http = new Http();
        HttpRequest request = new HttpRequest();
        request.setEndpoint(BASE_URL + '/payments/' + paymentId);
        request.setMethod('GET');
        request.setHeader('Content-Type', 'application/json');
        
        HttpResponse response = http.send(request);
        if (response.getStatusCode() == 200) {
            return (PaymentWrapper) JSON.deserialize(response.getBody(), PaymentWrapper.class);
        } else {
            throw new AuraHandledException('Error fetching payment: ' + response.getStatus());
        }
    }

    public static PaymentWrapper createPayment(PaymentWrapper payment) {
        Http http = new Http();
        HttpRequest request = new HttpRequest();
        request.setEndpoint(BASE_URL + '/payments');
        request.setMethod('POST');
        request.setHeader('Content-Type', 'application/json');
        request.setBody(JSON.serialize(payment));
        
        HttpResponse response = http.send(request);
        if (response.getStatusCode() == 201 || response.getStatusCode() == 200) {
            return (PaymentWrapper) JSON.deserialize(response.getBody(), PaymentWrapper.class);
        } else {
            throw new AuraHandledException('Error creating payment: ' + response.getStatus());
        }
    }

    public static PaymentWrapper updatePayment(String paymentId, PaymentWrapper payment) {
        Http http = new Http();
        HttpRequest request = new HttpRequest();
        request.setEndpoint(BASE_URL + '/payments/' + paymentId);
        request.setMethod('PUT');
        request.setHeader('Content-Type', 'application/json');
        request.setBody(JSON.serialize(payment));
        
        HttpResponse response = http.send(request);
        if (response.getStatusCode() == 200) {
            return (PaymentWrapper) JSON.deserialize(response.getBody(), PaymentWrapper.class);
        } else {
            throw new AuraHandledException('Error updating payment: ' + response.getStatus());
        }
    }

    public static void deletePayment(String paymentId) {
        Http http = new Http();
        HttpRequest request = new HttpRequest();
        request.setEndpoint(BASE_URL + '/payments/' + paymentId);
        request.setMethod('DELETE');
        request.setHeader('Content-Type', 'application/json');
        
        HttpResponse response = http.send(request);
        if (response.getStatusCode() != 204 && response.getStatusCode() != 200) {
            throw new AuraHandledException('Error deleting payment: ' + response.getStatus());
        }
    }

    // Wrapper class based on API structure from Postman
    public class PaymentWrapper {
        public String id;
        public String salesforce_opportunity_id;
        public String salesforce_account_id;
        public Decimal amount;
        public String currency_x; // 'currency' is reserved, so use currency_x
        public String status;
        public String payment_method;
        public String description;
        public CustomerWrapper customer;
        public String created_date;
        public String updated_date;
        public String paid_date;
        public String transaction_id;
    }

    public class CustomerWrapper {
        public String name;
        public String email;
        public String phone;
    }
}