import {getDocument,GlobalWorkerOptions,TextLayer} from './assets/pdf.min.mjs';
GlobalWorkerOptions.workerSrc=new URL('./assets/pdf.worker.min.mjs',import.meta.url).href;
const container=document.querySelector('#pages'),status=document.querySelector('#status');
let pdf,scale,rendering=new Map(),observer,resizeTimer;
const pages=[];
const targetPage=()=>Math.max(1,Math.min(pdf?.numPages||37,Number(new URLSearchParams(location.hash.slice(1)).get('page'))||1));
async function renderPage(number){
 if(rendering.has(number))return rendering.get(number);
 const task=(async()=>{const wrapper=pages[number-1],page=await pdf.getPage(number),viewport=page.getViewport({scale}),canvas=document.createElement('canvas'),context=canvas.getContext('2d');const ratio=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.floor(viewport.width*ratio);canvas.height=Math.floor(viewport.height*ratio);canvas.style.width=viewport.width+'px';canvas.style.height=viewport.height+'px';wrapper.append(canvas);await page.render({canvasContext:context,viewport,transform:ratio===1?null:[ratio,0,0,ratio,0,0]}).promise;const text=document.createElement('div');text.className='textLayer';text.style.setProperty('--scale-factor',scale);text.style.setProperty('--total-scale-factor',scale);wrapper.append(text);await new TextLayer({textContentSource:await page.getTextContent(),container:text,viewport}).render();wrapper.dataset.rendered='true';})();
 rendering.set(number,task);return task;
}
async function jump(){if(!pdf)return;const number=targetPage();window.scrollTo({top:pages[number-1].offsetTop});status.textContent='Loading page '+number+'…';status.hidden=false;await renderPage(number);status.hidden=true;}
async function layout(){
 const page=await pdf.getPage(1),base=page.getViewport({scale:1});scale=Math.max(.25,(document.documentElement.clientWidth-24)/base.width);container.replaceChildren();pages.length=0;rendering.clear();observer?.disconnect();observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)renderPage(Number(entry.target.dataset.page)).catch(showError);},{rootMargin:'350px 0px'});
 for(let n=1;n<=pdf.numPages;n++){const wrapper=document.createElement('section');wrapper.className='paper-page';wrapper.dataset.page=n;wrapper.style.width=base.width*scale+'px';wrapper.style.height=base.height*scale+'px';wrapper.style.setProperty('--scale-factor',scale);wrapper.style.setProperty('--total-scale-factor',scale);wrapper.setAttribute('aria-label','Paper page '+n);pages.push(wrapper);container.append(wrapper);observer.observe(wrapper);}
 await jump();
}
function showError(error){status.hidden=false;status.textContent='Could not render this page. Open PDF in a new tab.';console.error(error);}
window.addEventListener('hashchange',()=>jump().catch(showError));
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>layout().catch(showError),200);});
try{pdf=await getDocument(new URL('./assets/paper.pdf',import.meta.url).href).promise;await layout();}catch(error){showError(error);container.innerHTML='<p class="error">The embedded reader could not load. <a href="assets/paper.pdf" target="_blank" rel="noopener">Open the original PDF</a>.</p>';}
