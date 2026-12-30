(() => {
  'use strict';
  const $ = id => document.getElementById('p-' + id);
  const form = document.getElementById('practice-filters');
  const size = 30;
  const fmt = n => n.toLocaleString('zh-CN');
  const score = n => n == null ? '—' : n.toFixed(1);
  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  let companies, questions, results, page = 1;
  const period = () => Number($('period').value) || 1;
  const selected = () => $('company').value === '' ? null : Number($('company').value);
  const compare = col => (a, b) => (b[col] ?? -1) - (a[col] ?? -1) || a[0] - b[0];
  const cnUrl = q => 'https://leetcode.cn/problems/' + q.slug + '/';

  function openDetails(q) {
    const company = selected(), col = period();
    $('detail-title').textContent = q.id + '. ' + q.title;
    $('detail-en').textContent = q.en;
    $('detail-tags').textContent = [q.difficulty, q.paid ? '会员题' : '免费题', ...q.tags].join(' / ');
    $('cn').href = cnUrl(q);
    $('us').href = 'https://leetcode.com/problems/' + q.slug + '/';
    $('detail-info').textContent = '共 ' + q.scores.length + ' 家公司。横线表示该时段无记录。';
    const rows = [...q.scores].sort((a,b) => Number(b[0] === company) - Number(a[0] === company) || compare(col)(a,b));
    $('scores').replaceChildren(...rows.map(row => {
      const tr = node('tr', row[0] === company ? 'p-selected' : '');
      const heading = node('th', '', companies[row[0]]);
      heading.scope = 'row';
      tr.append(heading);
      row.slice(1).forEach((n,i) => tr.append(node('td', n == null ? 'p-none' : i+1 === col ? 'p-current' : '', score(n))));
      return tr;
    }));
    $('detail').showModal();
    $('detail').scrollTop = 0;
    $('detail').querySelector('.practice-scroll').scrollTo(0,0);
  }

  function makeRow({q, rows}) {
    const article = node('article','practice-row');
    const info = node('div','p-info');
    const link = node('a','p-title',q.title);
    link.href = cnUrl(q);
    link.target = '_blank';
    link.rel = 'noopener';
    link.title = q.en;
    info.append(link);
    if(q.paid) info.append(node('span','p-paid','会员'));
    info.append(node('div','p-tags',q.tags.join(' / ')));
    const difficulty = node('span','p-level',q.difficulty);
    difficulty.dataset.level = q.difficulty;
    const scores = node('div','p-companies');
    for(const row of rows.slice(0,2)) {
      const company = node('span');
      company.append(node('span','',companies[row[0]]), node('b','',score(row[period()])));
      scores.append(company);
    }
    const count = node('button','p-companies-open',q.scores.length + ' 家');
    count.type = 'button';
    count.setAttribute('aria-label','查看' + q.title + '的全部 ' + q.scores.length + ' 家公司频率');
    count.setAttribute('aria-haspopup','dialog');
    count.addEventListener('click',()=>openDetails(q));
    article.append(node('span','p-number',q.id),info,difficulty,scores,count);
    return article;
  }

  function showPage(p, scroll = false) {
    const total = Math.ceil(results.length / size);
    page = Math.max(1, Math.min(p, total));
    const slice = results.slice((page - 1)*size, page*size);
    $('list').replaceChildren(...slice.map(makeRow));
    if (!slice.length) $('list').append(node('p','p-empty','没有匹配的题目，试试其他时段或重置筛选。'));
    $('pagination').hidden = total <= 1;
    $('prev').disabled = page === 1;
    $('next').disabled = page >= total;
    $('page').replaceChildren(...Array.from({length:total},(_,i)=>new Option(i+1,i+1)));
    $('page').value = String(page);
    $('pages').textContent = '共 ' + total + ' 页';
    if(scroll) form.scrollIntoView({block:'start'});
  }

  function filter() {
    const term = $('query').value.trim().toLowerCase();
    const company = selected(), col = period(), level = $('level').value, topic = $('topic').value;
    const sort = $('order').value;
    const exactId = /^#?\d+$/.test(term) ? Number(term.replace('#','')) : null;
    results = [];
    for (const q of questions) {
      if (level && q.difficulty !== level || topic && !q.tags.includes(topic) || $('free').checked && q.paid) continue;
      if (exactId !== null ? q.id !== exactId : term && !q.search.includes(term)) continue;
      // A missing All score is still a valid company match when no time filter is active.
      const rows = q.scores.filter(row => (company === null || row[0] === company) && (!$('period').value || row[col] != null));
      if(!rows.length) continue;
      rows.sort(compare(col));
      results.push({q, rows, best:rows[0][col] ?? -1});
    }
    const byScore = sort === 'score' || sort === 'auto' && company !== null;
    results.sort((a,b) => {
      if(sort === 'id') return a.q.id - b.q.id;
      if(byScore) return b.best - a.best || a.q.id - b.q.id;
      return b.q.scores.length - a.q.scores.length || a.q.id - b.q.id;
    });
    $('count').textContent = fmt(results.length) + ' 道题';
    $('rank-title').textContent = company === null ? '公司与频率（前两家）' : '所选公司与频率';
    $('hint').textContent = ($('period').value ? '显示所选时段的频率。' : '所有记录包含仅在分时段出现的题目，列表显示全时段评分。') +
      '点击题名做题，点击公司数查看全部公司和时段。';
    showPage(1);
  }

  async function init() {
    const response = await fetch(document.getElementById('practice').dataset.source);
    if(!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    companies = data.companies;
    questions = data.questions;
    const counts = new Map(), topics = new Map();
    for (const q of questions) {
      q.search = [q.title,q.en,q.slug].join(' ').toLowerCase();
      for (const [id] of q.scores) counts.set(id,(counts.get(id)||0)+1);
      for (const t of q.tags) topics.set(t,(topics.get(t)||0)+1);
    }
    companies.forEach((name,id) => {
      if (counts.has(id)) $('company').add(new Option(name + ' (' + counts.get(id) + ')',id));
    });
    for (const [name,n] of [...topics].sort((a,b)=>b[1]-a[1])) $('topic').add(new Option(name + ' (' + n + ')',name));
    $('source').href += '/tree/' + data.commit;
    document.getElementById('practice-meta').textContent = fmt(questions.length) + ' 道题，覆盖 ' + counts.size + ' 家公司';
    form.addEventListener('submit', e=>e.preventDefault());
    form.addEventListener('input', filter);
    form.addEventListener('reset', ()=>requestAnimationFrame(filter));
    $('prev').onclick=()=>showPage(page-1,true);
    $('next').onclick=()=>showPage(page+1,true);
    $('page').onchange=()=>showPage(Number($('page').value),true);
    filter();
  }
  init().catch(error=>{
    console.error(error);
    $('count').textContent='题库加载失败，请刷新页面或下载 Excel。';
  });
})();
