public without sharing class BootcampPaymentGatewayService {
    public static HttpResponse getPayments () {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('https://b80fe75a974b.ngrok-free.app/payments');
        req.setMethod('GET');
        req.setTimeout(120000);

        HttpResponse res = new HttpResponse();
        Http ht = new Http();

        res = ht.send(req);

        System.debug('res: ' + res);
        System.debug('body: ' + res.getBody());

        return res;
    }

     public static HttpResponse getPaymentsById (String id) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('https://b80fe75a974b.ngrok-free.app/payments/' + id);
        req.setMethod('GET');
        req.setTimeout(120000);

        HttpResponse res = new HttpResponse();
        Http ht = new Http();

        res = ht.send(req);

        System.debug('res: ' + res);
        System.debug('body: ' + res.getBody());

        return res;
    }

public static HttpResponse createPayment(
    Decimal amount,
    String status,
    String paymentMethod,
    String description,
    String customerName,
    String customerEmail,
    String customerPhone,
    Datetime updatedDate
) {
    
    Map<String, Object> customerMap = new Map<String, Object>{
        'name' => customerName,
        'email' => customerEmail,
        'phone' => customerPhone
    };

    Map<String, Object> bodyMap = new Map<String, Object>{
        'amount' => amount,
        'status' => status,
        'payment_method' => paymentMethod,
        'description' => description,
        'customer' => customerMap,
        'currency' => 'IDR',
        'updated_date' => updatedDate
    };

    String jsonBody = JSON.serialize(bodyMap);

    System.debug('Create Payment Request Body: ' + jsonBody);

    HttpRequest req = new HttpRequest();
    req.setEndpoint('https://b80fe75a974b.ngrok-free.app/payments');
    req.setMethod('POST');
    req.setHeader('Content-Type', 'application/json');
    req.setBody(jsonBody);
    req.setTimeout(120000);

    Http ht = new Http();
    HttpResponse res = ht.send(req);

    System.debug('Create Payment Status: ' + res.getStatus());
    System.debug('Create Payment Body: ' + res.getBody());

    return res;
}

    public static HttpResponse updatePayment(
    String id,
    String status,
    String transactionId,
    Datetime paidDate,
    Datetime updatedDate
) {

    Map<String, Object> updateMap = new Map<String, Object>{
        'status' => status,
        'paid_date' => paidDate,
        'transaction_id' => transactionId,
        'updated_date' => updatedDate
    };

    String jsonBody = JSON.serialize(updateMap);

    HttpRequest req = new HttpRequest();
    req.setEndpoint('https://b80fe75a974b.ngrok-free.app/payments/' + id);
    req.setMethod('PATCH');
    req.setHeader('Content-Type', 'application/json');
    req.setBody(jsonBody);
    req.setTimeout(120000);

    Http ht = new Http();
    HttpResponse res = ht.send(req);

    System.debug('PATCH Status: ' + res.getStatus());
    System.debug('PATCH Body: ' + res.getBody());

    return res;
}

public static HttpResponse deletePaymentsById (String id) {
    HttpRequest req = new HttpRequest();
    req.setEndpoint('https://b80fe75a974b.ngrok-free.app/payments/' + id);
    req.setMethod('DELETE');
    req.setTimeout(120000); 

    HttpResponse res = new HttpResponse();
    Http ht = new Http();

    res = ht.send(req);

    System.debug('res: ' + res);
    System.debug('body: ' + res.getBody());

    return res;
}

}