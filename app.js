const branches = [
  { code: 'EE', name: 'Electrical' },
  { code: 'ME', name: 'Mechanical' },
  { code: 'CE', name: 'Civil' },
  { code: 'IT', name: 'Information Technology' },
  { code: 'AIML', name: 'AIML' },
  { code: 'DS', name: 'Data Science' },
  { code: 'CSE', name: 'Computer Science' },
  { code: 'AI', name: 'Artificial Intelligence' }
];
const semesters = [1, 2, 3, 4, 5, 6];
const STORAGE_KEY = 'raisoni-hub-uploads-v1';
let selectedBranch = branches[0];
let selectedSemester = 1;
let activeFilter = 'All';
const branchGrid = document.querySelector('#branchGrid');
const resourceSection = document.querySelector('#resourceSection');
const uploadModal = document.querySelector('#uploadModal');
const resourceList = document.querySelector('#resourceList');

function getUploads() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch { return []; }
}
function saveUploads(uploads) { localStorage.setItem(STORAGE_KEY, JSON.stringify(uploads)); }
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
function renderBranches(query = '') {
  const filtered = branches.filter(branch => branch.name.toLowerCase().includes(query.trim().toLowerCase()));
  branchGrid.innerHTML = filtered.length ? filtered.map(branch => `
    <button class="branch-card" data-code="${branch.code}">
      <span class="branch-code">${branch.code}</span><h3>${branch.name}</h3>
      <p>Semesters 1–6 · Browse uploads</p><span class="branch-arrow" aria-hidden="true">↗</span>
    </button>`).join('') : '<div class="empty-branches">No branch found. Try a different search.</div>';
  branchGrid.querySelectorAll('.branch-card').forEach(card => card.addEventListener('click', () => {
    selectedBranch = branches.find(branch => branch.code === card.dataset.code);
    selectedSemester = 1;
    document.querySelector('#selectedBranchName').textContent = selectedBranch.name;
    resourceSection.hidden = false;
    renderSemesters();
    renderResources();
    resourceSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
}
function renderSemesters() {
  document.querySelector('#semesterTabs').innerHTML = semesters.map(semester => `
    <button class="semester-tab ${semester === selectedSemester ? 'active' : ''}" data-semester="${semester}" aria-pressed="${semester === selectedSemester}">Semester ${semester}</button>`).join('');
  document.querySelectorAll('.semester-tab').forEach(tab => tab.addEventListener('click', () => {
    selectedSemester = Number(tab.dataset.semester);
    renderSemesters(); renderResources();
  }));
}
function renderResources() {
  document.querySelector('#semesterTitle').textContent = `Semester ${selectedSemester}`;
  const matching = getUploads().filter(upload => upload.branchCode === selectedBranch.code && Number(upload.semester) === selectedSemester && (activeFilter === 'All' || upload.type === activeFilter)).sort((a,b) => b.createdAt - a.createdAt);
  document.querySelector('#resourceCount').textContent = `${matching.length} ${matching.length === 1 ? 'upload' : 'uploads'} on this device`;
  if (!matching.length) {
    resourceList.innerHTML = `<div class="empty-resources"><strong>No uploads here yet ♡</strong>Be the first to share a question file for ${escapeHTML(selectedBranch.name)}, semester ${selectedSemester}.<br><button data-empty-upload>Contribute a file →</button></div>`;
    resourceList.querySelector('[data-empty-upload]').addEventListener('click', openUpload);
    return;
  }
  resourceList.innerHTML = matching.map(upload => `<article class="resource-card">
    <div class="resource-meta"><h4><span class="resource-badge">${escapeHTML(upload.type)}</span>${escapeHTML(upload.subject)}</h4><p>${escapeHTML(upload.branchName)} · Semester ${escapeHTML(upload.semester)} · ${escapeHTML(upload.year)} · ${escapeHTML(upload.fileName)}</p></div>
    <div class="resource-actions"><button class="small-action" data-open="${escapeHTML(upload.id)}">Open file</button><button class="small-action" data-remove="${escapeHTML(upload.id)}">Remove</button></div>
  </article>`).join('');
  resourceList.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => {
    const upload = getUploads().find(item => item.id === button.dataset.open);
    if (!upload?.dataUrl) return showToast('This demo does not store file contents.');
    const win = window.open();
    if (win) { win.document.write(`<title>${escapeHTML(upload.fileName)}</title><iframe title="${escapeHTML(upload.fileName)}" src="${upload.dataUrl}" style="border:0;width:100%;height:100vh"></iframe>`); }
    else showToast('Please allow pop-ups to open the file.');
  }));
  resourceList.querySelectorAll('[data-remove]').forEach(button => button.addEventListener('click', () => {
    saveUploads(getUploads().filter(item => item.id !== button.dataset.remove));
    renderResources(); showToast('Upload removed from this browser.');
  }));
}

document.querySelector('#branchSearch').addEventListener('input', event => renderBranches(event.target.value));
document.querySelector('#backButton').addEventListener('click', () => {
  resourceSection.hidden = true;
  document.querySelector('#branches').scrollIntoView({ behavior: 'smooth' });
});
document.querySelectorAll('.filter-chip').forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter;
  document.querySelectorAll('.filter-chip').forEach(chip => chip.classList.toggle('active', chip === button));
  renderResources();
}));

const uploadBranch = document.querySelector('#uploadBranch');
branches.forEach((branch, index) => uploadBranch.add(new Option(branch.name, index)));
semesters.forEach(semester => document.querySelector('#uploadSemester').add(new Option(`Semester ${semester}`, semester)));
function openUpload() {
  if (selectedBranch) {
    uploadBranch.value = String(branches.indexOf(selectedBranch));
    document.querySelector('#uploadSemester').value = String(selectedSemester);
  }
  uploadModal.showModal();
}
document.querySelector('#openUpload').addEventListener('click', openUpload);
document.querySelector('#uploadSectionButton').addEventListener('click', openUpload);
document.querySelector('#closeModal').addEventListener('click', () => uploadModal.close());
uploadModal.addEventListener('click', event => { if (event.target === uploadModal) uploadModal.close(); });
const fileInput = document.querySelector('#fileInput');
fileInput.addEventListener('change', () => { if (fileInput.files[0]) document.querySelector('#fileLabel').textContent = fileInput.files[0].name; });
const dropzone = document.querySelector('#dropzone');
['dragenter','dragover'].forEach(type => dropzone.addEventListener(type, event => { event.preventDefault(); dropzone.style.borderColor = 'var(--pink)'; }));
['dragleave','drop'].forEach(type => dropzone.addEventListener(type, event => { event.preventDefault(); dropzone.style.borderColor = ''; }));
dropzone.addEventListener('drop', event => {
  const file = event.dataTransfer.files[0];
  if (!file) return;
  const transfer = new DataTransfer(); transfer.items.add(file); fileInput.files = transfer.files;
  document.querySelector('#fileLabel').textContent = file.name;
});
document.querySelector('#uploadForm').addEventListener('submit', event => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;
  const file = fileInput.files[0];
  if (file.size > 10 * 1024 * 1024) return showToast('Please choose a file smaller than 10 MB.');
  const reader = new FileReader();
  reader.onload = () => {
    const branch = branches[Number(uploadBranch.value)];
    const uploads = getUploads();
    uploads.push({ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), branchCode: branch.code, branchName: branch.name, semester: Number(document.querySelector('#uploadSemester').value), subject: document.querySelector('#subjectName').value.trim(), type: document.querySelector('#questionType').value, year: document.querySelector('#questionYear').value, fileName: file.name, dataUrl: reader.result, createdAt: Date.now() });
    try { saveUploads(uploads); }
    catch { return showToast('Browser storage is full. Try a smaller file.'); }
    uploadModal.close(); event.currentTarget.reset(); document.querySelector('#fileLabel').textContent = 'Choose or drop a PDF/image';
    if (selectedBranch.code === branch.code && selectedSemester === Number(uploads.at(-1).semester)) renderResources();
    showToast('Saved in this browser. It is not public yet.');
  };
  reader.readAsDataURL(file);
});

async function shareWebsite() {
  const shareData = { title: 'Raisoni College Hub', text: 'Find and share PYQs and important questions on Raisoni College Hub.', url: 'https://simran640.github.io/raisoni-college-hub/' };
  try {
    if (navigator.share) await navigator.share(shareData);
    else { await navigator.clipboard.writeText(shareData.url); showToast('Website link copied! Paste it in your college group.'); }
  } catch (error) {
    if (error.name !== 'AbortError') showToast('Copy this link: ' + shareData.url);
  }
}
['shareButton','heroShare','footerShare'].forEach(id => document.querySelector(`#${id}`).addEventListener('click', shareWebsite));
function showToast(message) {
  const toast = document.querySelector('#toast'); toast.textContent = message; toast.classList.add('show');
  clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove('show'), 3500);
}
renderBranches();
