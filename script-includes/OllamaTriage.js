// Script Include: OllamaTriage (scoped, "This application scope only")
// Replace SCOPE with your app scope, e.g. x_123456_ai_ticket
var OllamaTriage = Class.create();
OllamaTriage.prototype = {

    CATEGORIES: ['Pharmacy Systems', 'Ordering & Inventory', 'Access & Accounts',
                 'Network', 'Hardware', 'Software', 'Other'],

    initialize: function() {
        this.apiKey = gs.getProperty('SCOPE.ollama_api_key');
        this.model = gs.getProperty('SCOPE.ollama_model', 'gpt-oss:120b');
    },

    triage: function(shortDesc, desc) {
        var system =
            'You triage IT support tickets for a pharmaceutical distribution company. ' +
            'Reply with JSON only, no other text, using exactly these keys: ' +
            '"category" (one of: ' + this.CATEGORIES.join(', ') + '), ' +
            '"priority" (integer 1-4, where 1 = many users or patient-facing systems down, ' +
            '4 = cosmetic or single-user request), ' +
            '"summary" (one sentence, max 25 words), ' +
            '"confidence" (number 0-1, how sure you are of the category and priority).';

        var body = {
            model: this.model,
            stream: false,
            format: 'json',
            messages: [
                { role: 'system', content: system },
                { role: 'user', content: 'Short description: ' + shortDesc + '\nDescription: ' + desc }
            ]
        };

        var r = new sn_ws.RESTMessageV2();
        r.setEndpoint('https://ollama.com/api/chat');
        r.setHttpMethod('post');
        r.setRequestHeader('Content-Type', 'application/json');
        r.setRequestHeader('Authorization', 'Bearer ' + this.apiKey);
        r.setRequestBody(JSON.stringify(body));
        r.setHttpTimeout(60000);

        // Timing only: log the start and end of the LLM call and return its duration.
        // Nothing below changes what is sent to the model or how the reply is handled.
        var start = new GlideDateTime();
        gs.info('OllamaTriage: LLM call start ' + start.getValue());
        var res = r.execute();
        var end = new GlideDateTime();
        var latency = (end.getNumericValue() - start.getNumericValue()) / 1000;
        gs.info('OllamaTriage: LLM call end ' + end.getValue() + ' (' + latency + ' s)');

        var status = res.getStatusCode();
        var text = res.getBody();
        if (status != 200) {
            return { ok: false, latency: latency,
                     error: 'HTTP ' + status + ': ' + String(text).substring(0, 500) };
        }

        var content, result;
        try {
            content = JSON.parse(text).message.content;
            var out = JSON.parse(content);
            result = this._validate(out, content);
        } catch (e) {
            result = { ok: false, error: 'Parse error: ' + e + ' | ' + String(content || text).substring(0, 500) };
        }
        result.latency = latency;
        return result;
    },

    // Do not trust the model blindly: check every field before it touches the record.
    _validate: function(out, raw) {
        var p = parseInt(out.priority, 10);
        var c = parseFloat(out.confidence);
        if (this.CATEGORIES.indexOf(out.category) < 0) {
            return { ok: false, error: 'Unknown category: ' + out.category, raw: raw };
        }
        if (isNaN(p) || p < 1 || p > 4) {
            return { ok: false, error: 'Bad priority: ' + out.priority, raw: raw };
        }
        if (!out.summary || String(out.summary).length < 5) {
            return { ok: false, error: 'Missing summary', raw: raw };
        }
        if (isNaN(c) || c < 0 || c > 1) { c = 0; }
        return { ok: true, category: out.category, priority: p,
                 summary: String(out.summary).substring(0, 1000), confidence: c, raw: raw };
    },

    type: 'OllamaTriage'
};
