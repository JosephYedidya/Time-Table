  // Données de l'application
  let subjects = [];
  let courses = [];
  let currentCourseId = null;
  let selectedPDFFile = null;
  let currentTheme = 'dark';

  // Initialisation
  document.addEventListener('DOMContentLoaded', () => {
      loadData();
      loadTheme();
      loadColors();
      initializeEventListeners();
      renderSubjects();
      renderSchedule();
      updateSubjectSelect();
  });

  // Charger les données depuis localStorage
  function loadData() {
      const savedSubjects = localStorage.getItem('subjects');
      const savedCourses = localStorage.getItem('courses');
      
      if (savedSubjects) {
          subjects = JSON.parse(savedSubjects);
      }
      
      if (savedCourses) {
          courses = JSON.parse(savedCourses);
      }
  }

  // Charger le thème
  function loadTheme() {
      const savedTheme = localStorage.getItem('theme') || 'dark';
      currentTheme = savedTheme;
      document.documentElement.setAttribute('data-theme', savedTheme);
      updateThemeToggleLabel();
  }

  // Charger les couleurs personnalisées
  function loadColors() {
      const primaryColor = localStorage.getItem('primaryColor');
      const secondaryColor = localStorage.getItem('secondaryColor');
      
      if (primaryColor) {
          document.documentElement.style.setProperty('--primary', primaryColor);
          document.getElementById('primary-color').value = primaryColor;
      }
      
      if (secondaryColor) {
          document.documentElement.style.setProperty('--secondary', secondaryColor);
          document.getElementById('secondary-color').value = secondaryColor;
      }
  }

  // Basculer le thème
  function toggleTheme() {
      currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', currentTheme);
      localStorage.setItem('theme', currentTheme);
      updateThemeToggleLabel();
  }

  // Mettre à jour le label du toggle
  function updateThemeToggleLabel() {
      const label = document.querySelector('.theme-toggle-label');
      label.textContent = currentTheme === 'dark' ? 'Mode clair' : 'Mode sombre';
  }

  // Sauvegarder les données
  function saveData() {
      localStorage.setItem('subjects', JSON.stringify(subjects));
      localStorage.setItem('courses', JSON.stringify(courses));
  }

  // Initialiser les écouteurs d'événements
  function initializeEventListeners() {
      // Navigation
      document.querySelectorAll('.nav-item').forEach(item => {
          item.addEventListener('click', () => {
              const view = item.dataset.view;
              switchView(view);
          });
      });

      // Theme toggle
      document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

      // Color pickers
      document.getElementById('primary-color').addEventListener('change', (e) => {
          document.documentElement.style.setProperty('--primary', e.target.value);
          localStorage.setItem('primaryColor', e.target.value);
      });

      document.getElementById('secondary-color').addEventListener('change', (e) => {
          document.documentElement.style.setProperty('--secondary', e.target.value);
          localStorage.setItem('secondaryColor', e.target.value);
      });

      // Modals
      document.getElementById('add-course-btn').addEventListener('click', () => {
          currentCourseId = null;
          document.getElementById('modal-title').textContent = 'Ajouter un cours';
          document.getElementById('course-form').reset();
          openModal('course-modal');
      });

      document.getElementById('add-subject-btn').addEventListener('click', () => {
          openModal('subject-modal');
      });

      document.querySelectorAll('.close-modal, .cancel-modal').forEach(btn => {
          btn.addEventListener('click', (e) => {
              e.preventDefault();
              closeAllModals();
          });
      });

      // Fermer modal en cliquant à l'extérieur
      document.querySelectorAll('.modal').forEach(modal => {
          modal.addEventListener('click', (e) => {
              if (e.target === modal) {
                  closeAllModals();
              }
          });
      });

      // Formulaires
      document.getElementById('course-form').addEventListener('submit', handleCourseSubmit);
      document.getElementById('subject-form').addEventListener('submit', handleSubjectSubmit);

      // Paramètres
      document.getElementById('import-pdf-btn').addEventListener('click', () => {
          openModal('import-modal');
      });
      document.getElementById('export-btn').addEventListener('click', exportData);
      document.getElementById('clear-data-btn').addEventListener('click', clearAllData);
      
      // Import PDF
      document.getElementById('pdf-file').addEventListener('change', handlePDFFileSelect);
      document.getElementById('process-pdf-btn').addEventListener('click', processPDF);
  }

  // Changer de vue
  function switchView(viewName) {
      document.querySelectorAll('.nav-item').forEach(item => {
          item.classList.remove('active');
      });
      
      document.querySelectorAll('.view').forEach(view => {
          view.classList.remove('active');
      });
      
      document.querySelector(`[data-view="${viewName}"]`).classList.add('active');
      document.getElementById(`${viewName}-view`).classList.add('active');
  }

  // Gestion des modals
  function openModal(modalId) {
      document.getElementById(modalId).classList.add('active');
  }

  function closeAllModals() {
      document.querySelectorAll('.modal').forEach(modal => {
          modal.classList.remove('active');
      });
  }

  // Gérer la soumission du formulaire de cours
  function handleCourseSubmit(e) {
      e.preventDefault();
      
      const subjectId = document.getElementById('course-subject').value;
      const day = document.getElementById('course-day').value;
      const startTime = document.getElementById('course-start').value;
      const endTime = document.getElementById('course-end').value;
      const room = document.getElementById('course-room').value;
      const teacher = document.getElementById('course-teacher').value;
      
      const subject = subjects.find(s => s.id === subjectId);
      
      if (!subject) {
          alert('Veuillez sélectionner une matière valide');
          return;
      }
      
      const course = {
          id: currentCourseId || generateId(),
          subjectId: subjectId,
          subjectName: subject.name,
          subjectColor: subject.color,
          day: day,
          startTime: startTime,
          endTime: endTime,
          room: room,
          teacher: teacher
      };
      
      if (currentCourseId) {
          const index = courses.findIndex(c => c.id === currentCourseId);
          courses[index] = course;
      } else {
          courses.push(course);
      }
      
      saveData();
      renderSchedule();
      closeAllModals();
  }

  // Gérer la soumission du formulaire de matière
  function handleSubjectSubmit(e) {
      e.preventDefault();
      
      const name = document.getElementById('subject-name').value;
      const code = document.getElementById('subject-code').value;
      const color = document.getElementById('subject-color').value;
      const credits = document.getElementById('subject-credits').value;
      
      const subject = {
          id: generateId(),
          name: name,
          code: code,
          color: color,
          credits: parseInt(credits)
      };
      
      subjects.push(subject);
      saveData();
      renderSubjects();
      updateSubjectSelect();
      closeAllModals();
      document.getElementById('subject-form').reset();
  }

  // Afficher les matières
  function renderSubjects() {
      const container = document.getElementById('subjects-grid');
      
      if (subjects.length === 0) {
          container.innerHTML = `
              <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-secondary);">
                  <p style="font-size: 1.1rem; margin-bottom: 1rem;">Aucune matière ajoutée</p>
                  <p>Commencez par ajouter vos matières du semestre</p>
              </div>
          `;
          return;
      }
      
      container.innerHTML = subjects.map(subject => {
          const coursesCount = courses.filter(c => c.subjectId === subject.id).length;
          
          return `
              <div class="subject-card">
                  <div class="subject-color-bar" style="background: ${subject.color};"></div>
                  <div class="subject-header">
                      <div>
                          <div class="subject-title">${subject.name}</div>
                          <div class="subject-code">${subject.code}</div>
                      </div>
                      <button class="delete-subject" onclick="deleteSubject('${subject.id}')">×</button>
                  </div>
                  <div class="subject-info">
                      <div class="info-item">
                          <span class="info-label">Crédits</span>
                          <span class="info-value">${subject.credits}</span>
                      </div>
                      <div class="info-item">
                          <span class="info-label">Cours</span>
                          <span class="info-value">${coursesCount}</span>
                      </div>
                  </div>
              </div>
          `;
      }).join('');
  }

  // Afficher l'emploi du temps
  function renderSchedule() {
      const days = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
      
      days.forEach(day => {
          const container = document.querySelector(`[data-day="${day}"]`);
          container.innerHTML = '';
          
          const dayCourses = courses.filter(c => c.day === day);
          
          dayCourses.forEach(course => {
              const courseElement = createCourseElement(course);
              container.appendChild(courseElement);
          });
      });
  }

  // Créer un élément de cours
  function createCourseElement(course) {
      const div = document.createElement('div');
      div.className = 'course-block';
      div.style.borderLeftColor = course.subjectColor;
      div.style.background = `${course.subjectColor}20`;
      
      const startMinutes = timeToMinutes(course.startTime);
      const endMinutes = timeToMinutes(course.endTime);
      const duration = endMinutes - startMinutes;
      
      const top = ((startMinutes - 480) / 60) * 60; // 480 = 8h00 en minutes
      const height = (duration / 60) * 60;
      
      div.style.top = `${top}px`;
      div.style.height = `${height}px`;
      
      div.innerHTML = `
          <button class="delete-course" onclick="deleteCourse('${course.id}')">×</button>
          <div class="course-title">${course.subjectName}</div>
          <div class="course-time">${course.startTime} - ${course.endTime}</div>
          ${course.room ? `<div class="course-room">📍 ${course.room}</div>` : ''}
          ${course.teacher ? `<div class="course-room">👤 ${course.teacher}</div>` : ''}
      `;
      
      div.addEventListener('click', () => editCourse(course.id));
      
      return div;
  }

  // Modifier un cours
  function editCourse(courseId) {
      const course = courses.find(c => c.id === courseId);
      if (!course) return;
      
      currentCourseId = courseId;
      document.getElementById('modal-title').textContent = 'Modifier le cours';
      document.getElementById('course-subject').value = course.subjectId;
      document.getElementById('course-day').value = course.day;
      document.getElementById('course-start').value = course.startTime;
      document.getElementById('course-end').value = course.endTime;
      document.getElementById('course-room').value = course.room || '';
      document.getElementById('course-teacher').value = course.teacher || '';
      
      openModal('course-modal');
  }

  // Supprimer un cours
  function deleteCourse(courseId) {
      if (confirm('Êtes-vous sûr de vouloir supprimer ce cours ?')) {
          courses = courses.filter(c => c.id !== courseId);
          saveData();
          renderSchedule();
      }
  }

  // Supprimer une matière
  function deleteSubject(subjectId) {
      const coursesCount = courses.filter(c => c.subjectId === subjectId).length;
      
      if (coursesCount > 0) {
          if (!confirm(`Cette matière a ${coursesCount} cours associé(s). Voulez-vous vraiment la supprimer avec tous ses cours ?`)) {
              return;
          }
          courses = courses.filter(c => c.subjectId !== subjectId);
      }
      
      subjects = subjects.filter(s => s.id !== subjectId);
      saveData();
      renderSubjects();
      renderSchedule();
      updateSubjectSelect();
  }

  // Mettre à jour le select des matières
  function updateSubjectSelect() {
      const select = document.getElementById('course-subject');
      select.innerHTML = '<option value="">Sélectionner une matière</option>';
      
      subjects.forEach(subject => {
          const option = document.createElement('option');
          option.value = subject.id;
          option.textContent = `${subject.name} (${subject.code})`;
          select.appendChild(option);
      });
  }

  // Exporter les données
  function exportData() {
      const data = {
          subjects: subjects,
          courses: courses,
          exportDate: new Date().toISOString()
      };
      
      const dataStr = JSON.stringify(data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `emploi-du-temps-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      
      URL.revokeObjectURL(url);
  }

  // Effacer toutes les données
  function clearAllData() {
      if (confirm('Êtes-vous sûr de vouloir effacer toutes les données ? Cette action est irréversible.')) {
          if (confirm('Dernière confirmation : Toutes vos matières et cours seront supprimés !')) {
              subjects = [];
              courses = [];
              saveData();
              renderSubjects();
              renderSchedule();
              updateSubjectSelect();
              alert('Toutes les données ont été effacées');
          }
      }
  }

  // Gestion de l'import PDF
  function handlePDFFileSelect(event) {
      const file = event.target.files[0];
      if (file && file.type === 'application/pdf') {
          selectedPDFFile = file;
          document.getElementById('process-pdf-btn').disabled = false;
          showImportStatus('Fichier sélectionné: ' + file.name, 'info');
      } else {
          selectedPDFFile = null;
          document.getElementById('process-pdf-btn').disabled = true;
          showImportStatus('Veuillez sélectionner un fichier PDF valide', 'error');
      }
  }

  function showImportStatus(message, type) {
      const statusDiv = document.getElementById('import-status');
      const messageP = document.getElementById('import-message');
      
      statusDiv.style.display = 'block';
      messageP.textContent = message;
      
      if (type === 'error') {
          statusDiv.style.background = 'rgba(239, 68, 68, 0.2)';
          statusDiv.style.border = '1px solid var(--danger)';
          statusDiv.style.color = 'var(--danger)';
      } else if (type === 'success') {
          statusDiv.style.background = 'rgba(16, 185, 129, 0.2)';
          statusDiv.style.border = '1px solid var(--success)';
          statusDiv.style.color = 'var(--success)';
      } else {
          statusDiv.style.background = 'rgba(102, 126, 234, 0.2)';
          statusDiv.style.border = '1px solid var(--primary)';
          statusDiv.style.color = 'var(--primary)';
      }
  }

  async function processPDF() {
      if (!selectedPDFFile) {
          showImportStatus('Aucun fichier sélectionné', 'error');
          return;
      }

      try {
          showImportStatus('Lecture du fichier PDF...', 'info');
          document.getElementById('process-pdf-btn').disabled = true;

          // Convertir le PDF en base64
          const base64Data = await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => {
                  const base64 = reader.result.split(",")[1];
                  resolve(base64);
              };
              reader.onerror = () => reject(new Error("Échec de la lecture du fichier"));
              reader.readAsDataURL(selectedPDFFile);
          });

          showImportStatus('Analyse du PDF avec Claude AI...', 'info');

          // Appeler l'API Claude pour analyser le PDF
          const response = await fetch("https://api.anthropic.com/v1/messages", {
              method: "POST",
              headers: {
                  "Content-Type": "application/json",
              },
              body: JSON.stringify({
                  model: "claude-sonnet-4-20250514",
                  max_tokens: 4000,
                  messages: [
                      {
                          role: "user",
                          content: [
                              {
                                  type: "document",
                                  source: {
                                      type: "base64",
                                      media_type: "application/pdf",
                                      data: base64Data,
                                  },
                              },
                              {
                                  type: "text",
                                  text: `Analyse cet emploi du temps et extrais TOUTES les informations des cours de manière exhaustive et précise.

INSTRUCTIONS CRITIQUES:
1. Lis attentivement TOUT le document
2. Extrais CHAQUE cours mentionné avec ses détails
3. Identifie les patterns de dates et horaires (ex: "Lundi 8h-10h", "L 08:00-10:00", etc.)
4. Repère TOUS les noms de professeurs mentionnés
5. Identifie TOUTES les salles/lieux mentionnés

Pour chaque cours trouvé, fournis:
- Nom exact de la matière (tel qu'écrit dans le document)
- Code de la matière si présent (ex: INF301, MATH205)
- Jour de la semaine (lundi, mardi, mercredi, jeudi, vendredi, samedi)
- Heure de début au format HH:MM (ex: 08:00, 14:30)
- Heure de fin au format HH:MM
- Salle/Lieu si mentionné (ex: A101, Amphi B, Lab Info)
- Nom complet du professeur si mentionné (ex: "Dr. Dupont", "Prof. Martin")

IMPORTANT: 
- Ta réponse DOIT être UNIQUEMENT du JSON valide
- PAS de texte avant ou après le JSON
- PAS de backticks markdown (\`\`\`)
- PAS de formatage
- JUSTE le JSON pur

Format JSON EXACT attendu:
{
"subjects": [
{
"name": "Nom exact de la matière",
"code": "CODE",
"color": "#667eea",
"credits": 3
}
],
"courses": [
{
"subjectName": "Nom exact (doit correspondre à subjects)",
"day": "lundi",
"startTime": "08:00",
"endTime": "10:00",
"room": "A101",
"teacher": "Dr. Dupont"
}
]
}

Règles supplémentaires:
- Si une info manque (code, salle, professeur), omets le champ
- Utilise des couleurs variées pour chaque matière: #667eea, #764ba2, #f093fb, #4facfe, #43e97b, #fa709a, #ff6b6b, #4ecdc4
- Estime les crédits selon le volume horaire (2-6 crédits)
- Assure-toi que chaque "subjectName" dans courses correspond à un "name" dans subjects

RETOURNE UNIQUEMENT LE JSON.`
                              }
                          ]
                      }
                  ]
              })
          });

          if (!response.ok) {
              throw new Error(`Erreur API: ${response.status}`);
          }

          const data = await response.json();
          let responseText = data.content[0].text;
          
          // Nettoyer la réponse (enlever les backticks markdown si présents)
          responseText = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
          
          const extractedData = JSON.parse(responseText);

          // Traiter les données extraites
          if (extractedData.subjects && extractedData.courses) {
              showImportStatus('Importation des données...', 'info');
              
              // Créer un mapping des matières
              const subjectMap = new Map();
              
              // Ajouter les nouvelles matières
              extractedData.subjects.forEach(subjectData => {
                  const subject = {
                      id: generateId(),
                      name: subjectData.name,
                      code: subjectData.code || '',
                      color: subjectData.color || getRandomColor(),
                      credits: subjectData.credits || 3
                  };
                  subjects.push(subject);
                  subjectMap.set(subjectData.name, subject.id);
              });
              
              // Ajouter les cours
              extractedData.courses.forEach(courseData => {
                  const subjectId = subjectMap.get(courseData.subjectName);
                  const subject = subjects.find(s => s.id === subjectId);
                  
                  if (subject) {
                      const course = {
                          id: generateId(),
                          subjectId: subjectId,
                          subjectName: subject.name,
                          subjectColor: subject.color,
                          day: courseData.day.toLowerCase(),
                          startTime: courseData.startTime,
                          endTime: courseData.endTime,
                          room: courseData.room || '',
                          teacher: courseData.teacher || ''
                      };
                      courses.push(course);
                  }
              });
              
              saveData();
              renderSubjects();
              renderSchedule();
              updateSubjectSelect();
              
              showImportStatus(
                  `✓ Import réussi! ${extractedData.subjects.length} matière(s) et ${extractedData.courses.length} cours importé(s).`,
                  'success'
              );
              
              setTimeout(() => {
                  closeAllModals();
                  switchView('schedule');
              }, 2000);
          } else {
              throw new Error('Format de données invalide');
          }

      } catch (error) {
          console.error('Erreur lors du traitement du PDF:', error);
          showImportStatus(
              'Erreur lors de l\'analyse du PDF. Veuillez vérifier le format du fichier.',
              'error'
          );
          document.getElementById('process-pdf-btn').disabled = false;
      }
  }

  function getRandomColor() {
      const colors = [
          '#667eea', '#764ba2', '#f093fb', '#4facfe',
          '#43e97b', '#fa709a', '#fee140', '#30cfd0',
          '#a8edea', '#ff6b6b', '#4ecdc4', '#45b7d1'
      ];
      return colors[Math.floor(Math.random() * colors.length)];
  }

  // Utilitaires
  function generateId() {
      return 'id-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }

  function timeToMinutes(time) {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
  }

      //function qui empêche le clic droit
      document.addEventListener('contextmenu', event => event.preventDefault());
document.onkeydown = function(e) {
if (e.keyCode == 123) return false; // F12
if (e.ctrlKey && e.shiftKey && e.keyCode == 'I'.charCodeAt(0)) return false; // Ctrl+Shift+I
if (e.ctrlKey && e.keyCode == 'U'.charCodeAt(0)) return false; // Ctrl+U
};

// Empêcher le clic droit
document.addEventListener("contextmenu", (e) => {
e.preventDefault();
showAlert();
});

// Empêcher le raccourci pour Inspecter
document.onkeydown = function (e) {
if (e.keyCode === 123) return showAlert(); // F12
if (e.ctrlKey && e.shiftKey && e.keyCode === 'I'.charCodeAt(0)) return showAlert(); // Ctrl+Shift+I
if (e.ctrlKey && e.shiftKey && e.keyCode === 'J'.charCodeAt(0)) return showAlert(); // Ctrl+Shift+J
if (e.ctrlKey && e.keyCode === 'U'.charCodeAt(0)) return showAlert(); // Ctrl+U
if (e.ctrlKey && e.keyCode === 'S'.charCodeAt(0)) return showAlert(); // Ctrl+S
};

// Alerte visuelle simple
function showAlert() {
const box = document.getElementById("alertBox");
box.style.display = "block";
setTimeout(() => { box.style.display = "none"; }, 2000);
return false;
}

// Obfuscation légère du JavaScript
(function(){
const msg = ["Ce site appartient à Joseph Yedidya", "Toute copie est interdite 🚫"];
console.log(msg[Math.floor(Math.random()*msg.length)]);
})();