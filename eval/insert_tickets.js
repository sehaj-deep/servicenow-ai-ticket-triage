// Background script (app scope): insert the 50 evaluation tickets.
// The async insert rule triages each one; correlation_id tags the row and is not sent to the model.
var TABLE = 'SCOPE_ai_ticket';
var tickets = [
[
"EVAL-01",
"Excel price list macro broken",
"The price list macro in Excel throws 'Runtime error 1004' since Office was updated. I can do the steps by hand, it just takes longer."
],
[
"EVAL-02",
"VPN dropping for remote customer service team",
"The 12 people on the remote customer service team keep getting disconnected from VPN every few minutes. They can reconnect, but customer calls are dropping."
],
[
"EVAL-03",
"Scanners dead on packing line 3",
"All four handheld scanners on packing line 3 at the Brampton DC won't power on after the charging dock failed. Line 3 is stopped; lines 1 and 2 are running."
],
[
"EVAL-04",
"Slow Wi-Fi in boardroom B",
"Wi-Fi in boardroom B is very slow and video calls freeze. Other rooms are fine."
],
[
"EVAL-05",
"All Quebec stores offline",
"Every store in the Quebec region lost its connection to head office at 10:40. Point of sale and pharmacy systems are running in offline mode and cannot check insurance."
],
[
"EVAL-06",
"Recalled lot still being shipped",
"Lot 44821 of an insulin product was recalled this morning, but the warehouse system still lets it be picked and shipped to pharmacies. Several orders already went out."
],
[
"EVAL-07",
"Pharmacist locked out before shift",
"The only pharmacist on duty at Store 52 is locked out of their account after a password change. The pharmacy can't dispense until they get back in."
],
[
"EVAL-08",
"Error",
"Getting an error when I open stuff. Screenshot attached."
],
[
"EVAL-09",
"Laptop battery drains in an hour",
"My laptop battery goes from full to empty in about an hour. It works fine plugged in."
],
[
"EVAL-10",
"Column missing from daily fill report",
"The end-of-day fill report for Store 77 no longer shows the technician initials column. The rest of the report is fine. We use it for the weekly audit."
],
[
"EVAL-11",
"internet slow",
"internet slow again today"
],
[
"EVAL-12",
"Password expired on shared receiving account",
"The shared login used on the receiving desk at the Ottawa DC says the password expired. We are using a supervisor's login for now."
],
[
"EVAL-13",
"Wrong strength printed on prescription labels",
"The label module is printing the strength from the previous prescription on new labels at several stores. Two patients nearly received the wrong strength this morning."
],
[
"EVAL-14",
"Server room air conditioning off",
"The air conditioning in the head office server room has been off since this morning and the room is at 31 degrees C. Servers are still running."
],
[
"EVAL-15",
"MFA codes not working on new phone",
"I got a new phone and the authenticator codes don't work anymore. I can still log in from my office desktop, which remembers me."
],
[
"EVAL-16",
"Refill reminders not sending to patients",
"Automated refill reminder emails and texts stopped going out yesterday at Store 118. Patients can still call in refills by phone."
],
[
"EVAL-17",
"Store billed twice for IT support",
"Our store was billed twice for IT support in the November chargeback. Please check before month-end close."
],
[
"EVAL-18",
"Add Priya to the regional sales dashboard",
"Please give Priya Shah read access to the regional sales dashboard. They start on the team next month."
],
[
"EVAL-19",
"Order confirmation emails missing PO number",
"Customer order confirmation emails no longer include the purchase order number. A few customers have asked about it. The orders themselves are fine."
],
[
"EVAL-20",
"Hospital orders not reaching the distribution center",
"No orders from any hospital customer have reached the Brampton distribution center since 2am. EDI shows them as sent. Hospitals expect next-morning delivery of medications."
],
[
"EVAL-21",
"Add supplier name to reorder suggestions screen",
"It would be nice to see the supplier name on the reorder suggestions screen. Just an idea."
],
[
"EVAL-22",
"Clicked a link in a suspicious email",
"I clicked a link in an email that looked like it came from our CEO and typed my password. Now I'm not sure it was real."
],
[
"EVAL-23",
"Receiving rejects new lot number format",
"Since one supplier changed its lot number format, the warehouse receiving screen rejects every pallet from that supplier. About 20 pallets are waiting on the dock."
],
[
"EVAL-24",
"Guest Wi-Fi password",
"What's the guest Wi-Fi password this month? We have visitors on Thursday."
],
[
"EVAL-25",
"Burning smell from UPS in comms closet",
"There's a burning smell coming from the UPS in the comms closet at Store 88 and it keeps beeping. Everything is still running."
],
[
"EVAL-26",
"Contractor account still active",
"A contractor whose contract ended last Friday still logged in to the customer pricing database yesterday. Please disable the account."
],
[
"EVAL-27",
"Mouse scroll wheel squeaks",
"My mouse scroll wheel squeaks loudly. It works fine, it's just annoying."
],
[
"EVAL-28",
"Files on shared drive being renamed",
"Files on the shared S: drive at head office are being renamed to .locked and a note appeared asking for bitcoin. More files change every minute."
],
[
"EVAL-29",
"Insurance claims very slow at one pharmacy",
"At Store 305 third-party insurance claims take 3 to 4 minutes to come back instead of a few seconds. Prescriptions are still being filled but the line is long."
],
[
"EVAL-30",
"Where do I order business cards?",
"Where do I order new business cards? My title changed."
],
[
"EVAL-31",
"Stock levels not updating for Store 214",
"The store's on-hand quantities haven't refreshed since Monday, so automatic reorders aren't being created. Staff are placing orders by hand for now."
],
[
"EVAL-32",
"Training session on new ordering portal",
"Our team of 8 at the Winnipeg office would like a training session on the new ordering portal before it goes live next month."
],
[
"EVAL-33",
"Bigger font on patient counseling sheet",
"Can the patient counseling printout use a bigger font? Some older patients find it hard to read. Not urgent."
],
[
"EVAL-34",
"Dispensing system down at all Ontario pharmacies",
"Since 8am none of our 40 retail pharmacies in Ontario can open the dispensing application. Pharmacists cannot fill prescriptions and patients are waiting at the counter."
],
[
"EVAL-35",
"Nobody can sign in, SSO error",
"Everyone at head office gets 'SAML assertion invalid' when signing in through single sign-on since 9:15. About 600 staff can't reach email or any business app."
],
[
"EVAL-36",
"Pharmacies can't print labels",
"None of the pharmacies on the east coast can print prescription labels. The printers print test pages fine, but jobs from the dispensing system never arrive. The network team says a firewall change went in last night."
],
[
"EVAL-37",
"Request for a second monitor",
"Could I get a second monitor for my desk? I'm doing more spreadsheet work now."
],
[
"EVAL-38",
"Echo on my Teams calls",
"On Teams calls people hear an echo of their own voice when talking to me. Started this week."
],
[
"EVAL-39",
"Email down for customer service team",
"Since 7am the 30 customer service agents can't send or receive email in Outlook or webmail. Hospital customers email their orders to this team."
],
[
"EVAL-40",
"Calgary DC running on backup internet line",
"The main internet link at the Calgary DC failed and we're on the backup line. Everything works but slowly, and the backup has no redundancy."
],
[
"EVAL-41",
"printer",
"printer not working"
],
[
"EVAL-42",
"Install Adobe Acrobat Pro",
"Please install Acrobat Pro on my laptop so I can edit PDFs from suppliers."
],
[
"EVAL-43",
"How do I set an out-of-office in Teams?",
"How do I set an out-of-office message in Teams? I'm away next week."
],
[
"EVAL-44",
"numbers don't match",
"The counts in the system don't match what's on the shelf in aisle 12 at the Mississauga DC. Not sure since when."
],
[
"EVAL-45",
"pharmacy thing acting weird again",
"Same issue as last week with the Rx screen, it freezes for a bit sometimes. Works again after a minute."
],
[
"EVAL-46",
"Customer pricing tool error after release",
"After last night's release, the customer pricing tool shows 'Object reference not set' for every quote. The sales team of 25 can't send quotes today."
],
[
"EVAL-47",
"Disposal of old laptops",
"We have 15 old laptops in a cupboard at Store 9. How do we get them disposed of securely?"
],
[
"EVAL-48",
"Fridge temperature sensors stopped reporting",
"After a firmware update was pushed to the fridge sensors overnight, the temperature sensors on vaccine and insulin fridges at all 25 pharmacies in Manitoba stopped reporting at 6am. We can't confirm the medication is stored safely."
],
[
"EVAL-49",
"access",
"need access to the thing Mark has. thanks"
],
[
"EVAL-50",
"Quick question about the controlled substance log",
"Quick question, is it normal that the narcotics count screen shows zero for every item at every store since this morning's update? Pharmacists can't complete the required counts or dispense Schedule II drugs."
]
];
var chk = new GlideRecord(TABLE); chk.addQuery('correlation_id', 'STARTSWITH', 'EVAL-'); chk.query();
if (chk.hasNext()) { gs.info('ABORT: evaluation tickets already exist'); } else {
var n = 0;
for (var i = 0; i < tickets.length; i++) {
    var gr = new GlideRecord(TABLE);
    gr.initialize();
    gr.setValue('correlation_id', tickets[i][0]);
    gr.setValue('short_description', tickets[i][1]);
    gr.setValue('description', tickets[i][2]);
    if (gr.insert()) n++;
}
gs.info('Inserted ' + n + ' evaluation tickets at ' + new GlideDateTime().getValue());
}
