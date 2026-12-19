const grid=document.querySelector('#asset-gallery-grid');
const searchInput=document.querySelector('#asset-search');
const results=document.querySelector('#asset-results');
const emptyState=document.querySelector('#asset-gallery-empty');
const errorState=document.querySelector('#asset-gallery-error');
const moreButton=document.querySelector('#asset-gallery-more');
const filterButtons=[...document.querySelectorAll('.asset-filter')];
const pageSize=48;
let assets=[];
let visibleLimit=pageSize;
let activeFilter='all';
let filtered=[];

const safePath=value=>/^assets\/creative-library\/(?:icons|graphics|illustrations|textures)\/[\w-]+\.svg$/i.test(value||'');
const searchableText=asset=>[
  asset.id,asset.concept,asset.theme,asset.description,asset.category
].join(' ').normalize('NFKD').toLocaleLowerCase();
const words=value=>String(value||'').normalize('NFKD').toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);

function makeCard(asset){
  const card=document.createElement('article');
  card.className='asset-gallery-card';
  card.setAttribute('role','listitem');

  const previewLink=document.createElement('a');
  previewLink.className='asset-gallery-preview';
  previewLink.href=asset.path;
  previewLink.target='_blank';
  previewLink.rel='noopener';
  previewLink.setAttribute('aria-label',`Open ${asset.id}, ${asset.concept}, as an SVG in a new tab`);

  const image=document.createElement('img');
  image.src=asset.path;
  image.alt=`Static SVG preview: ${asset.concept}`;
  image.loading='lazy';
  image.decoding='async';
  previewLink.append(image);

  const details=document.createElement('div');
  details.className='asset-gallery-card-details';
  const top=document.createElement('div');
  top.className='asset-gallery-card-topline';
  const category=document.createElement('span');
  category.className='asset-gallery-category';
  category.textContent=asset.category;
  const id=document.createElement('code');
  id.className='asset-gallery-id';
  id.textContent=asset.id;
  top.append(category,id);

  const title=document.createElement('h3');
  title.textContent=asset.concept;
  const meta=document.createElement('p');
  meta.className='asset-gallery-meta-line';
  const theme=String(asset.theme||'').replace(/[-_]+/g,' ');
  meta.textContent=[theme,asset.dimensions].filter(Boolean).join(' · ');
  const description=document.createElement('p');
  description.className='asset-gallery-description';
  description.textContent=asset.description;

  const actions=document.createElement('div');
  actions.className='asset-gallery-card-actions';
  const open=document.createElement('a');
  open.href=asset.path;
  open.target='_blank';
  open.rel='noopener';
  open.textContent='Open SVG ↗';
  open.setAttribute('aria-label',`Open ${asset.id} ${asset.concept} SVG in a new tab`);
  const download=document.createElement('a');
  download.href=asset.path;
  download.download='';
  download.textContent='Download ↓';
  download.setAttribute('aria-label',`Download ${asset.id} ${asset.concept} SVG`);
  actions.append(open,download);
  details.append(top,title,meta,description,actions);
  card.append(previewLink,details);
  return card;
}

function updateVisible(){
  const queryWords=words(searchInput.value);
  filtered=assets.filter(asset=>{
    if(activeFilter!=='all'&&asset.category!==activeFilter)return false;
    if(!queryWords.length)return true;
    const haystack=searchableText(asset);
    return queryWords.every(word=>haystack.includes(word));
  });
  visibleLimit=pageSize;
  render();
}

function render(){
  const batch=filtered.slice(0,visibleLimit);
  const fragment=document.createDocumentFragment();
  for(const asset of batch)fragment.append(makeCard(asset));
  grid.replaceChildren(fragment);
  grid.setAttribute('aria-busy','false');
  emptyState.hidden=filtered.length!==0;
  moreButton.hidden=filtered.length<=batch.length;
  const total=filtered.length;
  const visible=batch.length;
  results.textContent=total===0
    ?'No matching SVG assets.'
    :`Showing ${visible.toLocaleString()} of ${total.toLocaleString()} ${total===1?'SVG asset':'SVG assets'}.`;
  if(!moreButton.hidden){
    const remaining=total-visible;
    moreButton.textContent=`Show next ${Math.min(pageSize,remaining).toLocaleString()} assets`;
  }
}

filterButtons.forEach(button=>button.addEventListener('click',()=>{
  activeFilter=button.dataset.filter||'all';
  for(const item of filterButtons){
    const active=item===button;
    item.classList.toggle('is-active',active);
    item.setAttribute('aria-pressed',String(active));
  }
  updateVisible();
}));
searchInput.addEventListener('input',updateVisible);
moreButton.addEventListener('click',()=>{
  visibleLimit+=pageSize;
  render();
});

async function loadAssets(){
  try{
    const response=await fetch('assets/creative-library/manifest.json',{cache:'force-cache'});
    if(!response.ok)throw new Error(`manifest status ${response.status}`);
    const manifest=await response.json();
    if(!Array.isArray(manifest))throw new Error('manifest was not an array');
    assets=manifest.filter(asset=>asset&&safePath(asset.path)&&['Icon','Graphic composition','Illustration','Texture'].includes(asset.category));
    if(assets.length!==900)throw new Error(`expected 900 static SVGs, found ${assets.length}`);
    for(const button of filterButtons){
      const category=button.dataset.filter;
      const count=category==='all'?assets.length:assets.filter(asset=>asset.category===category).length;
      const countNode=button.querySelector('[data-filter-count]');
      if(countNode)countNode.textContent=count.toLocaleString();
    }
    updateVisible();
  }catch(error){
    console.error('Could not load the MODULOS static SVG index.',error);
    grid.setAttribute('aria-busy','false');
    results.textContent='The SVG gallery index did not load.';
    errorState.hidden=false;
  }
}

const initialQuery=new URLSearchParams(window.location.search).get('q');
if(initialQuery)searchInput.value=initialQuery;
loadAssets();
