public with sharing class PaymentGatewayService {
    
    private static final String API_URL = 'https://b80fe75a974b.ngrok-free.app/payments';
    
    public static Map<String, Object> createPayment(Tagihan__c tagihan) {
        
        String jsonBody = '{' +
            '"customer":"' + tagihan.Customer__r.Name + '",' +
            '"paymentMethod":"' + tagihan.Payment_Method__c + '",' +
            '"status":"' + tagihan.Status__c + '",' +
            '"paymentDate":"' + tagihan.Payment_Date__c + '",' +
            '"expiredDate":"' + tagihan.Expired_Date__c + '",' +
            '"paymentMethodDetails":"' + tagihan.Payment_Method_Details__c + '",' +
            '"amount":"' + tagihan.Amount__c + '"' +
        '}';
        
        Http http = new Http();
        HttpRequest request = new HttpRequest();
        request.setEndpoint(API_URL);
        request.setMethod('POST');
        request.setHeader('Content-Type', 'application/json');
        request.setBody(jsonBody);
        request.setTimeout(30000);
        
        try {
            HttpResponse response = http.send(request);
            
            Map<String, Object> result = new Map<String, Object>();
            result.put('statusCode', response.getStatusCode());
            result.put('body', response.getBody());
            
            if (response.getStatusCode() == 200 || response.getStatusCode() == 201) {
                Map<String, Object> responseMap = (Map<String, Object>) JSON.deserializeUntyped(response.getBody());
                String serverId = (String) responseMap.get('id');
                
                result.put('success', true);
                result.put('serverId', serverId);
            } else {
                result.put('success', false);
            }
            
            return result;
            
        } catch (Exception e) {
            Map<String, Object> errorResult = new Map<String, Object>();
            errorResult.put('success', false);
            errorResult.put('error', e.getMessage());
            return errorResult;
        }
    }

    public static HttpResponse getPaymentsById(String id) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint(API_URL + '/' + id);
        req.setMethod('GET');
        req.setTimeout(120000);

        try {
            Http ht = new Http();
            HttpResponse res = ht.send(req);

            System.debug('res: ' + res);
            System.debug('body: ' + res.getBody());

            return res;
        } catch (Exception e) {
            System.debug('Error: ' + e.getMessage());
            return null;
        }
    }

    public static HttpResponse getPaymentsByExternalId(String externalId) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint(API_URL + '/' + externalId);
        req.setMethod('GET');
        req.setTimeout(30000);

        try {
            Http ht = new Http();
            HttpResponse res = ht.send(req);

            System.debug('Status Code: ' + res.getStatusCode());
            System.debug('Response Body: ' + res.getBody());

            return res;
        } catch (Exception e) {
            System.debug('Error: ' + e.getMessage());
            return null;
        }
    }

    public static Map<String, Object> updatePayment(Tagihan__c tagihan) {

        String jsonBody = '{' +
            '"customer":"' + tagihan.Customer__r.Name + '",' +
            '"paymentMethod":"' + tagihan.Payment_Method__c + '",' +
            '"status":"' + tagihan.Status__c + '",' +
            '"paymentDate":"' + tagihan.Payment_Date__c + '",' +
            '"expiredDate":"' + tagihan.Expired_Date__c + '",' +
            '"paymentMethodDetails":"' + tagihan.Payment_Method_Details__c + '",' +
            '"amount":"' + tagihan.Amount__c + '"' +
        '}';
        
        Http http = new Http();
        HttpRequest request = new HttpRequest();
        request.setEndpoint(API_URL + '/' + tagihan.External_Id__c.replace('LEO-', ''));
        request.setMethod('PUT');
        request.setHeader('Content-Type', 'application/json');
        request.setBody(jsonBody);
        request.setTimeout(30000);
        
        try {
            HttpResponse response = http.send(request);
            
            Map<String, Object> result = new Map<String, Object>();
            result.put('statusCode', response.getStatusCode());
            result.put('body', response.getBody());
            
            if (response.getStatusCode() == 200) {
                result.put('success', true);
                result.put('message', 'Payment updated successfully');
            } else {
                result.put('success', false);
                result.put('message', 'Failed to update payment');
            }
            
            return result;
            
        } catch (Exception e) {
            Map<String, Object> errorResult = new Map<String, Object>();
            errorResult.put('success', false);
            errorResult.put('error', e.getMessage());
            return errorResult;
        }
    }

    public static Map<String, Object> deletePayment(String externalId) {
        
        Http http = new Http();
        HttpRequest request = new HttpRequest();
        request.setEndpoint(API_URL + '/' + externalId.replace('LEO-', ''));
        request.setMethod('DELETE');
        request.setHeader('Content-Type', 'application/json');
        request.setTimeout(30000);
        
        try {
            HttpResponse response = http.send(request);
            
            Map<String, Object> result = new Map<String, Object>();
            result.put('statusCode', response.getStatusCode());
            result.put('body', response.getBody());
            
            if (response.getStatusCode() == 200 || response.getStatusCode() == 204) {
                result.put('success', true);
                result.put('message', 'Payment deleted successfully');
            } else {
                result.put('success', false);
                result.put('message', 'Failed to delete payment');
            }
            
            return result;
            
        } catch (Exception e) {
            Map<String, Object> errorResult = new Map<String, Object>();
            errorResult.put('success', false);
            errorResult.put('error', e.getMessage());
            return errorResult;
        }
    }
}