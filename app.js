const branches = [
  { code: 'EE', name: 'Electrical', featured: true },
  { code: 'ME', name: 'Mechanical' },
  { code: 'CE', name: 'Civil' },
  { code: 'IT', name: 'Information Technology' },
  { code: 'AI', name: 'AIML' },
  { code: 'DS', name: 'Data Science' },
  { code: 'CS', name: 'Computer Science' },
  { code: 'AI', name: 'Artificial Intelligence' }
];

const sampleSubjects = {
  1: ['Engineering Mathematics I', 'Engineering Physics', 'Basic Electrical Engineering', 'Programming Fundamentals'],
  2: ['Engineering Mathematics II', 'Engineering Chemistry', 'Engineering Mechanics', 'Basic Civil Engineering'],
  3: ['Applied Mathematics', 'Core Subject I', 'Core Subject II', 'Professional Practice'],
  4: ['Core Subject III', 'Core Subject IV', 'Open Elective', 'Technical Communication'],
  5: ['Core Subject V', 'Core Subject VI', 'Department Elective I', 'Mini Project'],
  6: ['Department Elective II', 'Department Elective III', 'Project Work', 'Industrial Training']
};

const branchGrid = document.querySelector('#branchGrid');
const resourceSection = document.querySelector('#resourceSection');
const semesterTabs = document.querySelector('#semesterTabs');
const subjectList = document.querySelector('#subjectList');
let selectedBranch = branches[0];
let selectedSemester = 1;

function renderBranches(query = '') {
  const filtered = branches.filter(branch => branch.name.toLowerCase().includes(query.toLowerCase()));
  branchGrid.innerHTML = filtered.map((branch, index) => `
    <button class="branch-card ${branch.featured ? 'featured' : ''}" data-index="${branches.indexOf(branch)}">
      <span class="branch-code">${branch.code}</span>
      <h3>${branch.name}</h3>
      <p>Semester 1–6 resources</p>
      <span class="branch-arrow">→</span>
    </button>
  `).join('') || '<p>No branches found.</p>';

  document.querySelectorAll('.branch-card').forEach(card => card.addEventListener('click', () => {
    selectedBranch = branches[Number(card.dataset.index)];
    openBranch();
  }));
}

function openBranch() {
  document.querySelector('#selectedBranchName').textContent = selectedBranch.name;
  resourceSection.hidden = false;
  resourceSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  renderSemesters();
  renderSubjects();
}

function renderSemesters() {
  semesterTabs.innerHTML = [1,2,3,4,5,6].map(semester => `
    <button class="semester-tab ${semester === selectedSemester ? 'active' : ''}" data-semester="${semester}">Semester ${semester}</button>
  `).join('');
  document.querySelectorAll('.semester-tab').forEach(tab => tab.addEventListener('click', () => {
    selectedSemester = Number(tab.dataset.semester);
    renderSemesters();
    renderSubjects();
  }));
}

function renderSubjects() {
  document.querySelector('#semesterTitle').textContent = `Semester ${selectedSemester}`;
  const subjects = sampleSubjects[selectedSemester];
  document.querySelector('#resourceCount').textContent = `${subjects.length} subjects`;
  subjectList.innerHTML = subjects.map((subject, index) => `
    <article class="subject-card">
      <div class="subject-info"><h4>${subject}</h4><p>${selectedBranch.code}-${selectedSemester}${String(index + 1).padStart(2, '0')}</p></div>
      <div class="resource-pills"><button class="resource-pill" data-resource="PYQ">PYQ</button><button class="resource-pill" data-resource="IMP">IMP</button></div>
    </article>
  `).join('');
  document.querySelectorAll('.resource-pill').forEach(button => button.addEventListener('click', () => {
    showToast(`${button.dataset.resource} resources will appear here when uploaded`);
  }));
}

renderBranches();

document.querySelector('#branchSearch').addEventListener('input', event => renderBranches(event.target.value));
document.querySelector('#backButton').addEventListener('click', () => {
  resourceSection.hidden = true;
  document.querySelector('#branches').scrollIntoView({ behavior: 'smooth' });
});

document.querySelectorAll('[data-scroll]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-scroll]').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  document.querySelector(`#${button.dataset.scroll}`).scrollIntoView({ behavior: 'smooth' });
}));

const uploadModal = document.querySelector('#uploadModal');
const uploadBranch = document.querySelector('#uploadBranch');
const uploadSemester = document.querySelector('#uploadSemester');
branches.forEach((branch, index) => uploadBranch.add(new Option(branch.name, index)));
[1,2,3,4,5,6].forEach(semester => uploadSemester.add(new Option(`Semester ${semester}`, semester)));

document.querySelector('#openUpload').addEventListener('click', () => uploadModal.showModal());
document.querySelector('#closeModal').addEventListener('click', () => uploadModal.close());

document.querySelector('#fileInput').addEventListener('change', event => {
  if (event.target.files[0]) document.querySelector('#fileLabel').textContent = event.target.files[0].name;
});

const dropzone = document.querySelector('#dropzone');
['dragenter', 'dragover'].forEach(type => dropzone.addEventListener(type, event => { event.preventDefault(); dropzone.style.borderColor = '#246b48'; }));
['dragleave', 'drop'].forEach(type => dropzone.addEventListener(type, event => { event.preventDefault(); dropzone.style.borderColor = '#b9c7bb'; }));
dropzone.addEventListener('drop', event => {
  if (event.dataTransfer.files[0]) {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(event.dataTransfer.files[0]);
    document.querySelector('#fileInput').files = dataTransfer.files;
    document.querySelector('#fileLabel').textContent = event.dataTransfer.files[0].name;
  }
});

document.querySelector('#uploadForm').addEventListener('submit', event => {
  event.preventDefault();
  if (!event.currentTarget.checkValidity()) return event.currentTarget.reportValidity();
  uploadModal.close();
  event.currentTarget.reset();
  document.querySelector('#fileLabel').textContent = 'Choose or drop a PDF/image';
  showToast('Upload submitted for review');
});

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2800);
}

document.querySelector('#themeToggle').addEventListener('click', event => {
  document.body.classList.toggle('dark');
  event.currentTarget.textContent = document.body.classList.contains('dark') ? '☾' : '☀';
});

document.querySelector('#profileButton').addEventListener('click', () => showToast('Student profile coming soon'));
