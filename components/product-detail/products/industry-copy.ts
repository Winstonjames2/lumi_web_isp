type Bilingual = readonly [english: string, myanmar: string];
type IndustryCopy = {
  audience: Bilingual;
  promise: Bilingual;
  scenario: Bilingual;
  evaluate: Bilingual;
  callToAction: Bilingual;
  faq: ReadonlyArray<{ question: Bilingual; answer: Bilingual }>;
};

export const industryCopy = {
  "warehouse-plus": {
    audience: ["For warehouse managers, wholesalers, and retailers with more than one stock location", "ဂိုဒေါင်တာဝန်ခံများ၊ လက်ကားနှင့် ဆိုင်ခွဲရှိ လက်လီလုပ်ငန်းများအတွက်"],
    promise: ["Know what is on hand before you promise stock", "ရောင်းချမီ အမှန်တကယ် ရှိသည့် ကုန်လက်ကျန်ကို သိပါ"],
    scenario: ["A Yangon branch needs stock from Mandalay. Record the transfer when it leaves, confirm it when it arrives, and investigate any quantity difference before the next order is promised.", "ရန်ကုန်ဆိုင်ခွဲက မန္တလေးမှ ကုန်ပစ္စည်း တောင်းပါက ထုတ်ပို့ချိန် မှတ်တမ်းတင်ပြီး ရောက်ရှိချိန် အတည်ပြုပါ။ နောက်မှာယူမှုကို လက်ခံမီ အရေအတွက် ကွာခြားမှုကို စစ်ဆေးပါ။"],
    evaluate: ["Start with a small group of frequently moved items. Follow one transfer all the way through and compare the recorded balance with a physical count.", "မကြာခဏ ရွှေ့ပြောင်းရသော ပစ္စည်းအနည်းငယ်ဖြင့် စတင်ပါ။ ကုန်ရွှေ့ပြောင်းမှုတစ်ခုကို အစမှအဆုံး စစ်ဆေးပြီး လက်တွေ့ရေတွက်မှုနှင့် စာရင်းလက်ကျန်ကို တိုက်ဆိုင်ပါ။"],
    callToAction: ["Put one warehouse transfer to the test", "ဂိုဒေါင်ကြား ကုန်ရွှေ့ပြောင်းမှုတစ်ခုကို စမ်းသပ်ပါ"],
    faq: [
      { question: ["Can I review balances by warehouse or branch?", "ဂိုဒေါင် သို့မဟုတ် ဆိုင်ခွဲအလိုက် ကုန်လက်ကျန် ကြည့်နိုင်ပါသလား။"], answer: ["Yes. Review the available quantity for each location so a branch transfer can be planned from the right source.", "ရပါသည်။ မှန်ကန်သော နေရာမှ ကုန်ပစ္စည်း ရွှေ့ပြောင်းနိုင်ရန် နေရာတစ်ခုချင်း၏ လက်ကျန်ကို ကြည့်နိုင်သည်။"] },
      { question: ["How do we handle a short receipt?", "ကုန်ပစ္စည်း မပြည့်ဘဲ ရောက်ပါက မည်သို့ ကိုင်တွယ်ရမည်နည်း။"], answer: ["Compare the quantity dispatched with the quantity received and investigate the difference before confirming the final count.", "ထုတ်ပို့သည့် အရေအတွက်နှင့် လက်ခံရရှိသည့် အရေအတွက်ကို တိုက်ဆိုင်ပြီး စာရင်းအတည်မပြုမီ ကွာခြားချက်ကို စစ်ဆေးပါ။"] },
      { question: ["Do we need to load our full stock list for the trial?", "စမ်းသပ်ရန် ကုန်စာရင်း အားလုံး ထည့်ရပါသလား။"], answer: ["Start with a few sample items and two locations. A receipt, a transfer, and a count will show whether the workflow fits your team.", "နမူနာပစ္စည်း အနည်းငယ်နှင့် နေရာနှစ်ခုဖြင့် စတင်နိုင်ပါသည်။ လက်ခံခြင်း၊ ရွှေ့ပြောင်းခြင်းနှင့် ရေတွက်ခြင်းတို့ကို စမ်းသပ်ပါ။"] },
    ],
  },
  "fleet-tracking": {
    audience: ["For dispatch teams running shared vehicles and repeat delivery routes", "ယာဉ်များ မျှဝေသုံးပြီး ပုံမှန် လမ်းကြောင်းများ စီမံသည့် ပို့ဆောင်ရေးအဖွဲ့များအတွက်"],
    promise: ["Give dispatch one record of every trip", "ခရီးစဉ်တိုင်းအတွက် ပို့ဆောင်ရေး မှတ်တမ်းတစ်ခု ထားပါ"],
    scenario: ["The morning dispatcher assigns a truck and driver. When a stop runs late, the afternoon team can see the planned time, actual arrival, and what still needs a follow-up.", "နံနက်ပိုင်း တာဝန်ခံက ယာဉ်နှင့် ယာဉ်မောင်း သတ်မှတ်ပါသည်။ ရပ်နားရာတစ်ခု နောက်ကျပါက မွန်းလွဲပိုင်းအဖွဲ့က စီစဉ်ချိန်၊ ရောက်ရှိချိန်နှင့် ဆက်လက် လုပ်ဆောင်ရမည့် အချက်များကို ကြည့်နိုင်သည်။"],
    evaluate: ["Use one repeat route with a few stops. Compare the planned and actual handoffs, then check the vehicle’s service record before assigning its next trip.", "ရပ်နားရာ အနည်းငယ်ပါသော ပုံမှန် ခရီးစဉ်တစ်ခုကို သုံးပါ။ စီစဉ်ထားသည့် အချိန်နှင့် လက်တွေ့အချိန်ကို တိုက်ဆိုင်ပြီး နောက်ခရီးစဉ်မတိုင်မီ ယာဉ်ပြုပြင်ထိန်းသိမ်းမှု မှတ်တမ်းကို စစ်ဆေးပါ။"],
    callToAction: ["Run your next route through Fleet Tracking", "နောက်ခရီးစဉ်ကို Fleet Tracking ဖြင့် စမ်းသပ်ပါ"],
    faq: [
      { question: ["What does trip tracking show?", "ခရီးစဉ် စောင့်ကြည့်မှုတွင် ဘာတွေ ကြည့်နိုင်ပါသလဲ။"], answer: ["It shows recorded dispatch and arrival milestones against the route plan. Use them to see missed stops, delays, and the latest reported progress.", "လမ်းကြောင်းအစီအစဉ်နှင့် ထွက်ခွာချိန်၊ ရောက်ရှိချိန် မှတ်တမ်းတို့ကို တိုက်ဆိုင်ကြည့်နိုင်သည်။ လွတ်သွားသော နေရာများ၊ နောက်ကျမှုများနှင့် နောက်ဆုံး အခြေအနေကို သိနိုင်သည်။"] },
      { question: ["Can I check maintenance before dispatch?", "မထွက်ခွာမီ ယာဉ်ထိန်းသိမ်းမှု အခြေအနေ စစ်ဆေးနိုင်ပါသလား။"], answer: ["Review mileage and service dates before assigning the vehicle. This gives dispatch and fleet staff a common record for the handover.", "ယာဉ်သတ်မှတ်ခြင်း မပြုမီ ခရီးအကွာအဝေးနှင့် ပြုပြင်ထိန်းသိမ်းရက်တို့ကို စစ်ဆေးနိုင်သည်။"] },
      { question: ["What should our team test first?", "ကျွန်ုပ်တို့အဖွဲ့ ဘာကို အရင် စမ်းသပ်သင့်ပါသလဲ။"], answer: ["Assign one driver and one vehicle to a route your team already knows. Record departure, several stops, and arrival, and then review whether the handover has enough context.", "အဖွဲ့နှင့် ရင်းနှီးသည့် လမ်းကြောင်းတစ်ခုကို ယာဉ်နှင့် ယာဉ်မောင်း သတ်မှတ်ပါ။ ထွက်ခွာခြင်း၊ ရပ်နားခြင်းနှင့် ရောက်ရှိခြင်းကို မှတ်တမ်းတင်ပြီး လွှဲပြောင်းရန် အချက်အလက် ပြည့်စုံမှုကို စစ်ဆေးပါ။"] },
    ],
  },
  "hr-payroll": {
    audience: ["For HR, supervisors, and finance teams that share a payroll deadline", "လစာပိတ်ရက် တူညီသည့် လူ့စွမ်းအား၊ ကြီးကြပ်ရေးနှင့် ဘဏ္ဍာရေးအဖွဲ့များအတွက်"],
    promise: ["Give payroll a clear record to review", "လစာတွက်ချက်မှု စစ်ဆေးရန် ရှင်းလင်းသော မှတ်တမ်း ထားပါ"],
    scenario: ["Before payroll closes, check one employee’s attendance exceptions and approved leave. Review the draft salary in MMK and hand finance a record that explains the changes.", "လစာစာရင်း မပိတ်မီ ဝန်ထမ်းတစ်ဦး၏ တက်ရောက်မှု ကွာဟချက်နှင့် အတည်ပြုထားသော ခွင့်ကို စစ်ဆေးပါ။ လစာမူကြမ်းကို ကျပ်ငွေဖြင့် ကြည့်ပြီး ပြောင်းလဲမှု အကြောင်းရင်းပါသည့် မှတ်တမ်းကို ဘဏ္ဍာရေးထံ ပို့ပါ။"],
    evaluate: ["Rehearse a past pay period with sample employee records. Check the attendance-to-payroll handoff before inviting the wider team.", "နမူနာ ဝန်ထမ်းမှတ်တမ်းဖြင့် ယခင် လစာကာလတစ်ခုကို စမ်းသပ်ပါ။ အဖွဲ့တစ်ခုလုံး အသုံးမပြုမီ တက်ရောက်မှုမှ လစာစာရင်းသို့ လွှဲပြောင်းမှုကို စစ်ဆေးပါ။"],
    callToAction: ["Rehearse a payroll close with your team", "သင့်အဖွဲ့နှင့် လစာစာရင်းပိတ်ခြင်း စမ်းသပ်ပါ"],
    faq: [
      { question: ["Can I review payroll in Myanmar kyat?", "လစာစာရင်းကို မြန်မာကျပ်ဖြင့် ကြည့်နိုင်ပါသလား။"], answer: ["Yes. Use the MMK draft salary summary as the handoff for your finance reviewer.", "ရပါသည်။ ဘဏ္ဍာရေး တာဝန်ခံထံ လွှဲပြောင်းရာတွင် ကျပ်ငွေဖြင့် ပြုစုထားသည့် လစာမူကြမ်းကို သုံးနိုင်သည်။"] },
      { question: ["Where do attendance and leave fit into payroll?", "တက်ရောက်မှုနှင့် ခွင့်ကို လစာကိစ္စတွင် မည်သို့ သုံးပါသလဲ။"], answer: ["Review attendance exceptions and approved leave before finalising the payroll draft so your reviewer can see the records behind each adjustment.", "ပြင်ဆင်ချက်များနှင့် သက်ဆိုင်သော မှတ်တမ်းကို သိနိုင်ရန် လစာမူကြမ်း မပိတ်မီ တက်ရောက်မှု ကွာဟချက်နှင့် အတည်ပြုခွင့်များကို စစ်ဆေးပါ။"] },
      { question: ["Should we use real employee data in the trial?", "စမ်းသပ်စဉ် ဝန်ထမ်း အချက်အလက် အမှန် သုံးသင့်ပါသလား။"], answer: ["Use a small set of fictional employee records first. Include a normal pay period and one leave or attendance exception to test the handoff.", "နမူနာ ဝန်ထမ်းမှတ်တမ်း အနည်းငယ်ဖြင့် အရင် စမ်းသပ်ပါ။ ပုံမှန် လစာကာလတစ်ခုနှင့် ခွင့် သို့မဟုတ် တက်ရောက်မှု ကွာဟချက်တစ်ခု ထည့်သွင်းပါ။"] },
    ],
  },
  "financial-suite": {
    audience: ["For owners and finance teams following customer and supplier balances in MMK", "ဖောက်သည်နှင့် ပေးသွင်းသူ စာရင်းလက်ကျန်များကို ကျပ်ငွေဖြင့် ကြည့်ရှုသည့် လုပ်ငန်းရှင်နှင့် ဘဏ္ဍာရေးအဖွဲ့များအတွက်"],
    promise: ["Know which balances still need attention", "ဆက်လက် စစ်ဆေးရမည့် လက်ကျန်ငွေများကို သိပါ"],
    scenario: ["At month-end, match a customer receipt to its invoice, check the supplier bills coming due, and review the balances still open before closing the period.", "လကုန်တွင် ဖောက်သည် ပေးချေငွေနှင့် ငွေတောင်းခံလွှာကို တိုက်ဆိုင်ပါ။ ပေးသွင်းသူထံ မကြာမီ ပေးရမည့် ငွေနှင့် ကျန်ရှိသော လက်ကျန်ကို စာရင်းမပိတ်မီ စစ်ဆေးပါ။"],
    evaluate: ["Try a handful of sales invoices and supplier bills from a sample period. Include a partial payment so the team can follow the remaining balance.", "နမူနာကာလတစ်ခုမှ ရောင်းချမှုနှင့် ပေးသွင်းသူ ငွေတောင်းခံလွှာ အနည်းငယ်ဖြင့် စမ်းပါ။ ကျန်ငွေကို စစ်ဆေးနိုင်ရန် တစ်စိတ်တစ်ပိုင်း ပေးချေမှုတစ်ခု ထည့်ပါ။"],
    callToAction: ["Review one month of sample transactions", "နမူနာ ငွေစာရင်းများကို တစ်လစာ စစ်ဆေးပါ"],
    faq: [
      { question: ["Can I track both customer and supplier balances?", "ဖောက်သည်နှင့် ပေးသွင်းသူ လက်ကျန်ငွေ နှစ်မျိုးလုံး ကြည့်နိုင်ပါသလား။"], answer: ["Yes. Record customer invoices and receipts, then review remaining supplier bills and their due dates in the same workflow.", "ရပါသည်။ ဖောက်သည် ငွေတောင်းခံမှုနှင့် လက်ခံမှုကို မှတ်တမ်းတင်ပြီး ပေးသွင်းသူထံ ပေးရန် ကျန်ငွေနှင့် ရက်စွဲကို ကြည့်နိုင်သည်။"] },
      { question: ["What can I use for a month-end review?", "လကုန် စာရင်းစစ်ဆေးရန် ဘာများ အသုံးပြုနိုင်ပါသလဲ။"], answer: ["Review remaining balances and outstanding items before closing. In the trial, compare those balances against the sample invoices and receipts you entered.", "စာရင်းမပိတ်မီ လက်ကျန်နှင့် မပြီးသေးသော စာရင်းများကို ကြည့်ပါ။ စမ်းသပ်ချိန်တွင် ထည့်ထားသော ငွေတောင်းခံလွှာနှင့် ပြေစာများဖြင့် တိုက်ဆိုင်ပါ။"] },
      { question: ["What currency do the product and plans use?", "ထုတ်ကုန်နှင့် အစီအစဉ်များတွင် ဘယ်ငွေကြေး သုံးပါသလဲ။"], answer: ["The workflow examples and plan prices on this page use Myanmar kyat (MMK). Use MMK amounts in your pilot to match the daily review.", "လုပ်ငန်းစဉ် နမူနာများနှင့် ဤစာမျက်နှာပေါ်ရှိ ဈေးနှုန်းများတွင် မြန်မာကျပ် (MMK) သုံးပါသည်။ စမ်းသပ်ရာတွင်လည်း ကျပ်ငွေဖြင့် ထည့်နိုင်ပါသည်။"] },
    ],
  },
} satisfies Record<string, IndustryCopy>;

export const trialFaq = {
  question: ["When does the free trial start?", "အခမဲ့ စမ်းသပ်ကာလ ဘယ်အချိန် စပါသလဲ။"],
  answer: ["The 60-day trial starts when Lumi approves your request and assigns a workspace. You can see the last day of access in the workspace’s Subscription tab.", "Lumi က တောင်းဆိုချက်ကို အတည်ပြုပြီး ERP ဝန်ဆောင်မှု သတ်မှတ်ပေးချိန်တွင် ရက် ၆၀ အခမဲ့ စမ်းသပ်ကာလ စတင်ပါသည်။ နောက်ဆုံး အသုံးပြုနိုင်မည့်ရက်ကို အစီအစဉ် တဘ်တွင် ကြည့်နိုင်သည်။"],
} satisfies IndustryCopy["faq"][number];
