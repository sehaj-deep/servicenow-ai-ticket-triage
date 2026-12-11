// Business Rule: "Block approval of incomplete AI triage"
// Table: AI Ticket | When: before | Update: true | Advanced: true
(function executeRule(current, previous) {
    if (current.getValue('ai_status') != 'approved') return;
    if (previous.getValue('ai_status') == 'approved') return;

    if (!current.getValue('ai_category') || !current.getValue('ai_summary')) {
        gs.addErrorMessage('Cannot approve: AI category or summary is missing. Re-run triage or fill them in.');
        current.setAbortAction(true);
    }
})(current, previous);
