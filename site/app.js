const container = document.querySelector('#projects');
const featured = document.querySelector('#featured');
const filters = document.querySelector('#filters');
const search = document.querySelector('#filter');
const counter = document.querySelector('#count');
const notice = document.querySelector('#loading');
let projects = [];
let selected = 'All projects';

function createCard(project) {
  const link = document.createElement('a');
  link.href = project.url;
  link.className = 'card';
  link.dataset.category = project.category;
  const symbol = document.createElement('span');
  symbol.className = 'symbol';
  symbol.setAttribute('aria-hidden', 'true');
  symbol.textContent = project.icon;
  const title = document.createElement('h3');
  title.textContent = project.title;
  const description = document.createElement('p');
  description.textContent = project.description;
  const action = document.createElement('span');
  action.className = 'card-action';
  action.textContent = 'Open site';
  link.append(symbol, title, description, action);
  return link;
}

function render() {
  const query = search.value.trim().toLowerCase();
  const visible = projects.filter(project => (selected === 'All projects' || project.category === selected) &&
    [project.title, project.name, project.description].some(value => value.toLowerCase().includes(query)));
  counter.textContent = visible.length === projects.length ? String(projects.length) + ' live sites'
    : visible.length + ' of ' + projects.length + ' live sites';
  for (const filter of filters.children) filter.setAttribute('aria-pressed', String(filter.textContent === selected));
  notice.hidden = visible.length > 0;
  notice.textContent = 'No projects match your search.';
  notice.className = 'notice';
  container.replaceChildren(...visible.map(createCard));
}

const manifestUrl = new URL('./projects.json', document.baseURI);
const revision = new URL(document.currentScript.src).searchParams.get('rev');
if (revision) manifestUrl.searchParams.set('rev', revision);
fetch(manifestUrl).then(response => {
  if (!response.ok) throw new Error('Project directory unavailable');
  return response.json();
}).then(data => {
  projects = data.filter(project => project.group === (container.dataset.group || 'project'));
  if (featured) featured.replaceChildren(...data.filter(project => project.group === 'featured').map(createCard));
  for (const label of ['All projects', ...new Set(projects.map(project => project.category))]) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = label;
    control.addEventListener('click', () => { selected = label; render(); });
    filters.append(control);
  }
  search.addEventListener('input', render);
  render();
}).catch(() => {
  notice.textContent = 'The project directory could not load. Refresh this page to try again.';
  notice.className = 'notice';
});
