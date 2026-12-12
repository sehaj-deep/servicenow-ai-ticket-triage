// Background script (app scope): print the AI fields of the 50 evaluation tickets, one JSON row each.
// Read-only. The output was copied into eval/results.csv.
var gr = new GlideRecord('SCOPE_ai_ticket');
gr.addQuery('correlation_id', 'STARTSWITH', 'EVAL-'); gr.orderBy('correlation_id'); gr.query();
var c = {};
while (gr.next()) {
  var ap = new GlideRecord('sysapproval_approver'); ap.addQuery('document_id', gr.getUniqueValue()); ap.query();
  var o = { id: gr.getValue('correlation_id'), num: gr.getValue('number'), cat: gr.getValue('ai_category'),
    pri: gr.getValue('ai_priority'), conf: gr.getValue('ai_confidence'), st: gr.getValue('ai_status'),
    lat: gr.getValue('ai_latency'), appr: ap.getRowCount(), sum: gr.getValue('ai_summary'), sd: String(gr.getValue('short_description')).substring(0, 50),
    err: gr.getValue('ai_status') == 'error' ? String(gr.getValue('ai_raw')).substring(0, 200) : '' };
  c[o.st] = (c[o.st] || 0) + 1;
  gs.info('ROW ' + JSON.stringify(o));
}
gs.info('COUNTS ' + JSON.stringify(c));
