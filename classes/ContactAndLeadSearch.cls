public class ContactAndLeadSearch {

    /**
     * Searches for Contacts and Leads where the first or last name matches a given string.
     * @param searchString The text to search for in name fields.
     * @return A list containing a list of matching Contacts and a list of matching Leads.
     */
    public static List<List<sObject>> searchContactsAndLeads(String searchString) {
        
        // Construct the SOSL query string.
        // We bind the searchString variable using the colon (:) notation.
        String searchQuery = 'FIND :searchString IN Name Fields RETURNING Contact(Name), Lead(Name)';

        // Execute the SOSL query. The result is a list of lists of sObjects.
        List<List<sObject>> searchResults = Search.query(searchQuery);
        
        return searchResults;
    }
}