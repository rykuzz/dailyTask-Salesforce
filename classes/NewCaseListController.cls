public class NewCaseListController {

    // This public method is automatically called by the Visualforce page
    // because its name matches the page's reference: {!newCases}
    public List<Case> getNewCases() {
        List<Case> newCaseList;

        // Use a SOQL query to find cases with a status of 'New'
        // and retrieve their ID and CaseNumber.
        newCaseList = [
            SELECT Id, CaseNumber 
            FROM Case 
            WHERE Status = 'New'
            ORDER BY CreatedDate DESC
        ];

        return newCaseList;
    }
}