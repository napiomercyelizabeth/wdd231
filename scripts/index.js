const courseListContainer = document.querySelector('#course-list');
const totalCreditsContainer = document.querySelector('#total-credits');
const filterButtons = document.querySelectorAll('.filter-buttons button');
const dialog = document.querySelector('#course-dialog');
const dialogContent = document.querySelector('#course-dialog-content');
const dialogClose = document.querySelector('#course-dialog-close');

let courses = [];

function getSavedFilter() {
  return localStorage.getItem('wdd231_course_filter') || 'all';
}

function saveFilter(filter) {
  localStorage.setItem('wdd231_course_filter', filter);
}

function displayCourses(filteredCourses) {
  if (!courseListContainer || !totalCreditsContainer) return;

  courseListContainer.innerHTML = '';
  filteredCourses.forEach((course) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `course-card${course.completed ? ' completed' : ''}`;
    card.dataset.courseNumber = `${course.subject}${course.number}`;
    card.innerHTML = `<h3>${course.subject} ${course.number}</h3><p>${course.title}</p><p>Credits: ${course.credits}</p>`;
    courseListContainer.appendChild(card);
  });

  const totalCredits = filteredCourses.reduce((sum, course) => sum + course.credits, 0);
  totalCreditsContainer.textContent = `Total Credits: ${totalCredits}`;
}

function applyFilter(filter) {
  const filteredCourses = filter === 'all'
    ? courses
    : courses.filter((course) => course.subject === filter.toUpperCase());

  displayCourses(filteredCourses);
  saveFilter(filter);

  filterButtons.forEach((button) => {
    button.classList.toggle('active', button.id === filter);
  });
}

async function loadCourses() {
  try {
    const response = await fetch('scripts/courses.json');
    if (!response.ok) throw new Error(`Course data request failed: ${response.status}`);
    courses = await response.json();
    applyFilter(getSavedFilter().toLowerCase() || 'all');
  } catch (error) {
    if (courseListContainer) {
      courseListContainer.innerHTML = '<p role="alert">Course data could not be loaded. Please refresh the page.</p>';
    }
    console.error(error);
  }
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => applyFilter(button.id));
});

courseListContainer?.addEventListener('click', (event) => {
  const card = event.target.closest('[data-course-number]');
  if (!card || !dialog || !dialogContent) return;

  const course = courses.find((item) => `${item.subject}${item.number}` === card.dataset.courseNumber);
  if (!course) return;

  dialogContent.innerHTML = `
    <p class="eyebrow">${course.completed ? 'Completed course' : 'In progress'}</p>
    <h2>${course.subject} ${course.number}</h2>
    <p>${course.title}</p>
    <p>Credits: ${course.credits}</p>`;
  dialog.showModal();
});

if (dialogClose && dialog) {
  dialogClose.addEventListener('click', () => dialog.close());
}

if (dialog) {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

const currentYear = document.querySelector('#currentyear');
const lastModified = document.querySelector('#lastModified');
if (currentYear) currentYear.textContent = new Date().getFullYear();
if (lastModified) lastModified.textContent = `Last Modification: ${document.lastModified}`;

loadCourses();

export { courses, displayCourses, applyFilter };