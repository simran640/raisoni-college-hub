const branches = [
  { code: 'EE', name: 'Electrical' }, { code: 'ME', name: 'Mechanical' },
  { code: 'CE', name: 'Civil' }, { code: 'IT', name: 'Information Technology' },
  { code: 'AIML', name: 'AIML' }, { code: 'DS', name: 'Data Science' },
  { code: 'CSE', name: 'Computer Science' }, { code: 'AI', name: 'Artificial Intelligence' }
];
const semesters = [1, 2, 3, 4, 5, 6];
const config = window.RAISONI_CONFIG || {};
const backendReady = Boolean(config.supabaseUrl && config.supabaseAnonKey && window.supabase);
const db = backendReady ? window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey) : null;
let selectedBranch = branches[0];
let selectedSemester = 1;
let activeFilter = 'All';
let uploadMode = 'pdf';
let uploadsCache = [];
const branchGrid = document.querySelector('#branchGrid');
const resourceSection = document.querySelector('#resourceSection');
const resourceList = document.querySelector('#resourceList');
const uploadModal = document.querySelector('#uploadModal');
const fileInput = document.querySelector('#fileInput');

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
function showToast(message) {
  const toast = document.querySelector('#toast'); toast.textContent = message; toast.classList.add('show');
  clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove('show'), 4200);
}
function renderBranches(query = '') {
  const filtered = branches.filter(branch => branch.name.toLowerCase().includes(query.trim().toLowerCase()));
  branchGrid.innerHTML = filtered.length ? filtered.map(branch => `<button class="branch-card" data-code="${branch.code}"><span class="branch-code">${branch.code}</span><h3>${branch.name}</h3><p>Semesters 1–6 · Browse uploads</p><span class="branch-arrow" aria-hidden="true">↗</span></button>`).join('') : '<div class="empty-branches">No branch found. Try a different search.</div>';
  branchGrid.querySelectorAll('.branch-card').forEach(card => card.addEventListener('click', () => {
    selectedBranch = branches.find(branch => branch.code === card.dataset.code); selectedSemester = 1;
    document.querySelector('#selectedBranchName').textContent = selectedBranch.name;
    resourceSection.hidden = false; renderSemesters(); loadResources();
    resourceSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
}
function renderSemesters() {
  document.querySelector('#semesterTabs').innerHTML = semesters.map(semester => `<button class="semester-tab ${semester === selectedSemester ? 'active' : ''}" data-semester="${semester}" aria-pressed="${semester === selectedSemester}">Semester ${semester}</button>`).join('');
  document.querySelectorAll('.semester-tab').forEach(tab => tab.addEventListener('click', () => { selectedSemester = Number(tab.dataset.semester); renderSemesters(); loadResources(); }));
}
async function loadResources() {
  document.querySelector('#semesterTitle').textContent = `Semester ${selectedSemester}`;
  if (!backendReady) {
    uploadsCache = [];
    document.querySelector('#resourceCount').textContent = 'Shared uploads unavailable';
    resourceList.innerHTML = '<div class="empty-resources"><strong>Shared uploads are not connected yet ♡</strong>The site owner needs to finish the one-time setup. Once connected, approved class uploads will appear here.</div>';
    return;
  }
  resourceList.innerHTML = '<div class="empty-resources">Loading shared uploads…</div>';
  let request = db.from('resources').select('id,branch_code,branch_name,semester,subject,resource_type,year,file_path,file_name,question_text,created_at').eq('status', 'approved').eq('branch_code', selectedBranch.code).eq('semester', selectedSemester).order('created_at', { ascending: false });
  if (activeFilter !== 'All') request = request.eq('resource_type', activeFilter);
  const { data, error } = await request;
  if (error) {
    document.querySelector('#resourceCount').textContent = 'Could not load uploads';
    resourceList.innerHTML = '<div class="empty-resources"><strong>Could not load the question bank.</strong>Check the Supabase setup and try again.</div>';
    return;
  }
  uploadsCache = data || [];
  document.querySelector('#resourceCount').textContent = `${uploadsCache.length} approved ${uploadsCache.length === 1 ? 'upload' : 'uploads'}`;
  if (!uploadsCache.length) {
    resourceList.innerHTML = '<div class="empty-resources"><strong>No approved uploads here yet ♡</strong>Be the first to contribute a question paper or important questions.</div>';
    return;
  }
  resourceList.innerHTML = uploadsCache.map(item => `<article class="resource-card"><div class="resource-meta"><h4><span class="resource-badge">${escapeHTML(item.resource_type)}</span>${escapeHTML(item.subject)}</h4><p>${escapeHTML(item.branch_name)} · Semester ${escapeHTML(item.semester)} · ${escapeHTML(item.year)}${item.file_name ? ` · ${escapeHTML(item.file_name)}` : ''}</p>${item.question_text ? `<details class="question-details"><summary>Read questions</summary><p>${escapeHTML(item.question_text).replace(/\n/g, '<br>')}</p></details>` : ''}</div>${item.file_path ? `<button class="small-action" data-file="${escapeHTML(item.file_path)}">Open file ↗</button>` : ''}</article>`).join('');
  resourceList.querySelectorAll('[data-file]').forEach(button => button.addEventListener('click', () => {
    const { data: urlData } = db.storage.from('question-files').getPublicUrl(button.dataset.file);
    window.open(urlData.publicUrl, '_blank', 'noopener,noreferrer');
  }));
}

document.querySelector('#branchSearch').addEventListener('input', event => renderBranches(event.target.value));
document.querySelector('#backButton').addEventListener('click', () => { resourceSection.hidden = true; document.querySelector('#branches').scrollIntoView({ behavior: 'smooth' }); });
document.querySelectorAll('.filter-chip').forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter;
  document.querySelectorAll('.filter-chip').forEach(chip => chip.classList.toggle('active', chip === button));
  loadResources();
}));

const uploadBranch = document.querySelector('#uploadBranch');
branches.forEach((branch, index) => uploadBranch.add(new Option(branch.name, index)));
semesters.forEach(semester => document.querySelector('#uploadSemester').add(new Option(`Semester ${semester}`, semester)));
function openUpload() {
  if (selectedBranch) { uploadBranch.value = String(branches.indexOf(selectedBranch)); document.querySelector('#uploadSemester').value = String(selectedSemester); }
  document.querySelector('#backendNotice').hidden = backendReady;
  uploadModal.showModal();
}
document.querySelector('#openUpload').addEventListener('click', openUpload);
document.querySelector('#uploadSectionButton').addEventListener('click', openUpload);
document.querySelector('#closeModal').addEventListener('click', () => uploadModal.close());
uploadModal.addEventListener('click', event => { if (event.target === uploadModal) uploadModal.close(); });
function setUploadMode(mode) {
  uploadMode = mode;
  document.querySelectorAll('.mode-button').forEach(button => button.classList.toggle('active', button.dataset.mode === mode));
  const isPdf = mode === 'pdf';
  document.querySelector('#dropzone').hidden = !isPdf;
  document.querySelector('#questionEntry').hidden = isPdf;
  fileInput.required = isPdf;
  document.querySelector('#questionText').required = !isPdf;
}
document.querySelectorAll('.mode-button').forEach(button => button.addEventListener('click', () => setUploadMode(button.dataset.mode)));
fileInput.addEventListener('change', () => { if (fileInput.files[0]) document.querySelector('#fileLabel').textContent = fileInput.files[0].name; });
const dropzone = document.querySelector('#dropzone');
['dragenter', 'dragover'].forEach(type => dropzone.addEventListener(type, event => { event.preventDefault(); dropzone.style.borderColor = 'var(--pink)'; }));
['dragleave', 'drop'].forEach(type => dropzone.addEventListener(type, event => { event.preventDefault(); dropzone.style.borderColor = ''; }));
dropzone.addEventListener('drop', event => {
  const file = event.dataTransfer.files[0]; if (!file) return;
  const transfer = new DataTransfer(); transfer.items.add(file); fileInput.files = transfer.files;
  document.querySelector('#fileLabel').textContent = file.name;
});
document.querySelector('#uploadForm').addEventListener('submit', async event => {
  event.preventDefault();
  if (document.querySelector('#websiteField').value) return;
  if (!event.currentTarget.reportValidity()) return;
  if (!backendReady) return showToast('Public upload is not enabled yet. The site owner must complete Supabase setup first.');
  const file = uploadMode === 'pdf' ? fileInput.files[0] : null;
  if (file && (file.size > 10 * 1024 * 1024 || !['application/pdf', 'image/jpeg', 'image/png'].includes(file.type))) return showToast('Choose a PDF, JPG or PNG smaller than 10 MB.');
  const branch = branches[Number(uploadBranch.value)];
  const payload = {
    branch_code: branch.code, branch_name: branch.name,
    semester: Number(document.querySelector('#uploadSemester').value),
    subject: document.querySelector('#subjectName').value.trim(),
    resource_type: document.querySelector('#questionType').value,
    year: Number(document.querySelector('#questionYear').value),
    question_text: uploadMode === 'text' ? document.querySelector('#questionText').value.trim() : null,
    status: 'pending'
  };
  const submitButton = document.querySelector('#submitUpload'); submitButton.disabled = true; submitButton.textContent = 'Submitting…';
  try {
    if (file) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const filePath = `${crypto.randomUUID()}-${safeName}`;
      const { error: fileError } = await db.storage.from('question-files').upload(filePath, file, { upsert: false, contentType: file.type });
      if (fileError) throw fileError;
      payload.file_path = filePath; payload.file_name = file.name;
    }
    const { error } = await db.from('resources').insert(payload);
    if (error) throw error;
    uploadModal.close(); event.currentTarget.reset(); setUploadMode('pdf'); document.querySelector('#fileLabel').textContent = 'Choose or drop a PDF/image';
    showToast('Thanks! Your contribution is submitted for moderator review.');
    if (selectedBranch.code === branch.code && selectedSemester === payload.semester) loadResources();
  } catch (error) {
    console.error('Submission failed:', error);
    showToast('Could not submit. Check the connection and try again.');
  } finally { submitButton.disabled = false; submitButton.innerHTML = 'Submit for review <span>♡</span>'; }
});

async function shareWebsite() {
  const shareData = { title: 'Raisoni College Hub', text: 'Find and share PYQs and important questions on Raisoni College Hub.', url: 'https://simran640.github.io/raisoni-college-hub/' };
  try { if (navigator.share) await navigator.share(shareData); else { await navigator.clipboard.writeText(shareData.url); showToast('Website link copied! Paste it in your college group.'); } }
  catch (error) { if (error.name !== 'AbortError') showToast('Share this link: ' + shareData.url); }
}
['shareButton', 'heroShare', 'footerShare'].forEach(id => document.querySelector(`#${id}`).addEventListener('click', shareWebsite));
renderBranches();
if (!backendReady) document.querySelector('#backendNotice').hidden = false;
