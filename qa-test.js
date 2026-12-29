// LeatherKit QA — jsdom functional tests. Run: node qa-test.js
// Hand-verified maths (checked independently before writing this file):
//  Bifold panels: 23x9.5=218.5 + 22x9=198 + 6x(10x6.5=65)=390 + 21x8.5=178.5 => net 985 cm2.
//  985/929.0304 = 1.0602 sq ft -> 1.06. Waste 15%: 985x1.15 = 1132.75 cm2 = 1.2193 sq ft -> 1.22.
//  Hide share: 1.2193/18 = 6.77% -> 6.8%. Cost: 1.2193 x Rs220 = Rs268.24 -> Rs268.
//  Tote: 2x1520 + 2x456 + 480 + 2x195 + 360 = 5182 cm2. Card holder 341.5, belt 453,
//  notebook cover 1200, key fob 52 cm2.
//  Stitch default: seam 20cm, 7 SPI -> spacing 25.4/7 = 3.63mm;
//  holes round(20/2.54x7)+1 = round(55.12)+1 = 56; thread 4x20+15 = 95cm = 0.95m.
//  5 SPI: spacing 5.08mm, holes round(39.37)+1 = 40. Factor 3, tails 10: 3x20+10 = 70cm.
//  Thickness: 5oz = 1.985mm -> 1.99; 8oz = 3.176 -> 3.18mm; 2mm = 5.04oz; 1.6mm = 4.03oz.
//  Edge paint: 180/10 x 0.3 x 3 coats = 16.2ml. Conditioner: 2 sq ft x 5ml = 10.0ml.
//  Sample log: 3 projects, 4.5+2+3 = 9.5 hrs, Rs420+1850+650 = Rs2,920, 1 done.
const fs = require('fs');
const { JSDOM } = require('../sundown/node_modules/jsdom');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };
const errors = [];
const dom = new JSDOM(html, {
  runScripts: 'dangerously', url: 'https://abhiramunni.github.io/leatherkit/', pretendToBeVisual: true,
  beforeParse(w) {
    w.addEventListener('error', e => errors.push(e.message));
    w.HTMLElement.prototype.scrollIntoView = function () {};
  }
});
const d = dom.window.document, $ = id => d.getElementById(id);
const fire = el => { el.dispatchEvent(new dom.window.Event('input', { bubbles: true })); el.dispatchEvent(new dom.window.Event('change', { bubbles: true })); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const txt = id => $(id).textContent.trim();

(async () => {
  await sleep(80); // DOMContentLoaded init

  // --- intro + onboarding coach ---
  ok($('introTitle').textContent === 'LeatherKit', 'intro title letters spell LeatherKit');
  ok($('intro') !== null, 'intro overlay exists');
  $('intro').click();
  ok($('intro').classList.contains('gone'), 'tap-to-skip dismisses intro');
  ok($('coach').classList.contains('open'), 'coach opens after first intro');
  ok(txt('coachStep') === 'Step 1 of 3', 'coach step 1 label');
  $('coachNext').click();
  ok(txt('coachStep') === 'Step 2 of 3', 'coach advances to step 2');
  $('coachNext').click();
  ok(txt('coachStep') === 'Step 3 of 3', 'coach advances to step 3');
  ok(txt('coachNext') === 'Start planning', 'final coach button label');
  $('coachNext').click();
  ok(!$('coach').classList.contains('open'), 'coach closes at end');
  let saved = JSON.parse(dom.window.localStorage.getItem('leatherkit_v1'));
  ok(saved && saved.seenIntro === true && saved.onboarded === true, 'intro/coach flags saved under leatherkit_v1');

  // --- planner defaults: bifold, hand-verified above ---
  ok(d.querySelectorAll('#presetRow .preset-btn').length === 6, '6 preset buttons');
  ok(txt('presetName') === 'Bifold wallet', 'default preset is bifold');
  ok(d.querySelectorAll('#cutBody tr').length === 4, 'bifold has 4 panel rows');
  ok($('cutBody').textContent.includes('Card pocket'), 'cut list lists card pockets');
  ok(txt('cutTotal').includes('985'), 'cut total 985 cm2, got ' + txt('cutTotal'));
  ok(txt('netCm2').includes('985'), 'net 985 cm2');
  ok(txt('netSqft').includes('1.06'), 'net 1.06 sq ft, got ' + txt('netSqft'));
  ok(txt('wasteCm2').includes('1,132.8') || txt('wasteCm2').includes('1132.8'), 'waste area 1132.8 cm2, got ' + txt('wasteCm2'));
  ok(txt('wasteSqft').includes('1.22'), 'waste 1.22 sq ft, got ' + txt('wasteSqft'));
  ok(txt('hidePct') === '6.8%', 'hide share 6.8%, got ' + txt('hidePct'));
  ok(txt('leatherCost').includes('268'), 'leather cost Rs268, got ' + txt('leatherCost'));
  ok(txt('hidesNeeded').includes('one hide'), 'fits in one hide');

  // --- quantity scaling ---
  $('qty').value = '2'; fire($('qty'));
  ok(txt('netCm2').includes('1,970'), 'qty 2 doubles net to 1970, got ' + txt('netCm2'));
  ok($('cutBody').textContent.includes('12'), 'card pockets scale to 12');
  $('qty').value = '1'; fire($('qty'));

  // --- waste + price edits ---
  $('waste').value = '0'; fire($('waste'));
  ok(txt('wasteCm2').includes('985'), '0% waste = net area');
  $('waste').value = '15'; fire($('waste'));
  $('priceSqft').value = '440'; fire($('priceSqft'));
  ok(txt('leatherCost').includes('536'), 'double price doubles cost to Rs536, got ' + txt('leatherCost'));
  $('priceSqft').value = '220'; fire($('priceSqft'));

  // --- preset switching (hand-verified panel totals) ---
  const presetBtn = name => [...d.querySelectorAll('#presetRow .preset-btn')].find(b => b.textContent.includes(name));
  presetBtn('Tote bag').click();
  ok(txt('cutTotal').includes('5,182'), 'tote net 5182 cm2, got ' + txt('cutTotal'));
  ok(d.querySelectorAll('#cutBody tr').length === 5, 'tote has 5 panel rows');
  presetBtn('Card holder').click();
  ok(txt('cutTotal').includes('341.5'), 'card holder net 341.5, got ' + txt('cutTotal'));
  presetBtn('Belt').click();
  ok(txt('cutTotal').includes('453'), 'belt net 453, got ' + txt('cutTotal'));
  presetBtn('Notebook cover').click();
  ok(txt('cutTotal').includes('1,200'), 'notebook net 1200, got ' + txt('cutTotal'));
  presetBtn('Key fob').click();
  ok(txt('cutTotal').includes('52'), 'key fob net 52, got ' + txt('cutTotal'));
  presetBtn('Bifold wallet').click();
  ok(txt('cutTotal').includes('985'), 'back to bifold 985');

  // --- more-than-one-hide warning: tote x10 on an 18 sq ft hide ---
  presetBtn('Tote bag').click();
  $('qty').value = '10'; fire($('qty'));
  ok(parseFloat(txt('hidePct')) > 100, 'tote x10 exceeds one hide, got ' + txt('hidePct'));
  ok($('planNote').textContent.includes('more than one hide'), 'over-hide warning shown');
  $('qty').value = '1'; fire($('qty'));
  presetBtn('Bifold wallet').click();

  // --- stitch defaults, hand-verified ---
  ok(txt('spacingMm') === '3.63 mm', '7 SPI spacing 3.63mm, got ' + txt('spacingMm'));
  ok(txt('holeCount') === '56', '56 holes, got ' + txt('holeCount'));
  ok(txt('threadCm') === '95 cm', 'thread 95cm, got ' + txt('threadCm'));
  ok(txt('threadM').includes('0.95'), 'thread 0.95m');
  ok(d.querySelectorAll('#stitchRuler .hole').length === 56, 'ruler draws 56 holes');
  ok(d.querySelectorAll('#spiSeg button').length === 5, 'SPI selector 5-9 = 5 buttons');
  [...d.querySelectorAll('#spiSeg button')].find(b => b.dataset.spi === '5').click();
  ok(txt('spacingMm') === '5.08 mm', '5 SPI spacing 5.08mm, got ' + txt('spacingMm'));
  ok(txt('holeCount') === '40', '5 SPI = 40 holes, got ' + txt('holeCount'));
  [...d.querySelectorAll('#spiSeg button')].find(b => b.dataset.spi === '7').click();
  $('threadFactor').value = '3'; $('tailLen').value = '10';
  fire($('threadFactor')); fire($('tailLen'));
  ok(txt('threadCm') === '70 cm', 'factor 3 + 10cm tails = 70cm, got ' + txt('threadCm'));
  $('threadFactor').value = '4'; $('tailLen').value = '15';
  fire($('threadFactor')); fire($('tailLen'));
  $('seamLen').value = '100'; fire($('seamLen'));
  ok(d.querySelectorAll('#stitchRuler .hole').length === 60, 'ruler caps drawing at 60 holes');
  ok(txt('rulerNote').includes('first 60'), 'ruler truncation note shown');
  $('seamLen').value = '20'; fire($('seamLen'));

  // --- thickness, hand-verified ---
  ok(txt('ozVal') === '5', 'default 5 oz');
  ok(txt('mmOut') === '1.99 mm', '5oz = 1.99mm, got ' + txt('mmOut'));
  ok(txt('ozOut2') === '5.04 oz', '2mm = 5.04oz, got ' + txt('ozOut2'));
  ok(d.querySelectorAll('#bandList .band').length === 5, '5 thickness bands');
  ok(d.querySelector('#bandList .band.on').textContent.includes('5–6 oz'), '5oz highlights bag band');
  $('ozRange').value = '8'; fire($('ozRange'));
  ok(txt('mmOut') === '3.18 mm', '8oz = 3.18mm, got ' + txt('mmOut'));
  ok(d.querySelector('#bandList .band.on').textContent.includes('Belts'), '8oz highlights belt band');
  $('mmInput').value = '1.6'; fire($('mmInput'));
  ok(txt('ozOut2') === '4.03 oz', '1.6mm = 4.03oz, got ' + txt('ozOut2'));
  $('ozRange').value = '5'; $('mmInput').value = '2'; fire($('ozRange')); fire($('mmInput'));

  // --- edge & conditioner, hand-verified ---
  ok(txt('paintOut') === '16.2 ml', 'edge paint 16.2ml, got ' + txt('paintOut'));
  ok(txt('condOut') === '10.0 ml', 'conditioner 10.0ml, got ' + txt('condOut'));
  $('coats').value = '1'; fire($('coats'));
  ok(txt('paintOut') === '5.4 ml', 'one coat = 5.4ml, got ' + txt('paintOut'));
  $('coats').value = '3'; fire($('coats'));
  $('condArea').value = '4'; fire($('condArea'));
  ok(txt('condOut') === '20.0 ml', '4 sq ft conditioner = 20ml');
  $('condArea').value = '2'; fire($('condArea'));

  // --- project log: samples + totals, hand-verified ---
  const items = () => d.querySelectorAll('#logList .log-item');
  ok(items().length === 3, '3 sample projects seeded');
  ok($('logList').textContent.includes('Sample'), 'samples labelled');
  ok(txt('totProjects') === '3', 'total projects 3');
  ok(txt('totHours') === '9.5', 'total hours 9.5, got ' + txt('totHours'));
  ok(txt('totCost').includes('2,920'), 'total cost Rs2,920, got ' + txt('totCost'));
  ok(txt('totDone').includes('1 finished'), '1 finished sample');

  // add
  $('pName').value = 'QA test pouch'; $('pStatus').value = 'planned';
  $('pHours').value = '1.5'; $('pCost').value = '300';
  $('logForm').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
  ok(items().length === 4, 'project added');
  ok(txt('totHours') === '11', 'hours now 11, got ' + txt('totHours'));
  ok(txt('totCost').includes('3,220'), 'cost now Rs3,220, got ' + txt('totCost'));
  // edit the new project
  [...d.querySelectorAll('[data-edit]')][0].click();
  ok(txt('addProject') === 'Save changes', 'edit mode button label');
  ok($('pName').value === 'QA test pouch', 'edit fills form');
  $('pStatus').value = 'done'; $('pCost').value = '350';
  $('logForm').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
  ok(txt('totCost').includes('3,270'), 'edit updates cost to Rs3,270, got ' + txt('totCost'));
  ok(txt('totDone').includes('2 finished'), 'edit to done updates finished count');
  ok(txt('addProject') === 'Add project', 'back to add mode after save');
  // delete it
  [...d.querySelectorAll('[data-del]')][0].click();
  ok(items().length === 3, 'project deleted');
  // remove samples
  $('removeSamples').click();
  ok(items().length === 0, 'samples removed');
  ok($('logEmpty').style.display === 'block', 'empty-log helper shown');
  ok(txt('totCost').includes('0'), 'totals reset after sample removal');

  // --- leather guide cards ---
  const cards = d.querySelectorAll('#leatherGrid .leather-card');
  ok(cards.length === 6, '6 leather cards');
  ok($('leatherGrid').textContent.includes('Veg-tan') && $('leatherGrid').textContent.includes('Pull-up'), 'veg-tan and pull-up present');
  cards[0].click();
  ok(cards[0].classList.contains('open'), 'leather card expands on tap');
  ok(cards[0].getAttribute('aria-expanded') === 'true', 'aria-expanded set');
  cards[0].click();
  ok(!cards[0].classList.contains('open'), 'leather card collapses');

  // --- checklist ---
  const boxes = () => d.querySelectorAll('#checkList [data-check]');
  ok(boxes().length === 8, '8 checklist steps');
  ok(txt('checkProgress').includes('0 of 8'), 'checklist starts 0 of 8');
  boxes()[0].checked = true;
  boxes()[0].dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  ok(txt('checkProgress').includes('1 of 8'), 'tick updates progress');
  saved = JSON.parse(dom.window.localStorage.getItem('leatherkit_v1'));
  ok(saved.checks[0] === true, 'checklist tick persisted');
  $('resetCheck').click();
  ok(txt('checkProgress').includes('0 of 8'), 'checklist reset works');

  // --- quiz: answer all correctly (answers 1,1,2,1,2,1) ---
  ok(d.querySelectorAll('#quizBox .quiz-q').length === 6, '6 quiz questions');
  [1, 1, 2, 1, 2, 1].forEach((a, qi) => {
    d.querySelector('input[name="q' + qi + '"][value="' + a + '"]').checked = true;
  });
  $('quizSubmit').click();
  ok(txt('quizScore').includes('6 / 6'), 'perfect score, got ' + txt('quizScore'));
  ok(txt('quizBest').includes('6 / 6'), 'best score saved and shown');
  saved = JSON.parse(dom.window.localStorage.getItem('leatherkit_v1'));
  ok(saved.quizBest === 6, 'quiz best persisted in storage');
  $('quizReset').click();
  ok(txt('quizScore') === '', 'quiz reset clears score');
  // wrong answers score lower and do not overwrite best
  [0, 0, 0, 0, 0, 0].forEach((a, qi) => {
    d.querySelector('input[name="q' + qi + '"][value="' + a + '"]').checked = true;
  });
  $('quizSubmit').click();
  ok(txt('quizScore').includes('0 / 6'), 'all-wrong scores 0, got ' + txt('quizScore'));
  ok(txt('quizBest').includes('6 / 6'), 'best score survives a bad run');

  // --- guides + summary ---
  ok(d.querySelectorAll('#guideList details.guide').length === 6, '6 plain-words guides');
  $('copySummary').click();
  await sleep(30);
  ok($('summaryBox').style.display === 'block', 'summary box shown after copy tap');
  ok($('summaryBox').value.includes('Bifold wallet'), 'summary names the project');
  ok($('summaryBox').value.includes('985'), 'summary carries net area');
  ok($('summaryBox').value.includes('56 holes'), 'summary carries stitch holes');

  // --- images referenced with fallbacks ---
  ok(html.includes('leatherkit-hero.webp'), 'hero image referenced');
  ok(html.includes('leatherkit-flatlay.webp'), 'flatlay image referenced');
  ok((html.match(/onerror=/g) || []).length >= 2, 'image onerror fallbacks present');
  ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html), 'no pictographic emoji in page');

  // --- two-tap erase ---
  $('pName').value = 'Erase me'; $('pHours').value = '1'; $('pCost').value = '100';
  $('logForm').dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
  ok(items().length === 1, 'project present before erase');
  $('eraseAll').click();
  ok(items().length === 1, 'first erase tap only arms, deletes nothing');
  ok(txt('eraseAll').includes('really erase'), 'armed erase label');
  $('eraseAll').click();
  ok(items().length === 0, 'second erase tap clears the log');
  ok(txt('quizBest').includes('not attempted'), 'erase clears quiz best');
  saved = JSON.parse(dom.window.localStorage.getItem('leatherkit_v1'));
  ok(saved && saved.log.length === 0, 'storage holds empty log after erase');

  ok(errors.length === 0, 'zero uncaught JS errors' + (errors.length ? ': ' + errors.join('; ') : ''));
  console.log('\nLeatherKit QA: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('QA crashed:', e); process.exit(1); });
