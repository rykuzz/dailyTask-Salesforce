trigger ClosedOpportunityTrigger on Opportunity (after insert, after update) {

    // Create a list to hold the new tasks. This is the key to bulkification.
    // We will add all tasks to this list and insert them in a single DML call.
    List<Task> tasksToCreate = new List<Task>();

    // Loop through all the opportunities that fired the trigger.
    for (Opportunity opp : Trigger.new) {

        // For updates, get the old version of the record for comparison.
        Opportunity oldOpp = Trigger.isUpdate ? Trigger.oldMap.get(opp.Id) : null;

        // Check the condition: Is the stage 'Closed Won' now,
        // and was it something different before (or is this a new record)?
        // This prevents creating duplicate tasks if a Closed Won opp is edited again.
        if (opp.StageName == 'Closed Won' && (Trigger.isInsert || oldOpp.StageName != 'Closed Won')) {

            // Create a new Task in memory (but don't insert it yet).
            Task followUp = new Task(
                Subject = 'Follow Up Test Task',
                WhatId = opp.Id // Associates the task with the opportunity
            );

            // Add the new task to our list.
            tasksToCreate.add(followUp);
        }
    }

    // After the loop, perform a single DML operation on the entire list of new tasks.
    // This is what makes the trigger "bulk safe".
    if (!tasksToCreate.isEmpty()) {
        insert tasksToCreate;
    }
}