// Business Rule: "AI triage on insert"
// Table: AI Ticket | When: async | Insert: true | Update: false | Advanced: true
(function executeRule(current, previous) {
    var out;
    try {
        out = new OllamaTriage().triage(current.getValue('short_description'),
                                        current.getValue('description') || '');
    } catch (e) {
        out = { ok: false, error: 'Exception: ' + e };
    }

    // Seconds spent waiting on the LLM call (timing only, not used for routing).
    if (out.latency != null) {
        current.setValue('ai_latency', out.latency);
    }

    if (!out.ok) {
        current.setValue('ai_status', 'error');
        current.setValue('ai_raw', (out.error || '') + ' ' + (out.raw || ''));
        gs.error('AI triage failed for ' + current.getValue('number') + ': ' + out.error);
        current.update();
        return;
    }

    current.setValue('ai_category', out.category);
    current.setValue('ai_priority', out.priority);
    current.setValue('ai_summary', out.summary);
    current.setValue('ai_confidence', out.confidence);
    current.setValue('ai_raw', out.raw);

    // Humans review anything urgent or anything the model is unsure about.
    var needsReview = out.priority <= 2 || out.confidence < 0.7;
    current.setValue('ai_status', needsReview ? 'needs_review' : 'triaged');
    current.update();
})(current, previous);
