const slides=[...document.querySelectorAll("article.slide")];
const notes=[
  "What changes when the examples in a prompt show how to solve a problem? The experiment keeps the model fixed and changes the text that it sees.",
  "Read the two input boxes first. The apple problem is identical. The blue text belongs to the prompt and the green text comes from the model. This single example motivates a benchmark comparison.",
  "Toggle between the two formats. The blue words change in the example only. The model generates the text in the bottom row. These are fixed examples from the figure, not live inference.",
  "This comparison explains the motivation. The controlled experiment compares two prompts on the same model. It does not establish that prompting can replace all task-specific training.",
  "The paper studies few-shot CoT. Giving examples and asking a model to think step by step without examples are different interventions.",
  "Open Table 20 to see the actual prompt. The authors reuse this set across arithmetic datasets except AQuA, which uses multiple-choice examples.",
  "Compare the highlighted text across the three colors. The role of the intermediate result changes with the task. In all three cases, the benchmark scores the final answer.",
  "For LaMDA the authors average over five orders of the examples. For the other model families they report a single order. The handwritten solution in the prompt is separate from the scored response.",
  "Each column represents a model family and each row a dataset. Blue circles show CoT and gray points show standard prompting. The orange line marks the previous supervised best.",
  "Switch to 8B on GSM8K, then compare 62B on GSM8K and SVAMP. A single universal size threshold would miss these differences. The display subtracts the two reported rates.",
  "The comparison holds parameter count fixed. The small drop on SVAMP is an observed difference for one prompt order, not a significance claim.",
  "Compare the bars within each model. Extra output length, a bare equation and an explanation after the answer are distinct controls.",
  "The dots match the number of characters in a solution equation. They do not guarantee equal token counts or identical computation.",
  "Autoregressive generation makes earlier text available for later tokens. This comparison supports an effect of order in this setting. It leaves open exactly how the model uses its words.",
  "The exact rates come from Appendix Table 6 on page 23. The paper tries alternative writers and sets of examples. Those choices affect the magnitude of the gain.",
  "The gaps are 16.3 and 1.8 percentage points. Figure 7 uses different vertical scales across panels. Compare the actual rates.",
  "A two-word example describes the operation. Increase the length to ask whether the model can apply it to more positions. The demonstration computes the target deterministically.",
  "Read the top two panels together. Examples always use two words. The right column tests a different length. The result shows some transfer with substantial remaining errors.",
  "The authors flag this as a correct-by-chance case. Change the second group to nine penguins. The remainder becomes 15, so the last group size and the correct answer now differ.",
  "The authors report 46% and 54% of the incorrect sample. Multiplying by 50 gives 23 and 27. The denominator excludes correct responses.",
  "The study measures behavior under several prompting conditions. A useful follow-up is to change an intermediate value and test how the answer responds. That would be a new experiment."
];
const examples={
  "prompt": [
    "A new demonstration",
    "<p>A box holds four pens. Mina adds three pairs. How many pens does it hold?</p><div class=\"cols\"><div><h3>Standard</h3><p>10 pens.</p></div><div><h3>CoT</h3><p>Three pairs add six pens. The box now holds 4 + 6 = 10 pens.</p></div></div><p class=\"muted\">Illustration of the two prompt formats.</p>"
  ],
  "gap": [
    "A difference in solve rates",
    "<p>On GSM8K, PaLM 540B scores 17.9% with standard prompting and 56.9% with CoT.</p><p><strong>56.9 − 17.9 = 39.0 percentage points.</strong></p><p>Both rates measure the share of problems that the model solved.</p>"
  ],
  "order": [
    "Which text can the model use?",
    "<p>Suppose the answer is 12. In “7 + 5 = 12, so the answer is 12,” the addition appears before the final answer.</p><p>In “The answer is 12 because 7 + 5 = 12,” the model has already committed to 12 when it starts the explanation.</p>"
  ],
  "coin": [
    "Tracking a coin",
    "<p>A coin starts heads up. Ada flips it, Ben leaves it alone, Cora flips it and Dan leaves it alone.</p><p>The four states are tails, tails, heads and heads. Two flips return the coin to heads.</p><p class=\"muted\">Illustration of the four-action test.</p>"
  ]
};
const topics={
  "Few-shot prompting": [
    "Few-shot prompting",
    "<p>A few solved examples precede a new question in the same input. The model uses them as context while its weights stay fixed.</p>"
  ],
  "Exemplar": [
    "Exemplar",
    "<p>One solved example in the prompt. In the CoT condition, it includes a written solution before the answer.</p>"
  ],
  "Chain of thought": [
    "Chain of thought",
    "<p>In this paper, a chain of thought is a written sequence of intermediate steps. A person writes the steps in the examples. The model generates its own text for the test item.</p>"
  ],
  "Greedy decoding": [
    "Greedy decoding",
    "<p>At each position the model selects the highest-probability next token. These scores use one continuation per question.</p>"
  ],
  "GSM8K": [
    "GSM8K",
    "<p>A benchmark of grade-school math word problems. The authors measure the percentage of questions for which the final answer is correct.</p>"
  ],
  "PaLM": [
    "PaLM",
    "<p>A family of language models. The three sizes here have 8 billion, 62 billion and 540 billion parameters.</p>"
  ],
  "Percentage points": [
    "Percentage points",
    "<p>Subtract the two percentages. A rise from 17.9% to 56.9% equals 39.0 percentage points.</p>"
  ],
  "Ablation": [
    "Ablation",
    "<p>A controlled change to a method. Moving the explanation after the answer tests whether the order matters.</p>"
  ],
  "Length generalization": [
    "Length generalization",
    "<p>The prompt contains short examples. The test question requires more steps of the same kind. Here, the examples use two names or actions.</p>"
  ],
  "Faithfulness": [
    "Faithfulness",
    "<p>Does the written explanation accurately describe what led the model to its answer? Judging the final answer alone cannot settle this question.</p>"
  ]
};
let current=0, readerOpen=false;
const toc=document.querySelector('#toc-list');let lastSection='';
slides.forEach((s,i)=>{if(s.dataset.section!==lastSection){let li=document.createElement('li');li.className='section';li.textContent=s.dataset.section;toc.append(li);lastSection=s.dataset.section;}let li=document.createElement('li'),a=document.createElement('a'),n=document.createElement('span');a.href='#'+s.id;n.textContent=String(i+1).padStart(2,'0');a.append(n,document.createTextNode(s.querySelector('h1,h2').textContent));li.append(a);toc.append(li);a.addEventListener('click',()=>document.querySelector('#toc-dialog').close());});

function render(focus=false){let idx=slides.findIndex(s=>s.id===location.hash.slice(1));current=idx<0?0:idx;slides.forEach((s,i)=>s.hidden=i!==current);document.querySelector('#slide-number').textContent=`${current+1} / ${slides.length}`;document.querySelector('#previous').disabled=current===0;document.querySelector('#next').disabled=current===slides.length-1;document.querySelector('#progress-value').style.width=`${100*(current+1)/slides.length}%`;toc.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+slides[current].id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});document.title=`CoT — ${slides[current].querySelector('h1,h2').textContent}`;if(readerOpen)loadPage();if(focus){slides[current].querySelector('h1,h2').focus({preventScroll:true});window.scrollTo(0,0);}}
function move(delta){const n=Math.max(0,Math.min(slides.length-1,current+delta));location.hash=slides[n].id;}
window.addEventListener('hashchange',()=>render(true));document.querySelector('#previous').onclick=()=>move(-1);document.querySelector('#next').onclick=()=>move(1);
function openDialog(id){document.querySelector(id).showModal();}
document.querySelector('#toc-open').onclick=()=>openDialog('#toc-dialog');
document.querySelector('#notes-open').onclick=()=>{document.querySelector('#notes-body').textContent=notes[current];openDialog('#notes-dialog');};
document.addEventListener('click',e=>{const close=e.target.closest('[data-close]');if(close)close.closest('dialog').close();const topic=e.target.closest('[data-topic]');if(topic){let v=topics[topic.dataset.topic];document.querySelector('#topic-title').textContent=v[0];let b=document.querySelector('#topic-body');b.innerHTML=v[1];openDialog('#topic-dialog');}const example=e.target.closest('[data-example]');if(example){let v=examples[example.dataset.example];document.querySelector('#example-title').textContent=v[0];let b=document.querySelector('#example-body');b.innerHTML=v[1];openDialog('#example-dialog');}const f=e.target.closest('[data-figure]');if(f){let im=document.querySelector('#figure-full');im.src=`assets/figure-${f.dataset.figure}.png`;im.alt=f.querySelector('img').alt;document.querySelector('#figure-title').textContent=`Paper Figure ${f.dataset.figure.replace(/^0/, "")}`;openDialog('#figure-dialog');}});
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
document.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable]'))return;if(e.key===' '&&e.target.closest('button,a'))return;if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();move(1);}else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();move(-1);}else if(e.key==='Home'){e.preventDefault();location.hash=slides[0].id;}else if(e.key==='End'){e.preventDefault();location.hash=slides.at(-1).id;}else if(e.key.toLowerCase()==='c')openDialog('#toc-dialog');else if(e.key.toLowerCase()==='r')setReader(!readerOpen);else if(e.key==='Escape'&&readerOpen)setReader(false);});
let paperPage=1;
function loadPage(p=Number(slides[current].dataset.page)){paperPage=Math.max(1,Math.min(43,p));document.querySelector('#pdf-viewer').src=`reader.html#page=${paperPage}`;document.querySelector('#reader-page').textContent=`Paper / page ${paperPage}`;document.querySelector('#paper-tab').href=`assets/paper.pdf#page=${paperPage}`;}
function setReader(open){readerOpen=open;document.body.classList.toggle('reading',open);document.querySelector('#reader').hidden=!open;document.querySelector('#read-open').setAttribute('aria-pressed',String(open));document.querySelector('#read-open').textContent=open?'Close paper':'Read paper';if(open){loadPage();if(matchMedia('(max-width:780px)').matches)document.querySelector('#reader').scrollIntoView({block:'start'});}else{document.querySelector('#pdf-viewer').src='about:blank';document.querySelector('#read-open').focus();window.scrollTo(0,0);}}
document.querySelector('#read-open').onclick=()=>setReader(!readerOpen);document.querySelector('#reader-close').onclick=()=>setReader(false);document.querySelector('#paper-prev').onclick=()=>loadPage(paperPage-1);document.querySelector('#paper-next').onclick=()=>loadPage(paperPage+1);
const theme=document.querySelector('#theme-toggle');let dark=false;try{dark=localStorage.getItem('cot-theme')==='dark';}catch{}function applyTheme(){document.documentElement.dataset.theme=dark?'dark':'light';theme.textContent=dark?'Light mode':'Dark mode';theme.setAttribute('aria-pressed',String(dark));}theme.onclick=()=>{dark=!dark;applyTheme();try{localStorage.setItem('cot-theme',dark?'dark':'light');}catch{}};applyTheme();
render();


// PaLM solve rates. Appendix Table 2, columns in the order shown on page 21.
const palm = [
 [[4.9,4.1],[15.1,16.8],[23.7,25.2],[19.3,21.7],[26.2,30.5]],
 [[9.6,29.9],[48.2,46.7],[58.7,61.9],[25.6,22.4],[61.8,80.3]],
 [[17.9,56.9],[69.4,79.0],[72.1,73.9],[25.2,35.8],[79.2,93.3]]
];
const el=id=>document.getElementById(id);
function compare(){
  const dataset=el('dataset'),size=el('size');
  const rates=palm[size.selectedIndex][dataset.selectedIndex];
  const delta=rates[1]-rates[0];
  el('scale-bars').innerHTML=rates.map((v,i)=>
    '<div class="barrow"><span>'+(i?'CoT':'Standard')+'</span><div class="track"><div style="width:'+v+'%"></div></div><b>'+v.toFixed(1)+'%</b></div>').join('');
  el('scale-result').textContent='On '+dataset.value+', PaLM '+size.value+' scores '+Math.abs(delta).toFixed(1)+' percentage points '+(delta>0?'higher':'lower')+' with CoT.';
}
el('size').onchange=compare;
el('dataset').onchange=compare;
compare();

const controls=[
 ['23 − 20 + 6 = 9. The answer is 9.','Can an equation alone convey the operations?',5.4],
 ['....... The answer is 9.','Does adding filler before the answer help?',6.4],
 ['9 apples. Using 20 leaves 3, then buying 6 brings the total to 9.','Does an explanation help if it comes after the answer?',6.1],
 ['Using 20 of the 23 apples leaves 3. Buying 6 brings the total to 9. The answer is 9.','What happens when the model can use the steps before it answers?',14.3]
];
const switches={
 prompt(i){
  el('demo-steps').hidden=!i;
  el('demo-answer').textContent=i?'23 − 20 = 3 apples left. Then 3 + 6 = 9 apples.':'27';
 },
 control(i){
  const [example,q,s]=controls[i];
  el('variant').textContent=example;
  el('hypothesis').textContent=q;
  el('score').textContent=s+'% solved, compared with 6.5% for standard prompting.';
 },
 letters(i){
  const words=['Amy','Brown','Alex','Mira'].slice(0,2+i);
  el('words').innerHTML=words.map(w=>'<span>'+w.slice(0,-1)+'<b class="ink">'+w.at(-1)+'</b></span>').join(' ');
  el('joined').textContent=words.map(w=>w.at(-1)).join('');
 }
};
document.querySelectorAll('.choice').forEach(group=>{
 const buttons=[...group.querySelectorAll('button')];
 for(const button of buttons)button.onclick=()=>{
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   switches[button.dataset.switch](+button.dataset.index);
 };
 buttons[0].click();
});
