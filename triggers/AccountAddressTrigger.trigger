trigger AccountAddressTrigger on Account (before insert, before update) {

    // Loop through all the account records that are being created or updated.
    for (Account acc : Trigger.new) {

        // Check if the 'Match Billing Address' checkbox is checked.
        if (acc.Match_Billing_Address__c == true) {

            // If checked, copy the Billing Postal Code to the Shipping Postal Code.
            acc.ShippingPostalCode = acc.BillingPostalCode;
        }
    }
}