public with sharing class BootcampPaymentGatewayController {

    // public static String generateDataPayment(){
    //     JSONGenerator gen = JSON.createGenerator(true);
    //     gen.writeStartObject();
    //     gen.writeNumberField('amount', 1000);
    //     gen.writeStringField('currency', idr);
    //     gen.writeStringField('status', 'pending');
    //     gen.writeStringField('payment_method', 'credit_card');
    //     gen.writeStringField('description', 'Payment for Bootcamp');
    //     gen.writeStartObject();
    //     gen.writeStringField('fullName', 'Leonicus Copernicus');
    //     gen.writeStringField('email', 'leonicus@gmail.com');
    //     gen.writeStringField('phone', '08112312121');
    //     gen.writeEndObject();
    //     gen.writeStringField('created_date', String.valueOf(System.now()) );
    //     gen.writeEndObject();
    // }

    // public static String generateInvoice(String extId){
    //     Tagihan__c tagihan = new Tagihan__c();
    //     tagihan.Account__c = '0011t00000H2X9aAAF';
    //     tagihan.Amount__c = 1000;
    //     tagihan.Status__c = 'pending';
    //     tagihan.Payment_Method__c = 'credit_card';
    //     tagihan.Payment_Method_Details__c = 'Payment for Bootcamp';
    //     tagihan.Expired_Date__c = System.today().addDays(30);
    //     tagihan.Payment_Date__c = System.today();
    //     tagihan.External_Id__c = extId;
    //     Database.insert(tagihan, false);
    // }

    /*public static void postPayment(){
        try{
            HttpResponse response = BootcampPaymentGatewayService.createPayment(generateDataPayment());
            if(res.getStatusCode().toString().startsWith('2')){
                if (string .isBlank(res.getBody())) {

                Map<String, Object> responseMap = (Map<String, Object>) JSON.deserializeUntyped(response.getBody());
                String extId = '';

                if(mapdata.containsKey('id')){
                    extId = (String) responseMap.get('id');

                }
                generateInvoice(extId);
                }
            } 
            system.debug('Payment created successfully: ' + response.getBody());
        }catch(Exception e){
            system.debug('Error creating payment: ' + e.getMessage());
        }
    }*/

public static String processPaymentAndInsertInvoice(
        String opportunityId,
        String accountId,
        Decimal amount,
        String curency,
        String status,
        String paymentMethod,
        String description,
        String customerName,
        String customerEmail,
        String customerPhone,
        Datetime createdDate,
        Datetime expiredDate
    ) {
        try {
            HttpResponse res = BootcampPaymentGatewayService.createPayment(
                opportunityId,
                accountId,
                amount,
                curency,
                status,
                paymentMethod,
                description,
                customerName,
                customerEmail,
                customerPhone,
                createdDate,
                createdDate // updatedDate
            );

            Map<String, Object> resultMap = (Map<String, Object>) JSON.deserializeUntyped(res.getBody());

            String externalId = (String) resultMap.get('id');

            System.debug('ini res dari controller' + res.getBody());

            // 2. Check response status
            if (res != null && res.getStatusCode() == 201) {
                // 3. Create new Invoice__c record
                Tagihan__c invoice = new Tagihan__c();
                invoice.Customer__c = accountId;
                invoice.Payment_Method__c = paymentMethod;
                invoice.Status__c = status;
                invoice.Amount__c = amount;
                invoice.External_Id__c = externalId;
                invoice.Payment_Method_Details__c = description;
                invoice.Payment_Date__c = createdDate;
                invoice.Expired_Date__c = expiredDate;

                System.debug('Invoice created successfully.');

                insert invoice;

                return 'Invoice created successfully.';
            } else {
                System.debug('API failed with status code');
                return 'API failed with status code: ';
            }

        } catch (Exception e) {
            System.debug('Error: ' + e.getMessage());
            return 'Error: ' + e.getMessage();}


            }

   }