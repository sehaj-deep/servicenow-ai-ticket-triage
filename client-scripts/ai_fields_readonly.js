// Client Script: "AI fields read-only"
// Table: AI Ticket | Type: onLoad
function onLoad() {
    var aiFields = ['ai_category', 'ai_priority', 'ai_summary', 'ai_confidence', 'ai_raw'];
    for (var i = 0; i < aiFields.length; i++) {
        g_form.setReadOnly(aiFields[i], true);
    }
    var status = g_form.getValue('ai_status');
    if (status == 'needs_review') {
        g_form.addInfoMessage('AI triage is waiting for human review.');
    } else if (status == 'error') {
        g_form.addErrorMessage('AI triage failed. See AI Raw Response for details.');
    }
}
