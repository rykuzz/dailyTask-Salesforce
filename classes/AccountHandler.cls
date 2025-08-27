public class AccountHandler {

    /**
     * Inserts a new Account with the given name.
     * @param accountName The name for the new Account.
     * @return The newly created Account record if successful, otherwise null.
     */
    public static Account insertNewAccount(String accountName) {
        
        try {
            // Create a new Account sObject instance
            Account newAcc = new Account(Name = accountName);
            
            // Perform the DML insert operation
            insert newAcc;
            
            // If the insert is successful, return the new Account record.
            // The record will now have an ID assigned by Salesforce.
            return newAcc;
            
        } catch (DmlException e) {
            // This block executes if the DML operation fails.
            // For example, inserting an account with no name will throw a DmlException.
            System.debug('A DML exception has occurred: ' + e.getMessage());
            
            // As required, return null if an error occurs.
            return null;
        }
    }
}