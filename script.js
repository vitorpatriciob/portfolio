'use strict';

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('is-open');
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.header')) closeMenu();
});
window.matchMedia('(min-width: 761px)').addEventListener('change', closeMenu);

const sample = [
  { id: '001', categoria: ' Tecnologia ', valor: '120.50' },
  { id: '002', categoria: 'LIVROS', valor: '45.00' },
  { id: '003', categoria: 'Tecnologia', valor: '89.90' },
  { id: '003', categoria: 'Tecnologia', valor: '89.90' },
  { id: '004', categoria: 'livros', valor: '32.00' }
];

function cleanRecords(records) {
  const unique = new Map();
  records.forEach(record => {
    unique.set(record.id, {
      id: record.id,
      categoria: record.categoria.trim().toLocaleLowerCase('pt-BR'),
      valor: Number(record.valor)
    });
  });
  return [...unique.values()];
}

function renderRows(records, formatted = false) {
  const body = document.querySelector('#data-rows');
  body.replaceChildren();
  records.forEach(record => {
    const row = document.createElement('tr');
    const values = [record.id, record.categoria, formatted
      ? record.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
      : record.valor];
    values.forEach(value => {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.appendChild(cell);
    });
    body.appendChild(row);
  });
  document.querySelector('#row-count').textContent = `${records.length} registros`;
}

const runButton = document.querySelector('#run-pipeline');
const steps = [...document.querySelectorAll('.pipeline-step')];
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
runButton.addEventListener('click', async () => {
  if (runButton.disabled) return;
  runButton.disabled = true;
  runButton.querySelector('span').textContent = 'Executando…';
  const status = document.querySelector('#pipeline-status');
  const message = document.querySelector('#pipeline-message');
  const title = document.querySelector('#table-title');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const delay = reducedMotion ? 100 : 750;
  steps.forEach(step => step.classList.remove('active', 'done'));
  status.textContent = 'EM EXECUÇÃO';
  title.textContent = 'origem.csv';
  renderRows(sample);
  message.textContent = '$ extraindo registros de origem…';
  steps[0].classList.add('active');
  await wait(delay);
  steps[0].classList.replace('active', 'done');
  steps[1].classList.add('active');
  const cleaned = cleanRecords(sample);
  renderRows(cleaned, true);
  title.textContent = 'registros_transformados';
  message.textContent = '$ removendo duplicatas e padronizando categorias…';
  await wait(delay);
  steps[1].classList.replace('active', 'done');
  steps[2].classList.add('active');
  title.textContent = 'dados_organizados';
  await wait(delay);
  steps[2].classList.replace('active', 'done');
  status.textContent = 'CONCLUÍDO';
  message.textContent = '✓ 4 registros organizados · 1 duplicata removida · categorias padronizadas.';
  runButton.querySelector('span').textContent = 'Executar novamente';
  runButton.disabled = false;
});

// Preferências de aparência ficam somente neste navegador.
const themeButton = document.querySelector('.theme-toggle');
let currentTheme = 'dark';
try { currentTheme = localStorage.getItem('vitor-portfolio-theme') || 'dark'; } catch {}
function applyTheme(theme) {
  currentTheme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = currentTheme;
  themeButton.setAttribute('aria-label', `Ativar tema ${currentTheme === 'dark' ? 'claro' : 'escuro'}`);
  themeButton.title = currentTheme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro';
}
applyTheme(currentTheme);
themeButton.addEventListener('click', () => {
  applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
  try { localStorage.setItem('vitor-portfolio-theme', currentTheme); } catch {}
});

const codeExamples = {
  python: '# cada dado tem uma possibilidade\ndados = ["python", "sql", "curiosidade"]\nfor ideia in dados:\n    print(ideia.upper())',
  sql: '-- perguntas que viram descobertas\nSELECT categoria, SUM(valor) AS total\nFROM dados_organizados\nGROUP BY categoria;',
  data: '{\n  "nome": "Vitor Patricio",\n  "foco": ["Python", "SQL", "Dados"]\n}'
};
const codeTabs = [...document.querySelectorAll('[data-language]')];
function selectCodeTab(selected) {
  codeTabs.forEach(button => {
    const active = button === selected;
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
  });
  const panel = document.querySelector('#code-preview');
  panel.setAttribute('aria-labelledby', selected.id);
  panel.querySelector('code').textContent = codeExamples[selected.dataset.language];
}
codeTabs.forEach((button, index) => {
  button.addEventListener('click', () => selectCodeTab(button));
  button.addEventListener('keydown', event => {
    let target;
    if (event.key === 'ArrowRight') target = (index + 1) % codeTabs.length;
    if (event.key === 'ArrowLeft') target = (index + codeTabs.length - 1) % codeTabs.length;
    if (event.key === 'Home') target = 0;
    if (event.key === 'End') target = codeTabs.length - 1;
    if (target !== undefined) {
      event.preventDefault();
      selectCodeTab(codeTabs[target]);
      codeTabs[target].focus();
    }
  });
});

const certifications = {
  cisco: { title: 'Introdução à Ciência de Dados', issuer: 'Cisco Networking Academy', date: 'Abril de 2026', description: 'Certificado de conclusão do curso Introdução à Ciência de Dados, oferecido pela Cisco Networking Academy.' },
  'data-science': { title: 'Data Science and Machine Learning with Statistics and Python', issuer: 'Udemy', date: 'Janeiro de 2026', description: 'Certificado do curso de ciência de dados e aprendizado de máquina com estatística e Python. Competências registradas no LinkedIn: Big Data e análise de dados.' },
  frontend: { title: 'Curso Web Frontend Fundamentos HTML CSS JS', issuer: 'Udemy', date: 'Janeiro de 2025', description: 'Certificado do curso de fundamentos de desenvolvimento Web Frontend com HTML, CSS e JavaScript.' },
  inclusao: { title: 'Inclusão Digital', issuer: 'UniCEUB — Centro Universitário de Brasília', date: 'Julho de 2023', description: 'Participação no projeto de extensão Inclusão Digital, realizado pelo CEUB, com carga horária de 60 horas.' }
};
const certificateDialog = document.querySelector('.certificate-dialog');
let dialogTrigger;
document.querySelectorAll('.cert-details').forEach(button => {
  button.addEventListener('click', () => {
    const cert = certifications[button.dataset.cert];
    document.querySelector('#certificate-dialog-title').textContent = cert.title;
    document.querySelector('#certificate-issuer').textContent = cert.issuer;
    document.querySelector('#certificate-date').textContent = cert.date;
    document.querySelector('#certificate-description').textContent = cert.description;
    dialogTrigger = button;
    certificateDialog.showModal();
    document.body.classList.add('dialog-is-open');
  });
});
document.querySelector('.dialog-close').addEventListener('click', () => certificateDialog.close());
certificateDialog.addEventListener('click', event => {
  if (event.target !== certificateDialog) return;
  const box = certificateDialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) certificateDialog.close();
});
certificateDialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-is-open');
  if (dialogTrigger) dialogTrigger.focus();
});

const filters = [...document.querySelectorAll('[data-filter]')];
const certCards = [...document.querySelectorAll('.cert-card')];
filters.forEach(button => button.addEventListener('click', () => {
  const filter = button.dataset.filter;
  filters.forEach(item => {
    item.classList.toggle('active', item === button);
    item.setAttribute('aria-pressed', String(item === button));
  });
  let count = 0;
  certCards.forEach(card => {
    const visible = filter === 'all' || card.dataset.category === filter;
    card.hidden = !visible;
    if (visible) count++;
  });
  document.querySelector('.certificate-count').textContent = `${count} ${count === 1 ? 'certificado' : 'certificados'}`;
}));

const copyButton = document.querySelector('.copy-email');
let copyReset;
copyButton.addEventListener('click', async () => {
  const feedback = document.querySelector('#copy-feedback');
  try {
    await navigator.clipboard.writeText('vitor.apborges@gmail.com');
    copyButton.querySelector('span').textContent = 'Copiado!';
    feedback.textContent = 'E-mail copiado. Vamos conversar!';
  } catch {
    feedback.textContent = 'Copie o e-mail: vitor.apborges@gmail.com';
  }
  clearTimeout(copyReset);
  copyReset = setTimeout(() => {
    copyButton.querySelector('span').textContent = 'Copiar';
    feedback.textContent = '';
  }, 4000);
});

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !motionPreference.matches) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.about-section, .knowledge-card, .education-card, .certificate-toolbar, .cert-card, .lab-inner, .repository-card, .gallery-tile, .contact-top').forEach((item, index) => {
    item.classList.add('reveal');
    item.style.setProperty('--reveal-delay', `${index % 3 * 65}ms`);
    revealObserver.observe(item);
  });
  motionPreference.addEventListener('change', event => {
    if (event.matches) {
      revealObserver.disconnect();
      document.querySelectorAll('.reveal').forEach(item => item.classList.add('is-visible'));
    }
  });
}

const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
document.querySelectorAll('.cert-card, .knowledge-card, .repository-card').forEach(card => {
  card.addEventListener('pointermove', event => {
    if (!finePointer.matches || motionPreference.matches) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`);
    card.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`);
  });
});
let scrollQueued = false;
const progressBar = document.querySelector('.reading-progress');
const floatingTop = document.querySelector('.floating-top');
const navLinks = [...navigation.querySelectorAll('a[href^="#"]')];
const navSections = navLinks.map(link => document.querySelector(link.getAttribute('href')));
function updateScroll() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.transform = `scaleX(${scrollable > 0 ? window.scrollY / scrollable : 0})`;
  floatingTop.classList.toggle('is-visible', window.scrollY > 600);
  let selected = -1;
  navSections.forEach((section, index) => {
    if (section && section.getBoundingClientRect().top <= 170) selected = index;
  });
  navLinks.forEach((link, index) => {
    if (index === selected) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  scrollQueued = false;
}
window.addEventListener('scroll', () => {
  if (!scrollQueued) {
    scrollQueued = true;
    requestAnimationFrame(updateScroll);
  }
}, { passive: true });
window.addEventListener('resize', updateScroll);
updateScroll();

const galleryPhotos = [
  {src:'images/vitor-ceub.jpg', alt:'Vitor no CEUB com o troféu do Prêmio Projeto Destaque', caption:'Registro no CEUB · Projeto Destaque, categoria Inovação · 2026/2'},
  {src:'images/registro-ceub.jpg', alt:'Registro de Vitor acompanhado no CEUB com o troféu', caption:'Registro da trajetória acadêmica no CEUB'},
  {src:'images/premio-inovacao.jpeg', alt:'Troféu do CEUB com a inscrição Prêmio Projeto Destaque, 2 de 2026, categoria Inovação', caption:'Prêmio Projeto Destaque · CEUB · Categoria Inovação · 2026/2'},
  {src:'images/equipe-gmc.jpg', alt:'Equipe do GMC reunida com o troféu no CEUB', caption:'Equipe do GMC · Registro com o prêmio no CEUB'},
  {src:'images/apresentacao-gmc.jpg', alt:'Equipe do GMC ao lado do pôster de apresentação do projeto Granja Mult Core', caption:'GMC — Granja Mult Core · Apresentação do projeto em equipe'}
];
const photoDialog = document.querySelector('.photo-dialog');
let activePhoto = 0;
let photoTrigger;
function showPhoto(index) {
  activePhoto = (index + galleryPhotos.length) % galleryPhotos.length;
  const photo = galleryPhotos[activePhoto];
  const img = document.querySelector('#photo-dialog-image');
  img.src = photo.src;
  img.alt = photo.alt;
  document.querySelector('#photo-dialog-caption').textContent = photo.caption;
  document.querySelector('#photo-dialog-count').textContent = `${activePhoto + 1} de ${galleryPhotos.length}`;
}
document.querySelectorAll('.photo-open').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  photoTrigger = link;
  showPhoto(Number(link.dataset.photo));
  photoDialog.showModal();
  document.body.classList.add('dialog-is-open');
}));
document.querySelector('.photo-close').addEventListener('click', () => photoDialog.close());
document.querySelector('.photo-previous').addEventListener('click', () => showPhoto(activePhoto - 1));
document.querySelector('.photo-next').addEventListener('click', () => showPhoto(activePhoto + 1));
photoDialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    showPhoto(activePhoto + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
photoDialog.addEventListener('click', event => {
  if (event.target !== photoDialog) return;
  const box = photoDialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) photoDialog.close();
});
photoDialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-is-open');
  if (photoTrigger) photoTrigger.focus();
});

// A ação também responde ao título, à descrição e aos espaços vazios do cartão.
// Os links e botões internos continuam tendo sua própria ação e foco por teclado.
function enableWholeCardClick(card, control) {
  if (!card || !control) return;
  card.classList.add('interactive-card');
  card.addEventListener('click', event => {
    if (event.defaultPrevented) return;
    if (event.target.closest('a, button, input, select, textarea, label, summary, [contenteditable]')) return;
    if (window.getSelection()?.toString()) return;
    control.click();
  });
}

document.querySelectorAll('.cert-card').forEach(card => {
  enableWholeCardClick(card, card.querySelector('.cert-details'));
});
document.querySelectorAll('.gallery-tile, .hero-portrait').forEach(card => {
  enableWholeCardClick(card, card.querySelector('.photo-open'));
});

const projectDetails = {
  gmc: {
    title: 'GMC — Granja Mult Core',
    description: 'Sistema web de gestão de granjas que reúne informações de produção, estoque e finanças em uma única aplicação.',
    features: ['Acompanhamento de lotes de ovos, incubação, aves e vacinação.', 'Registro de vendas e despesas, com painel de receita, despesa e lucro.', 'Gestão de usuários e permissões com dados separados por granja.'],
    stack: ['React', 'TypeScript', 'Node.js', 'Express', 'PostgreSQL', 'Supabase'],
    role: 'Minha participação: desenvolvimento com minha equipe.',
    award: 'Prêmio Projeto Destaque · Categoria Inovação · CEUB · 2026/2',
    repository: 'https://github.com/RDEsley/GMC-Granja-Mult-Core', restricted: true
  },
  spotify: {
    title: 'Spotify Wrapped',
    description: 'Aplicação web que integra a Spotify Web API para apresentar preferências musicais e hábitos de escuta em uma experiência visual e interativa.',
    features: ['Conexão e autenticação com o Spotify.', 'Visualização de playlists e músicas mais ouvidas.', 'Colagem visual de capas de álbuns.'],
    stack: ['React', 'JavaScript', 'Spotify Web API'],
    role: 'Projeto integrador desenvolvido em equipe.',
    repository: 'https://github.com/vitorpatriciob/spotify-wrapped', restricted: false
  },
  biblioteca: {
    title: 'SisBiblio — Sistema de Biblioteca',
    description: 'Projeto acadêmico da disciplina de Teste e Qualidade de Software do CEUB para organizar o acervo e a rotina de uma biblioteca.',
    features: ['Gestão do acervo e cadastro de clientes.', 'Controle de empréstimos e devoluções.', 'Gestão de reservas de livros.'],
    stack: ['React', 'TypeScript', 'SQLite / D1', 'Drizzle'],
    role: 'Projeto acadêmico desenvolvido em equipe.',
    repository: 'https://github.com/vitorpatriciob/sisbiblio-g09', restricted: false
  }
};
const projectDialog = document.querySelector('#project-dialog');
let projectTrigger;
document.querySelectorAll('[data-project-details]').forEach(button => {
  button.addEventListener('click', () => {
    if (projectDialog.open) return;
    const project = projectDetails[button.dataset.projectDetails];
    document.querySelector('#project-dialog-title').textContent = project.title;
    document.querySelector('#project-dialog-description').textContent = project.description;
    const features = document.querySelector('#project-dialog-features');
    features.replaceChildren(...project.features.map(text => {
      const item = document.createElement('li');
      item.textContent = text;
      return item;
    }));
    document.querySelector('#project-dialog-stack').replaceChildren(...project.stack.map(text => {
      const item = document.createElement('span');
      item.textContent = text;
      return item;
    }));
    document.querySelector('#project-dialog-role').textContent = project.role;
    const award = document.querySelector('#project-dialog-award');
    award.textContent = project.award || '';
    award.hidden = !project.award;
    document.querySelector('#project-dialog-repository').href = project.repository;
    document.querySelector('#project-dialog-access').hidden = !project.restricted;
    projectTrigger = button;
    projectDialog.showModal();
    document.body.classList.add('dialog-is-open');
  });
});
document.querySelectorAll('[data-project-card]').forEach(card => {
  enableWholeCardClick(card, card.querySelector('[data-project-details]'));
});
document.querySelector('.project-dialog-close').addEventListener('click', () => projectDialog.close());
projectDialog.addEventListener('click', event => {
  if (event.target !== projectDialog) return;
  const box = projectDialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) projectDialog.close();
});
projectDialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-is-open');
  if (projectTrigger) projectTrigger.focus();
});
