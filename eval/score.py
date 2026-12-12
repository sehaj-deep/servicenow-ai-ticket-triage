# Score eval/results.csv against eval/answer_key.csv. Usage: python3 eval/score.py <repo dir>
# Prints the metrics, the priority confusion matrix and every mistake, and writes eval/summary.json.
import csv, json, sys, statistics
repo = sys.argv[1]
key = {r['id']: r for r in csv.DictReader(open(f'{repo}/eval/answer_key.csv'))}
tix = {r['id']: r for r in csv.DictReader(open(f'{repo}/eval/tickets.csv'))}
res = {r['id']: r for r in csv.DictReader(open(f'{repo}/eval/results.csv'))}
n = len(key); ok = [i for i in key if res[i]['ai_status'] != 'error']
cat_ok = [i for i in ok if res[i]['ai_category'] == key[i]['category']]
pri_ok = [i for i in ok if int(res[i]['ai_priority']) == int(key[i]['priority'])]
both_ok = [i for i in ok if i in cat_ok and i in pri_ok]
within1 = [i for i in ok if abs(int(res[i]['ai_priority']) - int(key[i]['priority'])) <= 1]
lat = [float(res[i]['ai_latency']) for i in key if res[i]['ai_latency']]
urgent = [i for i in key if int(key[i]['priority']) <= 2]
missed = [i for i in urgent if i in ok and int(res[i]['ai_priority']) >= 3]
missed_noreview = [i for i in missed if res[i]['ai_status'] != 'needs_review']
review = [i for i in ok if res[i]['ai_status'] == 'needs_review']
lowconf = [i for i in ok if float(res[i]['ai_confidence']) < 0.7]
wrong = [i for i in ok if i not in both_ok]
wrong_reviewed = [i for i in wrong if res[i]['ai_status'] == 'needs_review']
over = [i for i in ok if int(res[i]['ai_priority']) < int(key[i]['priority'])]
under = [i for i in ok if int(res[i]['ai_priority']) > int(key[i]['priority'])]
tricky = [i for i in key if key[i]['tricky']]
def acc(lst, sub): sub=[i for i in sub if i in ok]; return f"{len([i for i in sub if i in lst])}/{len(sub)}"
out = {
 'tickets': n, 'errors': n-len(ok),
 'category_acc': f"{len(cat_ok)}/{len(ok)}", 'priority_acc': f"{len(pri_ok)}/{len(ok)}",
 'both_acc': f"{len(both_ok)}/{len(ok)}", 'priority_within_1': f"{len(within1)}/{len(ok)}",
 'priority_too_high': len(over), 'priority_too_low': len(under),
 'latency_median': statistics.median(lat) if lat else None,
 'latency_min': min(lat) if lat else None, 'latency_max': max(lat) if lat else None,
 'latency_p90': sorted(lat)[int(0.9*len(lat))-1] if lat else None,
 'urgent': len(urgent), 'urgent_marked_routine': missed, 'urgent_routine_skipped_review': missed_noreview,
 'sent_to_review': len(review), 'low_conf_fired': lowconf,
 'conf_min': min(float(res[i]['ai_confidence']) for i in ok), 'conf_max': max(float(res[i]['ai_confidence']) for i in ok),
 'wrong': len(wrong), 'wrong_reviewed': len(wrong_reviewed), 'wrong_not_reviewed': [i for i in wrong if i not in wrong_reviewed],
 'tricky_cat': acc(cat_ok, tricky), 'tricky_pri': acc(pri_ok, tricky),
 'plain_cat': acc(cat_ok, [i for i in key if not key[i]['tricky']]), 'plain_pri': acc(pri_ok, [i for i in key if not key[i]['tricky']]),
 'approvals_created': sum(int(res[i]['approvals']) for i in key),
}
for k,v in out.items(): print(k, v)
print('\nCONFUSION priority (key rows x AI cols)')
for kp in range(1,5):
    print(kp, [len([i for i in ok if int(key[i]['priority'])==kp and int(res[i]['ai_priority'])==ap]) for ap in range(1,5)])
print('\nMISTAKES')
for i in wrong:
    print(i, key[i]['tricky'] or '-', f"key={key[i]['category']}/P{key[i]['priority']}", f"ai={res[i]['ai_category']}/P{res[i]['ai_priority']}", res[i]['ai_confidence'], res[i]['ai_status'], '|', tix[i]['short_description'])
json.dump(out, open(f'{repo}/eval/summary.json','w'), indent=1)
