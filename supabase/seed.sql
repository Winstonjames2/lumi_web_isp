-- Lumi Compass | Sample data for the normalised Supabase schema.
-- Run lumi-setup.sql first in a fresh project, then run this file to populate it.
-- This script also applies the legacy subscription end-date backfill when needed.
-- Existing catalogue edits stay in place. Save any newly generated passwords privately.
begin;

select pg_advisory_xact_lock(hashtextextended('lumi-academic-demo-seed', 0));

create temporary table lumi_seed_products on commit drop as
with sample(slug, name, category, tagline_en, tagline_mm, summary_en, summary_mm, description_en, description_mm) as (
  values
    ('lumi-logistic-compass', 'Lumi Logistics Compass', 'Logistics',
     'Follow every delivery from receiving to handover.', 'ကုန်လက်ခံချိန်မှ လက်လွှဲချိန်အထိ ပို့ဆောင်မှုတိုင်းကို စောင့်ကြည့်ပါ။',
     'Connect receiving, inventory and dispatch for Myanmar distributors and transport teams.', 'မြန်မာနိုင်ငံရှိ ဖြန့်ချိရေးနှင့် သယ်ယူပို့ဆောင်ရေးအဖွဲ့များအတွက် ကုန်လက်ခံခြင်း၊ ကုန်စာရင်းနှင့် ပို့ဆောင်ခြင်းတို့ကို ချိတ်ဆက်ပါ။',
     'Record incoming goods, allocate stock to orders and prepare a dispatch list. Supervisors can review late deliveries and confirm that each handover was recorded.', 'ဝင်လာသောကုန်ပစ္စည်းများကို မှတ်တမ်းတင်ပြီး အမှာစာများအတွက် ကုန်ပစ္စည်းခွဲဝေကာ ပို့ဆောင်ရန်စာရင်းကို ပြင်ဆင်ပါ။ ကြီးကြပ်သူများသည် နောက်ကျသောပို့ဆောင်မှုနှင့် လက်လွှဲမှတ်တမ်းများကို စစ်ဆေးနိုင်ပါသည်။'),
    ('warehouse-plus', 'Lumi Warehouse Plus', 'Warehouse',
     'Know what is on hand and where it is stored.', 'လက်ကျန်ပမာဏနှင့် သိုလှောင်နေရာကို သိရှိပါ။',
     'Track stock across branches, record transfers and compare cycle counts with expected balances.', 'ဆိုင်ခွဲများရှိ ကုန်လက်ကျန်ကို စောင့်ကြည့်ပြီး ကုန်ရွှေ့ပြောင်းမှုများကို မှတ်တမ်းတင်ကာ ရေတွက်ရရှိသည့်ပမာဏနှင့် စာရင်းလက်ကျန်ကို တိုက်ဆိုင်စစ်ဆေးပါ။',
     'Set up locations, receive items into labelled bins and record branch transfers. Use cycle counts to investigate discrepancies before approving stock adjustments.', 'သိုလှောင်နေရာများကို သတ်မှတ်ပြီး အမှတ်အသားပါသောနေရာများတွင် ကုန်လက်ခံပါ။ ဆိုင်ခွဲကြား ရွှေ့ပြောင်းမှုများကို မှတ်တမ်းတင်ပြီး လက်ကျန်ပြင်ဆင်ချက်မပြုမီ ကွာဟချက်ကို စစ်ဆေးပါ။'),
    ('fleet-tracking', 'Lumi Fleet Tracking', 'Fleet',
     'Plan routes and give every trip a clear owner.', 'ခရီးစဉ်များကို စီစဉ်ပြီး တာဝန်ခံကို သတ်မှတ်ပါ။',
     'Assign vehicles and drivers, record trip milestones and follow up on overdue maintenance.', 'ယာဉ်နှင့် ယာဉ်မောင်းများကို တာဝန်ပေးပါ။ ခရီးစဉ်အခြေအနေများကို မှတ်တမ်းတင်ပြီး နောက်ကျနေသော ပြုပြင်ထိန်းသိမ်းမှုများကို စစ်ဆေးပါ။',
     'Build a daily trip sheet and record departure, arrival and delivery exceptions. Review mileage and service dates before assigning a vehicle to the next trip.', 'နေ့စဉ်ခရီးစဉ်စာရင်းကို ပြင်ဆင်ပြီး ထွက်ခွာချိန်၊ ရောက်ရှိချိန်နှင့် ပို့ဆောင်မှုအခက်အခဲများကို မှတ်တမ်းတင်ပါ။ နောက်ခရီးစဉ်အတွက် ယာဉ်မသတ်မှတ်မီ ခရီးအကွာအဝေးနှင့် ပြုပြင်ထိန်းသိမ်းမည့်ရက်ကို စစ်ဆေးပါ။'),
    ('hr-payroll', 'Lumi HR & Payroll', 'Human Resources',
     'Bring attendance, leave and pay review together.', 'တက်ရောက်မှု၊ ခွင့်နှင့် လစာစစ်ဆေးမှုတို့ကို တစ်နေရာတည်းတွင် စီမံပါ။',
     'Organize staff records and attendance, then prepare a monthly payroll review in MMK.', 'ဝန်ထမ်းမှတ်တမ်းနှင့် တက်ရောက်မှုစာရင်းများကို စီမံပြီး မြန်မာကျပ်ဖြင့် လစဉ်လစာစာရင်းကို ပြင်ဆင်ပါ။',
     'Maintain employee and department records, review leave and attendance exceptions, and check a draft payroll summary before the finance team receives it.', 'ဝန်ထမ်းနှင့် ဌာနမှတ်တမ်းများကို ထိန်းသိမ်းပါ။ ခွင့်နှင့် တက်ရောက်မှုဆိုင်ရာ ကွာဟချက်များကို စစ်ဆေးပြီး ဘဏ္ဍာရေးအဖွဲ့ထံ မပို့မီ လစာမူကြမ်းကို ပြန်လည်စစ်ဆေးပါ။'),
    ('financial-suite', 'Lumi Financial Suite', 'Finance',
     'Connect invoices, payments and period-end reports.', 'ငွေတောင်းခံလွှာ၊ ငွေပေးချေမှုနှင့် စာရင်းပိတ်အစီရင်ခံစာများကို ချိတ်ဆက်ပါ။',
     'Record sales and supplier bills in MMK, track outstanding balances and review month-end reports.', 'ရောင်းချမှုနှင့် ပေးသွင်းသူငွေတောင်းခံလွှာများကို မြန်မာကျပ်ဖြင့် မှတ်တမ်းတင်ပြီး ကျန်ငွေနှင့် လကုန်အစီရင်ခံစာများကို စစ်ဆေးပါ။',
     'Create invoices and record receipts, match supplier bills to payments, and compare open balances with the underlying records at month-end.', 'ငွေတောင်းခံလွှာများကို ဖန်တီးပြီး ငွေလက်ခံမှုကို မှတ်တမ်းတင်ပါ။ ပေးသွင်းသူငွေတောင်းခံလွှာများနှင့် ပေးချေမှုများကို တိုက်ဆိုင်စစ်ဆေးပြီး လကုန်တွင် ကျန်ငွေများကို မူရင်းမှတ်တမ်းနှင့် နှိုင်းယှဉ်ပါ။')
)
select * from sample;

insert into public.products (slug, name, category)
select slug, name, category from pg_temp.lumi_seed_products
on conflict (slug) do nothing;

insert into public.product_translations (product, language, tagline, summary, description)
select product.id, t.language, t.tagline, t.summary, t.description
from pg_temp.lumi_seed_products sample
join public.products product on product.slug = sample.slug
cross join lateral (values
  ('en', sample.tagline_en, sample.summary_en, sample.description_en),
  ('mm', sample.tagline_mm, sample.summary_mm, sample.description_mm)
) as t(language, tagline, summary, description)
on conflict (product, language) do nothing;

with rates(product_slug, starter, business, business_annual) as (
  values
    ('lumi-logistic-compass', 45000, 90000, 960000),
    ('warehouse-plus',       40000, 80000, 840000),
    ('fleet-tracking',       35000, 70000, 720000),
    ('hr-payroll',           30000, 65000, 660000),
    ('financial-suite',      50000, 95000, 990000)
)
insert into public.plans (product, name, price, billing_cycle)
select p.id, offer.name, offer.price, offer.cycle
from rates r join public.products p on p.slug = r.product_slug
cross join lateral (values
  ('Free Trial', 0, 'monthly'),
  ('Starter', r.starter, 'monthly'),
  ('Business', r.business, 'monthly'),
  ('Business', r.business_annual, 'annual')
) as offer(name, price, cycle)
where not exists (
  select 1 from public.plans old
  where old.product = p.id and old.name = offer.name and old.billing_cycle = offer.cycle
);

with destinations(product_slug, name, code) as (
  values
    ('lumi-logistic-compass', 'Lumi Logistics Workspace', 'logistics-demo'),
    ('warehouse-plus', 'Lumi Warehouse Workspace', 'warehouse-demo'),
    ('fleet-tracking', 'Lumi Fleet Workspace', 'fleet-demo'),
    ('hr-payroll', 'Lumi HR & Payroll Workspace', 'hr-demo'),
    ('financial-suite', 'Lumi Finance Workspace', 'finance-demo')
)
insert into public.instances (product, name, code, description)
select p.id, d.name, d.code, 'Workspace assigned to customers subscribed to ' || p.name || '.'
from destinations d join public.products p on p.slug = d.product_slug
on conflict (code) do nothing;

-- Catalogue-specific English and Myanmar editorial content.
create temporary table lumi_seed_posts on commit drop as
with posts(kind, slug, product_slug, title_en, excerpt_en, body_en, title_mm, excerpt_mm, body_mm, published, age_days) as (
  values
    ('insight', 'choosing-your-first-erp', null,
     'Choosing your first ERP service', 'Start with one workflow your team wants to improve.',
     $body$Ask the people who do the work to list the information they enter more than once. Pick one task, such as receiving goods or recording payments, and write down how long it takes today.

Compare that task with the product details and guides. Request a trial and rehearse the workflow with sample records. Measure the time and errors again before choosing a paid plan.$body$,
     'မိမိလုပ်ငန်းအတွက် ERP ရွေးချယ်ခြင်း', 'တိုးတက်စေလိုသော လုပ်ငန်းစဉ်တစ်ခုမှ စတင်ပါ။',
     $body$ထပ်ခါထပ်ခါ ဖြည့်သွင်းနေရသော အချက်အလက်များကို ဝန်ထမ်းများနှင့်အတူ စာရင်းပြုစုပါ။ ကုန်လက်ခံခြင်း သို့မဟုတ် ငွေလက်ခံမှုကဲ့သို့ လုပ်ငန်းတစ်ခုကို ရွေးပြီး လက်ရှိကြာချိန်ကို မှတ်တမ်းတင်ပါ။

ERP လုပ်ဆောင်ချက်များကို နှိုင်းယှဉ်ပြီး နမူနာအချက်အလက်ဖြင့် စမ်းသပ်ပါ။ အခပေးအစီအစဉ် မရွေးချယ်မီ ရရှိလာသည့် ရလဒ်ကို တိုင်းတာပါ။$body$, true, 18),
    ('insight', 'getting-started', null,
     'Getting started with Lumi', 'Create an account, request a plan and open your assigned service.',
     $body$1. Register for a Lumi account with your email and password.

2. Open Features, choose an ERP product and request its Free Trial or a paid plan. The request appears in the customer portal while a Lumi administrator reviews it.

3. After approval, open My ERP services and choose the assigned service. Use the support tab if you need help finding the service or understanding the request status.$body$,
     'Lumi ကို စတင်အသုံးပြုခြင်း', 'အကောင့်ဖွင့်ပြီး အစီအစဉ်တောင်းဆိုကာ သတ်မှတ်ပေးထားသော ERP ကို ဖွင့်ပါ။',
     $body$၁။ အီးမေးလ်နှင့် စကားဝှက်ဖြင့် Lumi အကောင့်ဖွင့်ပါ။

၂။ ERP ထုတ်ကုန်တစ်ခုကို ရွေးပြီး အခမဲ့စမ်းသပ်မှု သို့မဟုတ် အခပေးအစီအစဉ်ကို တောင်းဆိုပါ။ စီမံသူ စစ်ဆေးနေစဉ် တောင်းဆိုမှုအခြေအနေကို ဖောက်သည်ပေါ်တယ်တွင် ကြည့်နိုင်ပါသည်။

၃။ အတည်ပြုပြီးပါက မိမိ ERP ဝန်ဆောင်မှုများမှ သတ်မှတ်ပေးထားသော ဝန်ဆောင်မှုကို ဖွင့်ပါ။ အကူအညီလိုလျှင် ပံ့ပိုးမှုတောင်းဆိုနိုင်ပါသည်။$body$, true, 16),
    ('insight', 'dispatch-handover-checklist', null,
     'A checklist for dispatch handovers', 'Give the warehouse and driver the same list of orders before departure.',
     $body$Prepare one dispatch list with order references, quantities and destinations. At the loading area, reconcile that list with the packed goods and flag any short shipment before departure.

At handover, record the time, the person receiving the shipment and any exceptions. Review incomplete handovers the following morning.$body$,
     'ကုန်ပို့ဆောင်မှု လက်လွှဲစစ်ဆေးစာရင်း', 'ကားမထွက်မီ ဂိုဒေါင်အဖွဲ့နှင့် ယာဉ်မောင်းကို အမှာစာတစ်မျိုးတည်း ပေးပါ။',
     $body$ပို့ဆောင်မှုစာရင်းတွင် အမှာစာနံပါတ်၊ အရေအတွက်နှင့် ခရီးဆုံးနေရာကို ထည့်ပါ။ ကုန်တင်ချိန်တွင် ထုပ်ပိုးထားသော ပစ္စည်းနှင့် တိုက်ဆိုင်စစ်ဆေးပြီး မပြည့်စုံမှုများကို မှတ်သားပါ။

လက်လွှဲချိန်၊ လက်ခံသူနှင့် ပုံမှန်မဟုတ်သောအချက်များကို မှတ်တမ်းတင်ပါ။ နောက်နေ့မနက်တွင် မပြီးသေးသော လက်လွှဲမှုများကို ပြန်စစ်ပါ။$body$, true, 12),
    ('manual', 'logistics-record-a-dispatch', 'lumi-logistic-compass',
     'Prepare a sample dispatch', 'Use one fictional order to connect receiving, inventory and dispatch.',
     $body$1. Record receipt of 20 boxes of a sample item and verify the available stock.

2. Reserve 6 boxes for a fictional customer order. Add the order to a dispatch list with a destination and vehicle reference.

3. Record the handover and verify that the remaining stock is 14 boxes. If the total differs, check the receipt and dispatch quantities before adjusting stock.$body$,
     'နမူနာကုန်ပို့ဆောင်မှု ပြင်ဆင်ခြင်း', 'နမူနာအမှာစာတစ်ခုဖြင့် ကုန်လက်ခံခြင်း၊ ကုန်စာရင်းနှင့် ပို့ဆောင်ခြင်းကို လေ့လာပါ။',
     $body$၁။ နမူနာပစ္စည်း သေတ္တာ ၂၀ လက်ခံရရှိကြောင်း မှတ်တမ်းတင်ပြီး ကုန်လက်ကျန်ကို စစ်ဆေးပါ။

၂။ နမူနာအမှာစာအတွက် သေတ္တာ ၆ လုံး သီးသန့်ထားပြီး ပို့ရန်နေရာနှင့် ယာဉ်အမှတ်ကို ထည့်ပါ။

၃။ လက်လွှဲမှုကို မှတ်တမ်းတင်ပြီး သေတ္တာ ၁၄ လုံး ကျန်ကြောင်း စစ်ဆေးပါ။$body$, true, 9),
    ('insight', 'cycle-counts-for-small-warehouses', null,
     'Cycle counts for a small warehouse', 'Count a small selection of stock every week to catch discrepancies sooner.',
     $body$Start with fast-moving items or bins that regularly show unexplained shortages. Count each chosen bin when movements can be paused, then compare the result with the recorded balance.

Before adjusting stock, look for unposted receipts, incomplete transfers or a misplaced carton. Record the reason so repeated discrepancies can be investigated.$body$,
     'ဂိုဒေါင်ငယ်အတွက် အလှည့်ကျ ကုန်ရေတွက်ခြင်း', 'ကွာဟချက်ကို စောစီးစွာ သိနိုင်ရန် အပတ်စဉ် ပစ္စည်းအနည်းငယ်ကို ရေတွက်ပါ။',
     $body$ရောင်းအားကောင်းသော ပစ္စည်း သို့မဟုတ် ကုန်လျော့နည်းမှု မကြာခဏဖြစ်သော နေရာမှ စတင်ပါ။ ကုန်ရွှေ့ပြောင်းမှု ခဏရပ်ချိန်တွင် ရေတွက်ပြီး စာရင်းလက်ကျန်နှင့် နှိုင်းယှဉ်ပါ။

လက်ကျန်မပြင်မီ မသွင်းရသေးသော အဝင်စာရင်း၊ မပြီးသေးသော ရွှေ့ပြောင်းမှုနှင့် နေရာလွဲနေသော ပစ္စည်းများကို စစ်ဆေးပါ။$body$, true, 11),
    ('manual', 'warehouse-transfer-between-branches', 'warehouse-plus',
     'Transfer stock between two branches', 'Follow a transfer from the sending branch to the receiving branch.',
     $body$1. Select the sending and receiving locations. Enter the item and a quantity of 10 cartons.

2. Record dispatch at the sending location. Leave the transfer open while the stock is in transit.

3. At the receiving location, count the cartons and complete the transfer. Record any difference before verifying both branch balances.$body$,
     'ဆိုင်ခွဲများကြား ကုန်ပစ္စည်း ရွှေ့ပြောင်းခြင်း', 'ပို့သည့်ဆိုင်ခွဲမှ လက်ခံသည့်ဆိုင်ခွဲအထိ ကုန်ရွှေ့ပြောင်းမှုကို လေ့လာပါ။',
     $body$၁။ ပို့သည့်နေရာနှင့် လက်ခံသည့်နေရာကို ရွေးပြီး ပစ္စည်းအမျိုးအစားနှင့် သေတ္တာ ၁၀ လုံးကို ထည့်ပါ။

၂။ ပို့သည့်နေရာမှ ကုန်ထုတ်ပို့မှုကို မှတ်တမ်းတင်ပါ။ လမ်းတွင်ရှိနေစဉ် ရွှေ့ပြောင်းမှုကို မပိတ်ပါနှင့်။

၃။ လက်ခံသည့်နေရာတွင် ပစ္စည်းရေတွက်ပြီး ရွှေ့ပြောင်းမှုကို အပြီးသတ်ပါ။ ကွာဟချက်ရှိပါက မှတ်တမ်းတင်ပါ။$body$, true, 8),
    ('insight', 'daily-fleet-trip-review', null,
     'What to check in a daily fleet review', 'Make delays and vehicle availability visible before planning tomorrow.',
     $body$Check planned trips against actual departures and arrivals. Group late trips by cause, such as loading delay, customer availability or a vehicle issue.

Before assigning tomorrow’s routes, review unavailable vehicles and upcoming service dates. Flag recurring conflicts for the dispatcher instead of reshuffling them every morning.$body$,
     'နေ့စဉ် ယာဉ်ခရီးစဉ် စစ်ဆေးခြင်း', 'နောက်နေ့ခရီးစဉ် မစီစဉ်မီ နောက်ကျမှုနှင့် ယာဉ်အသုံးပြုနိုင်မှုကို စစ်ဆေးပါ။',
     $body$စီစဉ်ထားသော ခရီးစဉ်များကို အမှန်တကယ် ထွက်ခွာချိန်နှင့် ရောက်ရှိချိန်တို့နှင့် နှိုင်းယှဉ်ပါ။ နောက်ကျမှုများကို အကြောင်းရင်းအလိုက် ခွဲခြားပါ။

နောက်နေ့ ယာဉ်များမသတ်မှတ်မီ အသုံးမပြုနိုင်သော ယာဉ်များနှင့် ပြုပြင်ထိန်းသိမ်းရမည့်ရက်များကို စစ်ဆေးပါ။$body$, true, 10),
    ('manual', 'fleet-plan-and-close-a-trip', 'fleet-tracking',
     'Plan and close a sample trip', 'Assign a vehicle and driver, then record the trip outcome.',
     $body$1. Create a sample trip with a departure date, destination, vehicle and driver.

2. Record actual departure and arrival. If a stop is skipped, add an exception for the dispatcher.

3. Enter ending mileage, close the trip and check whether the vehicle is due for maintenance.$body$,
     'နမူနာခရီးစဉ် စီစဉ်ပြီး အပြီးသတ်ခြင်း', 'ယာဉ်နှင့် ယာဉ်မောင်း သတ်မှတ်ပြီး ခရီးစဉ်ရလဒ်ကို မှတ်တမ်းတင်ပါ။',
     $body$၁။ ထွက်ခွာမည့်ရက်၊ ခရီးဆုံးနေရာ၊ ယာဉ်နှင့် ယာဉ်မောင်းပါသော နမူနာခရီးစဉ်တစ်ခု ဖန်တီးပါ။

၂။ အမှန်တကယ် ထွက်ခွာချိန်နှင့် ရောက်ရှိချိန်ကို မှတ်တမ်းတင်ပါ။ ရပ်နားရန်နေရာတစ်ခု ကျော်သွားပါက မှတ်ချက်ထည့်ပါ။

၃။ ခရီးဆုံး ယာဉ်မိုင်ကို ထည့်ပြီး ခရီးစဉ်ကို အပြီးသတ်ပါ။$body$, true, 7),
    ('insight', 'attendance-before-payroll', null,
     'Review attendance before preparing payroll', 'Resolve attendance exceptions and document approvals before the pay review.',
     $body$Ask supervisors to review missing check-ins and confirm leave before the payroll cutoff. Check that any attendance corrections refer to the right date and employee record.

Compare the draft payroll summary with the approved attendance report. Review unexplained changes with the relevant supervisor before handing the summary to finance.$body$,
     'လစာစာရင်းမပြင်ဆင်မီ တက်ရောက်မှု စစ်ဆေးခြင်း', 'လစာစာရင်းမစစ်မီ တက်ရောက်မှု ကွာဟချက်နှင့် အတည်ပြုချက်များကို စစ်ဆေးပါ။',
     $body$လစာစာရင်းပိတ်ရက်မတိုင်မီ ပျောက်နေသော တက်ရောက်မှုမှတ်တမ်းနှင့် ခွင့်များကို ကြီးကြပ်သူ စစ်ဆေးပါစေ။ ပြင်ဆင်ချက်တိုင်းတွင် ရက်စွဲနှင့် ဝန်ထမ်းမှန်ကန်ကြောင်း စစ်ဆေးပါ။

လစာမူကြမ်းကို အတည်ပြုထားသော တက်ရောက်မှုစာရင်းနှင့် နှိုင်းယှဉ်ပြီး ကွာဟချက်များကို ပြန်လည်စစ်ဆေးပါ။$body$, true, 6),
    ('manual', 'hr-prepare-a-payroll-review', 'hr-payroll',
     'Prepare a sample payroll review', 'Use fictional employee records to rehearse the monthly review.',
     $body$1. Add two sample employees and assign them to departments.

2. Enter sample attendance and one approved leave record. Resolve any missing dates before generating the draft summary.

3. Review the MMK totals and mark the draft ready for a second reviewer. Use fictional names and figures when testing this process.$body$,
     'နမူနာလစာစာရင်း ပြင်ဆင်ခြင်း', 'နမူနာဝန်ထမ်းမှတ်တမ်းများဖြင့် လစဉ်လစာ စစ်ဆေးပုံကို လေ့လာပါ။',
     $body$၁။ နမူနာဝန်ထမ်းနှစ်ဦးကို ထည့်ပြီး သက်ဆိုင်ရာဌာနများ သတ်မှတ်ပါ။

၂။ နမူနာတက်ရောက်မှုနှင့် အတည်ပြုပြီးသော ခွင့်တစ်ရက်ကို ထည့်ပါ။ လိုအပ်သောရက်စွဲများကို စစ်ပြီး မူကြမ်းထုတ်ပါ။

၃။ မြန်မာကျပ်ဖြင့် စုစုပေါင်းကို စစ်ဆေးပြီး ဒုတိယစစ်ဆေးသူထံ ပေးပို့ရန် ပြင်ဆင်ပါ။$body$, true, 5),
    ('insight', 'month-end-invoice-review', null,
     'Check open invoices before month-end', 'Identify missing receipts and overdue balances while there is time to follow up.',
     $body$Run an open-invoice list and group it by customer and due date. For each large or unusual balance, check whether there is a receipt awaiting entry or a partial payment to apply.

Compare the remaining total with the customer balances in your report and document any items the next reporting period needs to carry forward.$body$,
     'လကုန်မတိုင်မီ ကျန်ရှိသော ငွေတောင်းခံလွှာများ စစ်ဆေးခြင်း', 'ငွေလက်ခံမှတ်တမ်း လိုအပ်မှုနှင့် သတ်မှတ်ရက်ကျော်သွားသော ကျန်ငွေကို စောစီးစွာ သိရှိပါ။',
     $body$ငွေမရှင်းရသေးသော စာရင်းကို ဖောက်သည်နှင့် ပေးရန်ရက်အလိုက် ခွဲပါ။ ပမာဏများသော ကျန်ငွေများတွင် မထည့်ရသေးသော ငွေလက်ခံမှတ်တမ်း သို့မဟုတ် တစ်စိတ်တစ်ပိုင်းပေးချေမှု ရှိမရှိ စစ်ဆေးပါ။

ကျန်ငွေစုစုပေါင်းကို အစီရင်ခံစာနှင့် နှိုင်းယှဉ်ပြီး နောက်ကာလသို့ ဆက်လက်သယ်ဆောင်မည့် အချက်များကို မှတ်တမ်းတင်ပါ။$body$, true, 4),
    ('manual', 'finance-invoice-and-receipt', 'financial-suite',
     'Record a sample invoice and receipt', 'Follow a partial payment through to the remaining balance.',
     $body$1. Create a fictional sales invoice for 120,000 MMK with a customer reference and a due date.

2. Record a receipt for 80,000 MMK and allocate it to that invoice.

3. Check that 40,000 MMK remains open and appears in the customer balance report. Record the second receipt and verify that the balance clears.$body$,
     'နမူနာ ငွေတောင်းခံလွှာနှင့် ငွေလက်ခံမှု မှတ်တမ်းတင်ခြင်း', 'တစ်စိတ်တစ်ပိုင်းပေးချေပြီးနောက် ကျန်ငွေကို စစ်ဆေးပါ။',
     $body$၁။ ဖောက်သည်အမှတ်နှင့် ပေးရန်ရက်ပါသော ကျပ် ၁၂၀,၀၀၀ တန် နမူနာ ငွေတောင်းခံလွှာကို ပြုလုပ်ပါ။

၂။ ကျပ် ၈၀,၀၀၀ လက်ခံရရှိကြောင်း မှတ်တမ်းတင်ပြီး ထိုငွေတောင်းခံလွှာနှင့် ချိတ်ဆက်ပါ။

၃။ ကျန်ငွေ ကျပ် ၄၀,၀၀၀ ကို ဖောက်သည်လက်ကျန်စာရင်းတွင် စစ်ဆေးပါ။ ဒုတိယအကြိမ် လက်ခံမှုကို မှတ်တမ်းတင်ပြီး ကျန်ငွေ မရှိတော့ကြောင်း စစ်ဆေးပါ။$body$, true, 3),
    ('insight', 'planning-an-erp-pilot', null,
     'Planning an ERP pilot', 'Set a trial objective and decide how to measure it with your team.',
     $body$Choose a small team, a start date and one measurable outcome. Review the proposed checklist with the team before publishing this insight.$body$,
     'ERP စမ်းသပ်အသုံးပြုမှု စီစဉ်ခြင်း', 'စမ်းသပ်မှုရည်မှန်းချက်နှင့် တိုင်းတာမည့်နည်းလမ်းကို သတ်မှတ်ပါ။',
     $body$အဖွဲ့ငယ်တစ်ခု၊ စတင်မည့်ရက်နှင့် တိုင်းတာနိုင်သောရလဒ်တစ်ခုကို ရွေးချယ်ပါ။ မထုတ်ဝေမီ စစ်ဆေးစာရင်းကို အဖွဲ့နှင့် ပြန်လည်စစ်ဆေးပါ။$body$, false, 0)
)
select * from posts;

insert into public.manuals (product, slug, is_published, published_at)
select product.id, post.slug, post.published,
  case when post.published then now() - post.age_days * interval '1 day' end
from pg_temp.lumi_seed_posts post
join public.products product on product.slug = post.product_slug
where post.kind = 'manual'
on conflict (slug) do nothing;

insert into public.insights (slug, is_published, published_at)
select post.slug, post.published,
  case when post.published then now() - post.age_days * interval '1 day' end
from pg_temp.lumi_seed_posts post
where post.kind = 'insight'
on conflict (slug) do nothing;

-- Seed cover photos by slug. Keep URLs already entered by an editor.
with covers(slug, image_url) as (
  values
    -- https://unsplash.com/photos/a-group-of-people-sitting-around-a-conference-table-TcvZEb8cSJI
    ('choosing-your-first-erp', 'https://images.unsplash.com/photo-1716703435453-a7733d600d68?auto=format&fit=crop&w=1600&h=900&q=82'),
    -- https://unsplash.com/photos/person-working-on-a-laptop-at-a-desk-pPpUCaudT5Q
    ('getting-started', 'https://images.unsplash.com/photo-1768483538267-fce52de424d5?auto=format&fit=crop&w=1600&h=900&q=82'),
    -- https://unsplash.com/photos/a-forklift-driving-through-a-warehouse-filled-with-pallets-F2C_mSrb6iM
    ('dispatch-handover-checklist', 'https://images.unsplash.com/photo-1645736315000-6f788915923b?auto=format&fit=crop&w=1600&h=900&q=82'),
    -- https://unsplash.com/photos/a-warehouse-is-filled-with-shelves-and-boxes-M7G_m5XJ-go
    ('cycle-counts-for-small-warehouses', 'https://images.unsplash.com/photo-1749244768351-2726dc23d26c?auto=format&fit=crop&w=1600&h=900&q=82'),
    -- https://unsplash.com/photos/truck-on-highway-during-daytime-7eaFIKeo1MQ
    ('daily-fleet-trip-review', 'https://images.unsplash.com/photo-1501700493788-fa1a4fc9fe62?auto=format&fit=crop&w=1600&h=900&q=82'),
    -- https://unsplash.com/photos/two-colleagues-reviewing-documents-at-an-office-desk-zQXdDfmkevA
    ('attendance-before-payroll', 'https://images.unsplash.com/photo-1758611972678-bc3b29b4718f?auto=format&fit=crop&w=1600&h=900&q=82'),
    -- https://unsplash.com/photos/person-reviewing-documents-with-calculator-and-laptop-0oZpRxG5Hkk
    ('month-end-invoice-review', 'https://images.unsplash.com/photo-1772588627327-1eeddcf73c11?auto=format&fit=crop&w=1600&h=900&q=82'),
    -- https://unsplash.com/photos/a-white-board-with-sticky-notes-attached-to-it-BuD00MfwvFY
    ('planning-an-erp-pilot', 'https://images.unsplash.com/photo-1676277757211-ebd7fdeb3d5b?auto=format&fit=crop&w=1600&h=900&q=82')
)
update public.insights as insight
set image_url = covers.image_url
from covers
where insight.slug = covers.slug and insight.image_url is null;

-- Include the editorial expansion in newly seeded translations. A fingerprint
-- matches each expansion to the sample body it was written for.
with additions(kind, slug, language, original_body_md5, details) as (
  values
    ('insight', 'choosing-your-first-erp', 'en', 'df2c8c786d81f9b04b06dfbde83d83ae',
     $copy$## Map a real transaction

Choose a workflow that happens often enough to measure. For com, follow a delivery from the receiving team’s first entry to the report the supervisor checks at the end of the day. Note who enters or approves each step, which spreadsheet or paper record it replaces, and where staff need Burmese labels or instructions.

## Compare the same test in each trial

Give each trial the same sample data and include an exception, such as a delivery arriving with one carton missing. Ask two people who normally do the work to run it themselves. Record time, corrections and any step that requires a workaround. Check the monthly or annual price alongside the effort to prepare data and train the team.

## Make the decision with evidence

Choose one result the trial must meet, such as producing a correct stock report without re-entering the delivery. Keep the results and unresolved questions from each trial. Use that record when deciding which plan to request and which workflows to introduce next.$copy$),
    ('insight', 'choosing-your-first-erp', 'mm', '841e07fe7f49a91296723eda1b406bc3',
     $copy$## လက်တွေ့ လုပ်ငန်းတစ်ခုကို အစမှအဆုံး စစ်ဆေးပါ

ကုန်လက်ခံမှတ်တမ်း တင်သည့်အချိန်မှ ကြီးကြပ်သူ အစီရင်ခံစာ စစ်သည့်အချိန်အထိ လေ့လာပါ။ အဆင့်တိုင်းတွင် ဘယ်သူက ဖြည့်သွင်းပြီး ဘယ်သူက အတည်ပြုသည်၊ ဘယ်စာရင်းကို အစားထိုးရမည်၊ မြန်မာလို အညွှန်းလိုသည့် နေရာများကို မှတ်ပါ။

## တူညီသော နမူနာဖြင့် နှိုင်းယှဉ်ပါ

စမ်းသပ်မှုတိုင်းတွင် တူညီသော ကုန်စာရင်းနှင့် သေတ္တာတစ်လုံး လျော့ရောက်ခြင်းကဲ့သို့ ခြွင်းချက်တစ်ခု သုံးပါ။ လုပ်ငန်းတာဝန်ရှိသူ နှစ်ဦးကို ကိုယ်တိုင် စမ်းစေပြီး ကြာချိန်၊ ပြင်ဆင်ရသည့် အကြိမ်နှင့် အခက်အခဲတို့ကို မှတ်ပါ။ အစီအစဉ်စျေးနှုန်းအပြင် အချက်အလက် ပြင်ဆင်မှုနှင့် ဝန်ထမ်း သင်တန်းချိန်ကိုပါ ထည့်တွက်ပါ။

## ရလဒ်ကို အခြေခံ၍ ဆုံးဖြတ်ပါ

ကုန်လက်ခံချက်ကို ထပ်မထည့်ဘဲ လက်ကျန်စာရင်း မှန်ကန်စွာ ထုတ်နိုင်ခြင်းကဲ့သို့ ရည်မှန်းချက်တစ်ခု သတ်မှတ်ပါ။ ရလဒ်နှင့် ကျန်ရှိသော မေးခွန်းများကို မှတ်ထားပြီး အစီအစဉ်နှင့် နောက်ထပ် စမ်းသပ်မည့် လုပ်ငန်းစဉ်ကို ရွေးချယ်ပါ။$copy$),
    ('insight', 'getting-started', 'en', 'fa20a6cfc526b47e7ce0617f0afb3959',
     $copy$## Prepare your request

Decide which product fits the process you want to test. Compare its trial, monthly and annual options where available. In your request, describe the workflow and location in one or two sentences, such as testing stock transfers between two branches. Use fictional records while learning the process.

## Check the assigned workspace

Open Requests to see the decision. After approval, open My ERP services, choose the workspace and check the Subscription tab for the plan and last day of access. Use the server link in Overview when Lumi has configured it. You can change the display name in Settings to help your team distinguish its workspaces.

## Find the right help

Pick the manual for your assigned product and finish one com before moving to another workflow. If you cannot open the service, send a support ticket with the workspace name, the date and time, the step that failed and the message you saw. You can read the reply in your ticket history.$copy$),
    ('insight', 'getting-started', 'mm', '4ea0e7a3a12a592665bb3da9e2ec062b',
     $copy$## တောင်းဆိုချက်ကို ပြင်ဆင်ပါ

စမ်းသပ်လိုသည့် လုပ်ငန်းစဉ်နှင့် ကိုက်ညီသော ERP ထုတ်ကုန်ကို ရွေးပါ။ ရရှိနိုင်သည့် အခမဲ့၊ လစဉ်နှင့် နှစ်စဉ် အစီအစဉ်များကို နှိုင်းယှဉ်ပါ။ ဆိုင်ခွဲနှစ်ခုကြား ကုန်ရွှေ့ခြင်းကဲ့သို့ စမ်းသပ်လိုသော အလုပ်နှင့် နေရာကို တိုတို ရေးပေးပါ။

## သတ်မှတ်ထားသော ဝန်ဆောင်မှုကို စစ်ပါ

တောင်းဆိုချက်၏ အခြေအနေကို Requests တွင် ကြည့်ပါ။ အတည်ပြုပြီးပါက မိမိ ERP ဝန်ဆောင်မှုများမှ သက်ဆိုင်ရာ နေရာကို ရွေးပါ။ အစီအစဉ် တဘ်တွင် အမျိုးအစားနှင့် နောက်ဆုံး အသုံးပြုနိုင်မည့်ရက်ကို စစ်ပါ။ Lumi က သတ်မှတ်ပေးထားသော ဆာဗာလင့်ခ်ကို အကျဉ်းချုပ်တွင် တွေ့နိုင်ပါသည်။

## အကူအညီ ရယူပါ

သက်ဆိုင်ရာ ထုတ်ကုန် လမ်းညွှန်မှ နမူနာတစ်ခုကို အစမှအဆုံး လုပ်ကြည့်ပါ။ အခက်အခဲ ရှိပါက ERP ဝန်ဆောင်မှုအမည်၊ ဖြစ်ပွားသည့် ရက်နှင့် အချိန်၊ အဆင့်နှင့် ဖော်ပြသော စာသားတို့ကို အကူအညီ တောင်းဆိုချက်တွင် ထည့်ပါ။ အဖြေကို တောင်းဆိုချက် မှတ်တမ်းတွင် ကြည့်နိုင်ပါသည်။$copy$),
    ('insight', 'dispatch-handover-checklist', 'en', '04c143622832ca443e66a0e9837a6e66',
     $copy$## Give both shifts the same record

Use the dispatch reference to bring together the customer, destination, vehicle, assigned driver, planned departure and quantities loaded. Include the name of the outgoing contact and the person who will handle the next update. This helps the next shift tell a late departure from a missing status update.

## Rehearse an exception

If six cartons were planned and only five were loaded, record five as loaded and keep the remaining carton open for follow-up. Write the cause if it is known, who will confirm the balance and when they will check again. Put the same reference in any handover note or delivery confirmation.

## Check the handover at the next shift

The incoming shift should be able to tell what left, what remains and who owns the next action. Review recent handovers weekly and look for repeated gaps, such as missing departure times or unsigned counts. Keep one check on the list for each gap that regularly creates rework.$copy$),
    ('insight', 'dispatch-handover-checklist', 'mm', 'c997c4f42ad394a0a11c8889dc6aa430',
     $copy$## အဖွဲ့နှစ်ဖက် တူညီသော မှတ်တမ်းကို သုံးပါ

ကုန်ပို့ အမှတ်ဖြင့် ဖောက်သည်၊ ပို့ရန်နေရာ၊ ယာဉ်၊ ယာဉ်မောင်း၊ စီစဉ်ထားသည့် ထွက်ခွာချိန်နှင့် တင်ထားသော ပမာဏတို့ကို စုစည်းပါ။ တာဝန်လွှဲပေးသူနှင့် နောက်ဆုံးအခြေအနေ ပြန်တင်မည့်သူကို မှတ်ထားပါ။

## ခြွင်းချက်တစ်ခု စမ်းကြည့်ပါ

သေတ္တာ ၆ လုံး စီစဉ်ပြီး ၅ လုံးသာ တင်ရပါက တင်ပြီးပမာဏကို ၅ လုံးဟု မှတ်ပါ။ ကျန် ၁ လုံးကို ဘယ်သူ ဘယ်အချိန် စစ်ဆေးမည်နှင့် သိရှိထားသည့် အကြောင်းရင်းကို ရေးထားပါ။ လွှဲပြောင်းမှတ်တမ်းနှင့် ပို့ဆောင်ပြီးကြောင်း အတည်ပြုချက်တွင် တူညီသောအမှတ်ကို သုံးပါ။

## နောက်အဖွဲ့က ပြန်စစ်ပါ

ဘယ်ကုန် ထွက်သွားသည်၊ ဘယ်ကုန် ကျန်သည်နှင့် နောက်တစ်ဆင့်ကို ဘယ်သူ ဆောင်ရွက်မည်ဟု လွယ်ကူစွာ သိနိုင်ရပါမည်။ ထွက်ခွာချိန် ပျောက်ခြင်းကဲ့သို့ မကြာခဏဖြစ်သော အမှားများကို အပတ်စဉ် စစ်ပြီး လွှဲပြောင်းစာရင်းတွင် စစ်ဆေးချက် ထည့်ပါ။$copy$),
    ('manual', 'logistics-record-a-dispatch', 'en', '1422276c5d2d0b85b3074be62c52dd9a',
     $copy$## Before you begin

Open the assigned Logistics workspace and prepare a sample item, customer, delivery address and vehicle reference. Start the sample item with a balance of zero. Use cartons as the unit on both the receipt and the order. Keep the receipt, order and dispatch references together during the exercise.

## Confirm the expected result

After recording the receipt, check that the balance is 20 cartons. Reserve six for the order and verify the planned quantity before recording the handover. After dispatch, confirm six cartons on the dispatch record and 14 cartons physically on hand. Keep the handover date and the person who confirmed the quantity with the dispatch reference.

## If the balance differs

Reopen the receipt and dispatch and check the item code, unit, warehouse and posting status. If the handover is still pending, confirm whether the dispatch was recorded against the correct order. Review the original records before making a stock adjustment.$copy$),
    ('manual', 'logistics-record-a-dispatch', 'mm', '8af06c7e7dc82546f60422289a7ea3bc',
     $copy$## မစတင်မီ ပြင်ဆင်ပါ

သတ်မှတ်ပေးထားသော Logistics ဝန်ဆောင်မှုကို ဖွင့်ပါ။ နမူနာပစ္စည်း၊ ဖောက်သည်၊ ပို့ရန်လိပ်စာနှင့် ယာဉ်အမှတ် ပြင်ဆင်ပါ။ နမူနာပစ္စည်းကို လက်ကျန် သုညဖြင့် စတင်ပြီး အဝင်နှင့် အမှာစာ နှစ်ခုစလုံးတွင် သေတ္တာယူနစ်ကို သုံးပါ။

## မျှော်မှန်းရလဒ်ကို စစ်ပါ

ကုန်လက်ခံချက် တင်ပြီးလျှင် ၂၀ လုံး ရှိရပါမည်။ အမှာစာအတွက် ၆ လုံး သီးသန့်ထားပြီး မလွှဲပြောင်းမီ စီစဉ်ထားသော ပမာဏကို စစ်ပါ။ ကုန်ထွက်ပြီးလျှင် ထုတ်ပို့စာရင်းတွင် ၆ လုံး၊ လက်ကျန်တွင် ၁၄ လုံး ရှိသင့်ပါသည်။ ရက်နှင့် အတည်ပြုသူကို ထုတ်ပို့မှုအမှတ်ဖြင့် မှတ်ပါ။

## လက်ကျန် ကွာဟပါက

ကုန်လက်ခံမှုနှင့် ပို့ဆောင်မှုကို ပြန်ဖွင့်ပြီး ပစ္စည်းကုဒ်၊ ယူနစ်၊ ဂိုဒေါင်နှင့် အခြေအနေကို စစ်ပါ။ ကုန်လွှဲပြောင်းမှု မပြီးသေးပါက မှန်ကန်သော အမှာစာနှင့် ချိတ်ထားကြောင်း စစ်ပြီးမှ လက်ကျန် ပြင်ဆင်ပါ။$copy$),
    ('insight', 'cycle-counts-for-small-warehouses', 'en', '330995c4e2da90466d7206424c50df95',
     $copy$## Choose the items and the count window

Start with a handful of locations or fast-moving items. Record the item code, unit of measure, expected balance and time of the snapshot. Give the count to someone who can confirm what is physically in the bin before referring to the expected figure.

## Investigate a discrepancy

If the system shows 24 cartons and the team counts 22, confirm that both use cartons rather than individual units. Recount the bin and check unposted receipts, dispatches and transfers since the snapshot. If the variance remains, record the difference, reason if known and the person who approved the adjustment.

## Use the count to fix the process

Review repeated differences by item and location. For com, frequent shortages in a staging area may point to dispatches being recorded after goods leave. Change the recording step, then count the same items the following week to check whether the difference returns.$copy$),
    ('insight', 'cycle-counts-for-small-warehouses', 'mm', 'dc0198dee2ba06db91ef8cb542e29cc3',
     $copy$## ရေတွက်မည့် ပစ္စည်းနှင့် အချိန်ကို ရွေးပါ

အရောင်းသွက်သော ပစ္စည်း သို့မဟုတ် နေရာအနည်းငယ်ကို ရွေးပါ။ ပစ္စည်းကုဒ်၊ တိုင်းတာယူနစ်၊ စာရင်းလက်ကျန်နှင့် စာရင်းထုတ်ချိန်ကို မှတ်ပါ။ လက်တွေ့ရှိသည့် ပစ္စည်းကို အရင်ရေတွက်ပြီးမှ မျှော်မှန်းလက်ကျန်နှင့် တိုက်ဆိုင်ပါ။

## ကွာဟချက်ကို စစ်ဆေးပါ

စာရင်းတွင် သေတ္တာ ၂၄ လုံး ရှိပြီး ၂၂ လုံးသာ ရေတွက်မိလျှင် နှစ်ဖက်လုံး သေတ္တာယူနစ်ဖြင့် ရေတွက်ထားကြောင်း စစ်ပါ။ ပြန်ရေတွက်ပြီး စာရင်းထုတ်ချိန်နောက်ပိုင်း မသွင်းရသေးသော အဝင်၊ အထွက်နှင့် ရွှေ့ပြောင်းမှုတို့ကို စစ်ပါ။ ကွာဟနေသေးပါက ပမာဏ၊ အကြောင်းရင်းနှင့် အတည်ပြုသူကို မှတ်ပါ။

## ထပ်ဖြစ်သော အမှားကို လျှော့ချပါ

ပစ္စည်းနှင့် နေရာအလိုက် ကွာဟမှုများကို စုစည်းပါ။ ကုန်ပြင်ထားသည့် နေရာတွင် လျော့နေပါက ကုန်ထွက်ပြီးမှ စာရင်းတင်နေခြင်း ရှိမရှိ စစ်ပါ။ လုပ်ငန်းစဉ် ပြင်ပြီး နောက်အပတ်တွင် တူညီသည့် ပစ္စည်းကို ပြန်ရေတွက်ပါ။$copy$),
    ('manual', 'warehouse-transfer-between-branches', 'en', 'cd44a9180c92ae82850efc5938d3345a',
     $copy$## Before you begin

Choose two distinct branches, a sample item and one unit of measure. Start the exercise with 30 cartons at the sending branch and five at the receiving branch. Write down both balances and keep the transfer reference available to both teams.

## Verify each stage

Enter ten cartons and confirm the sending and receiving branches before recording dispatch. While the transfer is open, check the ten dispatched cartons against the transfer record. After the receiving team confirms ten, the expected balances are 20 cartons at the sending branch and 15 at the receiving branch.

## Handle a short receipt

If the receiving team counts nine cartons, check the item and unit and recount before completing the receipt. Record nine received and document the remaining carton for follow-up. Confirm the sending and receiving records use the same reference, then check whether the discrepancy is still open.$copy$),
    ('manual', 'warehouse-transfer-between-branches', 'mm', '65a573a9bb431adb6073af5666c3b0be',
     $copy$## မစတင်မီ ပြင်ဆင်ပါ

မတူညီသော ဆိုင်ခွဲနှစ်ခု၊ နမူနာပစ္စည်းနှင့် ယူနစ်တစ်မျိုး ရွေးပါ။ ပို့မည့်ဆိုင်ခွဲတွင် သေတ္တာ ၃၀ လုံး၊ လက်ခံမည့်ဆိုင်ခွဲတွင် ၅ လုံး ရှိသည့် နမူနာဖြင့် စတင်ပါ။ ဆိုင်ခွဲနှစ်ခု၏ လက်ကျန်နှင့် ရွှေ့ပြောင်းမှု အမှတ်ကို မှတ်ပါ။

## အဆင့်တိုင်းကို စစ်ပါ

သေတ္တာ ၁၀ လုံး ထည့်ပြီး ပို့မည့်နှင့် လက်ခံမည့် ဆိုင်ခွဲကို အတည်ပြုပါ။ ကုန်လမ်းတွင် ရှိစဉ် ထုတ်ပို့ထားသည့် ၁၀ လုံးကို ရွှေ့ပြောင်းစာရင်းနှင့် တိုက်ပါ။ ၁၀ လုံးလုံး လက်ခံရရှိပါက ပို့သည့်ဆိုင်ခွဲတွင် ၂၀ လုံးနှင့် လက်ခံသည့်ဆိုင်ခွဲတွင် ၁၅ လုံး ကျန်သင့်ပါသည်။

## အရေအတွက် လျော့ရောက်ပါက

၉ လုံးသာ ရေတွက်ရပါက ပစ္စည်းနှင့် ယူနစ်ကို အရင်စစ်ပြီး ပြန်ရေတွက်ပါ။ လက်ခံရရှိသည့် ၉ လုံးကို မှတ်ပြီး ကျန် ၁ လုံးကို ဆက်လက်စစ်ဆေးရန် ရေးထားပါ။ နှစ်ဖက်မှတ်တမ်းတွင် တူညီသော အမှတ် သုံးထားကြောင်း စစ်ပါ။$copy$),
    ('insight', 'daily-fleet-trip-review', 'en', '9af79a0a1a6898a5a785fb33b83b59b2',
     $copy$## Compare plan with actual trips

Start with the trips scheduled for the day and check which departed, arrived late or have missing updates. For a truck planned to leave at 08:00 that departed at 08:35, record the 35-minute delay and its cause. Keep exceptions with the trip reference so the dispatcher can confirm the detail later.

## Check availability before assigning routes

Review the open trips, vehicles marked unavailable and service dates before making the next schedule. Confirm whether a vehicle will be back before its next departure. Give each unresolved issue a named owner and a follow-up time.

## Look for recurring delays

Group exceptions by route, stop and cause over several days. If the same stop frequently delays a truck, compare arrival times with the customer’s receiving hours and agree a change before publishing the next schedule. Review the change in the following week’s trip records.$copy$),
    ('insight', 'daily-fleet-trip-review', 'mm', '732e8a2ed0b133e7f95819bfd9e2b29b',
     $copy$## စီစဉ်ထားသော ခရီးစဉ်နှင့် လက်တွေ့ကို နှိုင်းယှဉ်ပါ

ထွက်ခွာပြီးသော ခရီးစဉ်၊ နောက်ကျရောက်ရှိသော ခရီးစဉ်နှင့် အခြေအနေ မတင်ရသေးသော ခရီးစဉ်ကို ခွဲကြည့်ပါ။ ၀၈:၀၀ ထွက်ရန် စီစဉ်ထားပြီး ၀၈:၃၅ မှ ထွက်ပါက ၃၅ မိနစ် နောက်ကျမှုနှင့် အကြောင်းရင်းကို ခရီးစဉ်အမှတ်ဖြင့် မှတ်ပါ။

## ခရီးစဉ် မသတ်မှတ်မီ ယာဉ်အခြေအနေ စစ်ပါ

မပိတ်ရသေးသော ခရီးစဉ်၊ အသုံးမပြုနိုင်သော ယာဉ်နှင့် ပြုပြင်ရက်များကို ကြည့်ပါ။ နောက်ထွက်ခွာချိန်မတိုင်မီ ယာဉ်ပြန်ရောက်နိုင်ကြောင်း စစ်ပါ။ မပြီးသေးသည့် အလုပ်တိုင်းအတွက် တာဝန်ခံနှင့် ပြန်စစ်မည့်အချိန် ထားပါ။

## မကြာခဏ နောက်ကျသည့် အကြောင်းရင်းကို ရှာပါ

ရက်အနည်းငယ်စာ ခြွင်းချက်များကို လမ်းကြောင်း၊ ရပ်နားရာနှင့် အကြောင်းရင်းအလိုက် ခွဲပါ။ တစ်နေရာတည်းတွင် မကြာခဏ နောက်ကျပါက ရောက်ရှိချိန်နှင့် ဖောက်သည် ကုန်လက်ခံချိန်ကို တိုက်ဆိုင်ပြီး နောက်အစီအစဉ်တွင် ပြင်ဆင်ပါ။$copy$),
    ('manual', 'fleet-plan-and-close-a-trip', 'en', '95cf25769b8d3b06e64b2362056a744b',
     $copy$## Before you begin

Use an available demonstration vehicle and a fictional driver. Prepare one destination, two stops, a planned departure of 08:00 and an opening odometer reading of 41,200 km. Keep the vehicle identifier and trip reference handy for the closing review.

## Record what actually happened

Enter an actual departure of 08:15 and an arrival of 11:40. If the second stop was skipped, note which stop, the cause and the person who should follow up. Keep that exception on the same trip instead of changing the original plan.

## Verify the close

Enter an ending reading of 41,310 km and confirm that the trip distance is 110 km. Review completed trips and the vehicle’s current availability before assigning it again. If the ending reading is lower than the opening reading, check the vehicle identifier and both entries before closing.$copy$),
    ('manual', 'fleet-plan-and-close-a-trip', 'mm', '55b819b880e0c56c247857b4598833df',
     $copy$## မစတင်မီ ပြင်ဆင်ပါ

အသုံးပြုနိုင်သော နမူနာယာဉ်နှင့် နမူနာယာဉ်မောင်း ရွေးပါ။ ခရီးဆုံးနေရာ၊ ရပ်နားရာနှစ်ခု၊ မနက် ၀၈:၀၀ ထွက်မည့် အစီအစဉ်နှင့် စတင်မီတာ ၄၁,၂၀၀ ကီလိုမီတာ သတ်မှတ်ပါ။ ယာဉ်အမှတ်နှင့် ခရီးစဉ်အမှတ်ကို မှတ်ထားပါ။

## လက်တွေ့ ဖြစ်ပျက်မှုကို မှတ်ပါ

၀၈:၁၅ ထွက်ခွာပြီး ၁၁:၄၀ ရောက်ရှိကြောင်း ထည့်ပါ။ ဒုတိယ ရပ်နားရာကို ကျော်ခဲ့ပါက နေရာ၊ အကြောင်းရင်းနှင့် ဆက်လက်စစ်ဆေးမည့်သူကို ခရီးစဉ်တွင် မှတ်ပါ။

## ခရီးစဉ် ပိတ်သိမ်းမှုကို စစ်ပါ

နောက်ဆုံးမီတာ ၄၁,၃၁၀ ကီလိုမီတာ ထည့်ပြီး ခရီးအကွာအဝေး ၁၁၀ ကီလိုမီတာ ဖြစ်ကြောင်း စစ်ပါ။ ယာဉ်ကို ထပ်မံ သတ်မှတ်မီ ခရီးစဉ် ပြီးစီးမှုနှင့် ယာဉ်အခြေအနေကို စစ်ပါ။ နောက်ဆုံးမီတာက စတင်မီတာထက် နည်းနေပါက ယာဉ်အမှတ်နှင့် မီတာ နှစ်ခုလုံးကို ပြန်စစ်ပါ။$copy$),
    ('insight', 'attendance-before-payroll', 'en', 'ead5d68ed0f2e7268af811c4964e8207',
     $copy$## Agree on a review cutoff

Use the payroll period’s start and end dates when reviewing attendance. Ask each supervisor to confirm missing check-ins, overlapping leave and working days that need a correction. Record the employee reference, date, reason and approval on each change.

## Trace changes back to the source

Pick a fictional employee from the draft who has an unusual total. Check the attendance calendar and the approved leave date before comparing the draft amount. If a figure changes after a correction, record the reason and keep the updated draft available for the second reviewer.

## Hand off a clear review record

Give finance the period, employee count, draft total and list of unresolved items. Mark which records are ready for review and which still need action. Keeping each correction with its approval makes it easier to repeat the review next month.$copy$),
    ('insight', 'attendance-before-payroll', 'mm', 'fed63d214c06b017fe0a2959baed6015',
     $copy$## စစ်ဆေးမှု ပိတ်မည့်ရက် သတ်မှတ်ပါ

လစာကာလ၏ စတင်ရက်နှင့် ပြီးဆုံးရက်ကို အသုံးပြုပါ။ တက်ရောက်မှု မတင်ရသေးခြင်း၊ ရက်ထပ်နေသော ခွင့်နှင့် ပြင်ဆင်ရမည့် အလုပ်ရက်များကို ကြီးကြပ်သူက စစ်ဆေးပါစေ။ ပြင်ဆင်ချက်တိုင်းတွင် ဝန်ထမ်းအမှတ်၊ ရက်၊ အကြောင်းရင်းနှင့် အတည်ပြုချက်ကို မှတ်ပါ။

## ကွာဟချက်ကို မူလမှတ်တမ်းထိ လိုက်စစ်ပါ

လစာမူကြမ်းမှ ပုံမှန်နှင့် ကွာခြားသော နမူနာဝန်ထမ်းတစ်ဦးကို ရွေးပါ။ မူကြမ်းငွေပမာဏနှင့် မနှိုင်းယှဉ်မီ တက်ရောက်မှုနှင့် အတည်ပြုထားသော ခွင့်ရက်ကို စစ်ပါ။ ပမာဏပြောင်းပါက အကြောင်းရင်း ရေးထားပြီး ဒုတိယစစ်ဆေးသူကို မူကြမ်းအသစ် ပေးပါ။

## ဘဏ္ဍာရေးအဖွဲ့ထံ လွှဲပါ

ကာလ၊ ဝန်ထမ်းဦးရေ၊ မူကြမ်းစုစုပေါင်းနှင့် မဖြေရှင်းရသေးသော အချက်များကို အတူပို့ပါ။ စစ်ဆေးပြီးသည့် အချက်နှင့် ဆက်လုပ်ရန်လိုသည့် အချက်များကို ခွဲမှတ်ပါ။$copy$),
    ('manual', 'hr-prepare-a-payroll-review', 'en', '7f5d01a1b27ab08d01714c09d2007a04',
     $copy$## Before you begin

Choose one payroll month and two fictional employees in different departments. Check each employee reference and start date. Prepare one regular attendance record and one approved leave entry within that same month.

## Reconcile the draft

Review attendance dates before generating the draft for both employees. Open each employee’s draft and compare the entries with the approved attendance and leave register. Confirm that both employees appear once and that their individual MMK amounts add up to the draft total.

## Resolve an exception

If approved leave is missing from a draft, check the employee, dates and approval status before regenerating it. Give the second reviewer the updated total and a short note explaining the change. Keep the exercise at the draft stage.$copy$),
    ('manual', 'hr-prepare-a-payroll-review', 'mm', '374302f79d0222241246e777f3721450',
     $copy$## မစတင်မီ ပြင်ဆင်ပါ

လစာကာလ တစ်လနှင့် ဌာနမတူသော နမူနာဝန်ထမ်း နှစ်ဦး ရွေးပါ။ ဝန်ထမ်းအမှတ်နှင့် စတင်ရက်ကို စစ်ပါ။ ရွေးထားသောလအတွင်း ပုံမှန် တက်ရောက်မှုတစ်ခုနှင့် အတည်ပြုထားသည့် ခွင့်တစ်ခု ပြင်ဆင်ပါ။

## မူကြမ်းကို တိုက်ဆိုင် စစ်ပါ

မူကြမ်း မထုတ်မီ တက်ရောက်မှု ရက်စွဲများကို စစ်ပါ။ တစ်ဦးချင်း၏ မူကြမ်းကို တက်ရောက်မှုနှင့် ခွင့်စာရင်းတို့နှင့် နှိုင်းယှဉ်ပါ။ ဝန်ထမ်းတစ်ဦးစီ တစ်ကြိမ်သာ ပါဝင်ပြီး တစ်ဦးချင်း ကျပ်ငွေပမာဏများ ပေါင်းလျှင် မူကြမ်းစုစုပေါင်းနှင့် တူရပါမည်။

## ခြွင်းချက်ကို ဖြေရှင်းပါ

အတည်ပြုထားသော ခွင့် မူကြမ်းတွင် မပေါ်ပါက ဝန်ထမ်း၊ ရက်စွဲနှင့် အတည်ပြုမှုကို စစ်ပါ။ မူကြမ်း ပြန်ထုတ်ပြီး ပြောင်းလဲရသည့် အကြောင်းရင်းနှင့် စုစုပေါင်းအသစ်ကို ဒုတိယစစ်ဆေးသူထံ ပို့ပါ။$copy$),
    ('insight', 'month-end-invoice-review', 'en', '878722adda4f4f09c105f610111deece',
     $copy$## Review by due date

Set the reporting date before generating the open-invoice list. Sort balances into current and overdue amounts. For overdue items, confirm the invoice reference, the customer and the last contact before asking for a payment update.

## Check receipts against invoices

If an invoice for 120,000 MMK has a receipt for 80,000 MMK, the expected open balance is 40,000 MMK after allocation. If the account still shows 120,000 MMK outstanding, check whether the receipt is recorded but has not been matched to the invoice.

## Record what carries forward

Keep a list of unmatched receipts, disputes and balances that need follow-up. Give each item an owner and date. Compare the reviewed invoice total with the customer balances in the report before closing the period.$copy$),
    ('insight', 'month-end-invoice-review', 'mm', 'b25172cd90c5dff43c676db79dcc7e00',
     $copy$## ပေးရန်ရက်အလိုက် စစ်ပါ

ဖွင့်ထားသော ငွေတောင်းခံလွှာများကို မထုတ်မီ အစီရင်ခံမည့်ရက် သတ်မှတ်ပါ။ ရက်မကျော်သေးသောနှင့် ရက်ကျော်ပြီးသော လက်ကျန်များကို ခွဲပါ။ ရက်ကျော်နေပါက ငွေတောင်းခံလွှာအမှတ်၊ ဖောက်သည်နှင့် နောက်ဆုံး ဆက်သွယ်ချိန်ကို အရင်စစ်ပါ။

## ငွေလက်ခံချက်ကို ငွေတောင်းခံလွှာနှင့် တိုက်ပါ

ကျပ် ၁၂၀,၀၀၀ တန် ငွေတောင်းခံလွှာတွင် ကျပ် ၈၀,၀၀၀ လက်ခံရရှိပြီး ချိတ်ဆက်ထားပါက ကျပ် ၄၀,၀၀၀ ကျန်သင့်ပါသည်။ ကျပ် ၁၂၀,၀၀၀ ပဲ ကျန်နေသေးပါက ငွေလက်ခံချက်ရှိပြီး ငွေတောင်းခံလွှာနှင့် မချိတ်ဆက်ရသေးခြင်း ရှိမရှိ စစ်ပါ။

## နောက်ကာလအတွက် ကျန်အလုပ်များ မှတ်ပါ

မချိတ်ဆက်ရသေးသော ငွေလက်ခံချက်၊ အငြင်းပွားမှုနှင့် ပြန်လည်စစ်ရမည့် လက်ကျန်ငွေများကို စာရင်းပြုပါ။ တစ်ခုစီအတွက် တာဝန်ခံနှင့် ရက်သတ်မှတ်ပါ။ ကာလမပိတ်မီ စုစုပေါင်းကို ဖောက်သည် လက်ကျန်အစီရင်ခံစာနှင့် နှိုင်းယှဉ်ပါ။$copy$),
    ('manual', 'finance-invoice-and-receipt', 'en', '75d95ac728588c3331617d5f41404eb3',
     $copy$## Before you begin

Use a fictional customer and a fresh invoice reference. Set the invoice and due dates in the same reporting period for this exercise. Write down the invoice number and use it when allocating each receipt. Keep the amounts in MMK.

## Verify the two payments

After allocating the first receipt of 80,000 MMK, confirm the 40,000 MMK open balance and check that it appears against the correct customer. Use the same invoice reference when recording the second receipt for 40,000 MMK. Reopen the invoice and confirm that its balance is zero.

## If the receipt appears but the balance stays open

Check whether the receipt was recorded against the customer without being allocated to this invoice. Verify the invoice reference, receipt date and allocation amount before correcting the record. Re-run the customer balance report using an end date that includes both receipts.$copy$),
    ('manual', 'finance-invoice-and-receipt', 'mm', '2a0b6907b046509ac7822892e26bfdde',
     $copy$## မစတင်မီ ပြင်ဆင်ပါ

နမူနာ ဖောက်သည်နှင့် ငွေတောင်းခံလွှာအမှတ် အသစ်သုံးပါ။ စမ်းသပ်မှုအတွက် ငွေတောင်းခံရက်နှင့် ပေးရန်ရက်ကို အစီရင်ခံကာလ တစ်ခုတည်းအတွင်း ထားပါ။ ငွေလက်ခံချက်တိုင်း ချိတ်ဆက်ရာတွင် တူညီသော ငွေတောင်းခံလွှာအမှတ်ကို သုံးပါ။

## ငွေပေးချေမှု နှစ်ကြိမ်ကို စစ်ပါ

ကျပ် ၈၀,၀၀၀ ကို အရင် ချိတ်ဆက်ပြီးနောက် မှန်ကန်သော ဖောက်သည်တွင် ကျပ် ၄၀,၀၀၀ ကျန်ကြောင်း စစ်ပါ။ ဒုတိယ ကျပ် ၄၀,၀၀၀ ကို တူညီသော ငွေတောင်းခံလွှာအမှတ်ဖြင့် မှတ်ပါ။ ငွေတောင်းခံလွှာ ပြန်ဖွင့်ပြီး လက်ကျန် သုညဖြစ်ကြောင်း စစ်ဆေးပါ။

## ငွေလက်ခံချက် ရှိပြီး လက်ကျန် မပြောင်းပါက

ငွေလက်ခံချက်ကို ဖောက်သည်ထံ မှတ်ထားပြီး ငွေတောင်းခံလွှာနှင့် မချိတ်ဆက်ရသေးခြင်း ရှိမရှိ စစ်ပါ။ အမှတ်၊ ရက်စွဲနှင့် ချိတ်ဆက်သော ပမာဏကို စစ်ပြီးမှ ပြင်ပါ။ ငွေလက်ခံချက် နှစ်ခုလုံး ပါဝင်သည့် နောက်ဆုံးရက် သတ်မှတ်၍ လက်ကျန်အစီရင်ခံစာ ပြန်ထုတ်ပါ။$copy$),
    ('insight', 'planning-an-erp-pilot', 'en', '94673329aa0b1e04706221a49c09894c',
     $copy$## Define a small pilot

Name one site, one team and one regular workflow. Record how that team does the work today and pick a result you can measure, such as the minutes between goods arriving and the stock balance being updated. Assign one coordinator and a reviewer.

## Prepare repeatable coms

Use a small set of fictional items, customers and transactions. Include a normal transaction and an exception. For a warehouse pilot, try a full receipt and then a short delivery. Write down the expected result for both before the pilot starts.

## Decide what comes next

At the end of the trial, compare the results with the current process. List the tasks that worked, the training still needed and any open product questions. Use those findings to decide whether to extend the test, request a plan or adjust the workflow first.$copy$),
    ('insight', 'planning-an-erp-pilot', 'mm', 'b3d2210437838ae5cfe07d4487461c82',
     $copy$## စမ်းသပ်မည့် အပိုင်းကို သတ်မှတ်ပါ

နေရာတစ်ခု၊ အဖွဲ့တစ်ဖွဲ့နှင့် ပုံမှန်လုပ်ငန်းစဉ်တစ်ခုကို ရွေးပါ။ လက်ရှိ အလုပ်လုပ်ပုံကို မှတ်ပြီး ကုန်ရောက်ချိန်မှ လက်ကျန်ပြင်ပြီးချိန်အထိ ကြာချိန်ကဲ့သို့ တိုင်းတာနိုင်သော ရည်မှန်းချက် ထားပါ။ ညှိနှိုင်းသူနှင့် စစ်ဆေးသူကို သတ်မှတ်ပါ။

## ပြန်လုပ်နိုင်သော နမူနာများ ပြင်ပါ

နမူနာ ပစ္စည်း၊ ဖောက်သည်နှင့် အရောင်းအဝယ် အနည်းငယ် သုံးပါ။ ဂိုဒေါင် စမ်းသပ်မှုအတွက် ပစ္စည်းပြည့်ရောက်မှုနှင့် ပစ္စည်းလျော့ရောက်မှု နှစ်မျိုးလုံး ထည့်ပါ။ မစတင်မီ နှစ်မျိုးလုံးအတွက် မျှော်မှန်းရလဒ် ရေးထားပါ။

## နောက်တစ်ဆင့် ဆုံးဖြတ်ပါ

စမ်းသပ်ကာလကုန်ချိန်တွင် လက်ရှိ လုပ်ငန်းစဉ်နှင့် ရလဒ်ကို နှိုင်းယှဉ်ပါ။ အဆင်ပြေသော အလုပ်၊ သင်တန်းလိုသေးသော အပိုင်းနှင့် မေးလိုသေးသော အချက်များကို စာရင်းပြုပါ။ ထိုရလဒ်ဖြင့် ဆက်စမ်းမည်၊ အစီအစဉ်တောင်းမည် သို့မဟုတ် အရင်ပြင်ဆင်မည်ဟု ဆုံးဖြတ်ပါ။$copy$)
)
insert into public.content_translations (manual, insight, language, title, excerpt, body)
select manual.id, insight.id, t.language, t.title, t.excerpt,
  case when extra.details is null then t.body else t.body || E'\n\n' || extra.details end
from pg_temp.lumi_seed_posts post
left join public.manuals manual on post.kind = 'manual' and manual.slug = post.slug
left join public.insights insight on post.kind = 'insight' and insight.slug = post.slug
cross join lateral (values
  ('en', post.title_en, post.excerpt_en, post.body_en),
  ('mm', post.title_mm, post.excerpt_mm, post.body_mm)
) as t(language, title, excerpt, body)
left join additions extra on extra.kind = post.kind and extra.slug = post.slug
  and extra.language = t.language
  and extra.original_body_md5 = md5(replace(replace(t.body, E'\r\n', E'\n'),
    'before publishing this article', 'before publishing this insight'))
where manual.id is not null or insight.id is not null
on conflict do nothing;

-- Give each demo customer a separate password. Supabase Auth uses bcrypt.
-- The auth.users insert also runs the Lumi profile trigger. All demo profiles are customers.
create temporary table if not exists lumi_seed_passwords (
  email text primary key,
  initial_password text not null
);
truncate pg_temp.lumi_seed_passwords;

with sample(email, previous_email, name, company, initial_password) as (
  values
    ('winston@twinbrothers.com', 'logistics@lumi-demo.com', 'Winston', 'Twin Brothers', 'Kyawhtet123@'),
    ('naylin.htet@mandalay-warehouse.com', 'warehouse@lumi-demo.com', 'Nay Lin Htet', 'Mandalay Demo Warehouse', null),
    ('maymyat.noe@bago-transport.com', 'fleet@lumi-demo.com', 'May Myat Noe', 'Bago Demo Transport', null),
    ('zawmin.khant@yangon-trading.com', 'office@lumi-demo.com', 'Zaw Min Khant', 'Yangon Demo Trading', null)
), credentials as materialized (
  select sample.*, gen_random_uuid() as id,
         coalesce(initial_password, 'Lumi!7-' || replace(gen_random_uuid()::text, '-', '')) as password
  from sample
  where not exists (
    select 1 from auth.users existing
    where lower(existing.email) = sample.email
      or (lower(existing.email) = sample.previous_email
          and existing.raw_app_meta_data @> '{"lumi_demo_customer":true}')
  )
), new_users as (
  insert into auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  select id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', email,
         extensions.crypt(password, extensions.gen_salt('bf', 10)), now(), '', '', '', '',
         '{"provider":"email","providers":["email"],"lumi_demo_customer":true}'::jsonb,
         jsonb_build_object('name', name, 'company_name', company), now(), now()
  from credentials
  on conflict do nothing
  returning id, email
), new_identities as (
  insert into auth.identities (provider_id, user_id, identity_data, provider, created_at, updated_at)
  select id::text, id, jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
         'email', now(), now()
  from new_users
  returning user_id
)
insert into pg_temp.lumi_seed_passwords (email, initial_password)
select c.email, c.password
from credentials c join new_identities i on i.user_id = c.id;

-- Create the predictable administrator account and promote the trigger-created profile.
with admin_seed(id) as (
  select gen_random_uuid()
  where not exists (select 1 from auth.users where lower(email) = 'admin@lumicompass.com')
), new_admin as (
  insert into auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  select id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'admin@lumicompass.com', extensions.crypt('admin123@', extensions.gen_salt('bf', 10)),
         now(), '', '', '', '',
         '{"provider":"email","providers":["email"],"lumi_demo_admin":true}'::jsonb,
         jsonb_build_object('name', 'Lumi Compass Administrator', 'company_name', 'Lumi Compass'), now(), now()
  from admin_seed
  returning id, email
)
insert into auth.identities (provider_id, user_id, identity_data, provider, created_at, updated_at)
select id::text, id, jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
       'email', now(), now()
from new_admin;

update public.profiles profile
set role = 'admin', is_active = true
from auth.users account
where profile.id = account.id
  and lower(account.email) = 'admin@lumicompass.com'
  and account.raw_app_meta_data @> '{"lumi_demo_admin":true}';

-- Resolve the app records against sample accounts and existing catalogue rows.
create temporary table lumi_seed_requests on commit drop as
with sample(email, product_slug, plan_name, cycle, instance_code, request_status, subscription_status, age_days, message) as (
  values
    ('winston@twinbrothers.com', 'lumi-logistic-compass', 'Free Trial', 'monthly', 'logistics-demo', 'approved', 'active', 8,
     'We would like to test receiving and dispatch with one Yangon delivery route.'),
    ('naylin.htet@mandalay-warehouse.com', 'warehouse-plus', 'Business', 'monthly', 'warehouse-demo', 'approved', 'active', 14,
     'Our Mandalay team wants to record transfers between two branches.'),
    ('maymyat.noe@bago-transport.com', 'fleet-tracking', 'Starter', 'monthly', 'fleet-demo', 'approved', 'paused', 18,
     'We want to compare planned and actual arrivals on our Bago routes.'),
    ('zawmin.khant@yangon-trading.com', 'financial-suite', 'Business', 'annual', 'finance-demo', 'approved', 'active', 22,
     'Our finance team wants annual access to test invoicing and supplier balances.'),
    ('zawmin.khant@yangon-trading.com', 'hr-payroll', 'Free Trial', 'monthly', 'hr-demo', 'pending', null, 1,
     'Please enable a trial for our HR team to test attendance and payroll review.'),
    ('winston@twinbrothers.com', 'fleet-tracking', 'Free Trial', 'monthly', 'fleet-demo', 'pending', null, 2,
     'We would like a separate trial to evaluate vehicle maintenance reminders.'),
    ('maymyat.noe@bago-transport.com', 'fleet-tracking', 'Business', 'annual', 'fleet-demo', 'rejected', null, 12,
     'This annual request was submitted before our team agreed on the plan.')
)
select customer.id as customer, plan.id as plan, instance.id as instance,
       sample.request_status, sample.subscription_status, sample.message,
       now() - sample.age_days * interval '1 day' as submitted_at
from sample
join auth.users account on account.email = sample.email and account.raw_app_meta_data @> '{"lumi_demo_customer":true}'
join public.profiles customer on customer.id = account.id and customer.role = 'customer'
join public.products p on p.slug = sample.product_slug
join public.instances instance on instance.code = sample.instance_code and instance.product = p.id
join lateral (
  select candidate.id from public.plans candidate
  where candidate.product = p.id and candidate.name = sample.plan_name and candidate.billing_cycle = sample.cycle
  order by candidate.id limit 1
) plan on true;

insert into public.subscription_requests (customer, plan, message, status, created_at, reviewed_at)
select s.customer, s.plan, s.message, s.request_status, s.submitted_at,
       case when s.request_status <> 'pending' then s.submitted_at + interval '6 hours' end
from pg_temp.lumi_seed_requests s
where not exists (
  select 1 from public.subscription_requests existing
  where existing.customer = s.customer and existing.plan = s.plan and existing.message = s.message
)
on conflict do nothing;

insert into public.subscriptions (customer, plan, instance, source_request, status, start_date)
select r.customer, r.plan, s.instance, r.id, s.subscription_status, approved.day
from pg_temp.lumi_seed_requests s
join public.subscription_requests r
  on r.customer = s.customer and r.plan = s.plan and r.message = s.message
cross join lateral (select (r.reviewed_at at time zone 'Asia/Yangon')::date as day) approved
where s.request_status = 'approved' and r.status = 'approved' and r.reviewed_at is not null
on conflict (source_request) do nothing;

-- Preserve the legacy end-date backfill as part of the reproducible seed path.
-- It is a no-op on the current schema because the setup trigger supplies every end date.
update public.subscriptions
set end_date = greatest(start_date, date '2027-01-01')
    + floor(random() * (date '2028-01-01' - greatest(start_date, date '2027-01-01')))::integer
where end_date is null
  and start_date < date '2028-01-01';

with tickets(email, subject, message, status, reply, age_days) as (
  values
    ('winston@twinbrothers.com', 'Opening the logistics trial',
     'Our supervisor can see the approved request. Where should we open the assigned workspace?',
     'resolved', 'Open My ERP services in the customer portal and find Lumi Logistics Workspace.', 6),
    ('naylin.htet@mandalay-warehouse.com', 'Recording an incomplete transfer',
     'Our practice transfer arrived with nine of ten cartons. Where do we record the difference?',
     'in_progress', 'Start with the branch transfer guide. We are preparing a walkthrough for the receiving team.', 3),
    ('maymyat.noe@bago-transport.com', 'Resume the fleet subscription',
     'We paused the subscription while our drivers were training. Can we resume from the portal?',
     'open', '', 2),
    ('zawmin.khant@yangon-trading.com', 'Finance access for our reviewer',
     'Where can our reviewer find the assigned ERP server address?',
     'open', '', 1)
), inserted as (
  insert into public.support_tickets (customer, subject, message, status, created_at)
  select p.id, t.subject, t.message, t.status, now() - t.age_days * interval '1 day'
  from tickets t
  join auth.users a on a.email = t.email and a.raw_app_meta_data @> '{"lumi_demo_customer":true}'
  join public.profiles p on p.id = a.id and p.role = 'customer'
  where not exists (
    select 1 from public.support_tickets old where old.customer = p.id and old.subject = t.subject
  )
  returning id, subject
)
insert into public.support_ticket_messages (ticket, author_role, body, created_at)
select i.id, 'admin', t.reply, null
from inserted i join tickets t on t.subject = i.subject
where t.reply <> '';

with inquiries(name, email, company, subject, message, status, age_days) as (
  values
    ('Win Htet', 'retail-enquiry@lumi-demo.com', 'Pyay Demo Retail',
     'Warehouse trial for two branches', 'Can our staff review stock by branch in Myanmar language?', 'new', 1),
    ('Khin Su Wai', 'finance-enquiry@lumi-demo.com', 'Mawlamyine Demo Supplies',
     'Finance reporting in MMK', 'We would like to see how the finance service presents outstanding customer balances.', 'reviewing', 4),
    ('Hlaing Ko', 'fleet-enquiry@lumi-demo.com', 'Taunggyi Demo Delivery',
     'Fleet demo access', 'Please point us to the guide for preparing a sample daily trip.', 'closed', 10)
)
insert into public.inquiries (name, email, company, subject, message, status, created_at)
select i.name, i.email, i.company, i.subject, i.message, i.status, now() - i.age_days * interval '1 day'
from inquiries i
where not exists (select 1 from public.inquiries old where old.email = i.email and old.subject = i.subject);

with events as (
  select r.customer, 'Subscription request submitted' as action, r.message as target, r.created_at
  from pg_temp.lumi_seed_requests s
  join public.subscription_requests r on r.customer = s.customer and r.plan = s.plan and r.message = s.message
  union all
  select r.customer, 'Subscription request ' || r.status, r.message, r.reviewed_at
  from pg_temp.lumi_seed_requests s
  join public.subscription_requests r on r.customer = s.customer and r.plan = s.plan and r.message = s.message
  where s.request_status <> 'pending' and r.status = s.request_status and r.reviewed_at is not null
)
insert into public.activity (account, action, target, created_at)
select e.customer, e.action, e.target, e.created_at
from events e
where not exists (
  select 1 from public.activity old
  where old.account = e.customer and old.action = e.action and old.target = e.target
);

commit;

-- Return the one-time passwords for new sample customers only.
delete from pg_temp.lumi_seed_passwords
returning email, initial_password;
