// Variables globales
let dataBilanCourse = [];
let dataBilanArret = [];
let charts = {};

// Gestionnaires de fichiers
document.getElementById('file-bilan-course').addEventListener('change', (e) => {
    loadCSVFile(e.target.files[0], 'course');
});

document.getElementById('file-bilan-arret').addEventListener('change', (e) => {
    loadCSVFile(e.target.files[0], 'arret');
});

// Charger un fichier CSV
function loadCSVFile(file, type) {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const content = e.target.result;
        parseCSV(content, type);
    };
    reader.readAsText(file, 'ISO-8859-1'); // Encodage pour les caractères accentués
}

// Parser le CSV
function parseCSV(content, type) {
    const lines = content.split('\n');
    let dataStartIndex = 0;
    let headers = [];

    // Trouver la ligne d'en-têtes (commence généralement par "Données;" ou juste après)
    for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes('Données;')) {
            dataStartIndex = i + 2; // Les données commencent 2 lignes après
            headers = lines[i + 1].split(';').map(h => h.trim());
            break;
        }
    }

    const data = [];
    for (let i = dataStartIndex; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        
        const values = lines[i].split(';');
        if (values.length < headers.length - 5) continue; // Ignorer les lignes incomplètes

        const row = {};
        headers.forEach((header, index) => {
            row[header] = values[index] ? values[index].trim() : '';
        });
        data.push(row);
    }

    if (type === 'course') {
        dataBilanCourse = data;
        document.getElementById('status-bilan-course').textContent = `✓ ${data.length} courses chargées`;
        document.getElementById('status-bilan-course').classList.add('loaded');
        populateFilters();
    } else if (type === 'arret') {
        dataBilanArret = data;
        document.getElementById('status-bilan-arret').textContent = `✓ ${data.length} arrêts chargés`;
        document.getElementById('status-bilan-arret').classList.add('loaded');
    }

    if (dataBilanCourse.length > 0) {
        document.getElementById('main-content').style.display = 'block';
        initializeVisualization();
    }
}

// Remplir les filtres
function populateFilters() {
    const lignes = [...new Set(dataBilanCourse.map(row => row['Ligne']))].sort();
    
    const filterLigne = document.getElementById('filter-ligne');
    const filterArretLigne = document.getElementById('filter-arret-ligne');
    
    lignes.forEach(ligne => {
        if (ligne) {
            const option1 = document.createElement('option');
            option1.value = ligne;
            option1.textContent = ligne;
            filterLigne.appendChild(option1);

            const option2 = option1.cloneNode(true);
            filterArretLigne.appendChild(option2);
        }
    });

    // Événements de filtrage
    document.getElementById('filter-ligne').addEventListener('change', updateCoursesTable);
    document.getElementById('filter-sens').addEventListener('change', updateCoursesTable);
    document.getElementById('filter-statut').addEventListener('change', updateCoursesTable);
    document.getElementById('filter-arret-ligne').addEventListener('change', updateArretsTimeline);
    document.getElementById('filter-course').addEventListener('change', updateArretsTimeline);
}

// Initialiser la visualisation
function initializeVisualization() {
    updateStats();
    createRealisationChart();
    createPonctualiteChart();
    updateCoursesTable();
    updateArretsTimeline();
}

// Mettre à jour les statistiques
function updateStats() {
    const totalCourses = dataBilanCourse.length;
    const coursesRealisees = dataBilanCourse.filter(row => 
        parseInt(row['Nb courses datées - Réalisé - Total']) === 1
    ).length;
    const coursesIncomplets = dataBilanCourse.filter(row => 
        parseInt(row['Nb courses datées - Réalisé - Dt incomplète']) === 1
    ).length;
    const coursesNonRealisees = dataBilanCourse.filter(row => 
        parseInt(row['Nb départs de course - Réalisé par rapport au théorique - Non réalisés']) === 1
    ).length;

    const statsHTML = `
        <div class="stat-card">
            <h3>Total Courses</h3>
            <div class="value">${totalCourses}</div>
        </div>
        <div class="stat-card">
            <h3>Courses Réalisées</h3>
            <div class="value">${coursesRealisees}</div>
            <small>${((coursesRealisees/totalCourses)*100).toFixed(1)}%</small>
        </div>
        <div class="stat-card">
            <h3>Courses Incomplètes</h3>
            <div class="value">${coursesIncomplets}</div>
            <small>${((coursesIncomplets/totalCourses)*100).toFixed(1)}%</small>
        </div>
        <div class="stat-card">
            <h3>Départs Non Réalisés</h3>
            <div class="value">${coursesNonRealisees}</div>
            <small>${((coursesNonRealisees/totalCourses)*100).toFixed(1)}%</small>
        </div>
    `;
    
    document.getElementById('stats-grid').innerHTML = statsHTML;
}

// Créer le graphique de réalisation
function createRealisationChart() {
    const ctx = document.getElementById('chart-realisation').getContext('2d');
    
    const coursesCompletes = dataBilanCourse.filter(row => 
        parseInt(row['Nb courses datées - Réalisé - Total']) === 1 &&
        parseInt(row['Nb courses datées - Réalisé - Dt incomplète']) === 0
    ).length;
    const coursesIncomplets = dataBilanCourse.filter(row => 
        parseInt(row['Nb courses datées - Réalisé - Dt incomplète']) === 1
    ).length;
    const coursesNonRealisees = dataBilanCourse.filter(row => 
        parseInt(row['Nb courses datées - Réalisé - Total']) === 0
    ).length;

    if (charts.realisation) charts.realisation.destroy();

    charts.realisation = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Complètes', 'Incomplètes', 'Non Réalisées'],
            datasets: [{
                data: [coursesCompletes, coursesIncomplets, coursesNonRealisees],
                backgroundColor: ['#28a745', '#ffc107', '#dc3545'],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: { size: 14 },
                        padding: 15
                    }
                }
            }
        }
    });
}

// Créer le graphique de ponctualité
function createPonctualiteChart() {
    const ctx = document.getElementById('chart-ponctualite').getContext('2d');
    
    const aLheure = dataBilanCourse.reduce((sum, row) => 
        sum + parseInt(row['Nb d\u00e9parts de course - R\u00e9alis\u00e9 par rapport au th\u00e9orique - A l\'heure'] || 0), 0);
    const avance = dataBilanCourse.reduce((sum, row) => 
        sum + parseInt(row['Nb d\u00e9parts de course - R\u00e9alis\u00e9 par rapport au th\u00e9orique - Avance'] || 0), 0);
    const grandeAvance = dataBilanCourse.reduce((sum, row) => 
        sum + parseInt(row['Nb d\u00e9parts de course - R\u00e9alis\u00e9 par rapport au th\u00e9orique - Grande avance'] || 0), 0);
    const retard = dataBilanCourse.reduce((sum, row) => 
        sum + parseInt(row['Nb d\u00e9parts de course - R\u00e9alis\u00e9 par rapport au th\u00e9orique - Retard'] || 0), 0);
    const grandRetard = dataBilanCourse.reduce((sum, row) => 
        sum + parseInt(row['Nb d\u00e9parts de course - R\u00e9alis\u00e9 par rapport au th\u00e9orique - Grand retard'] || 0), 0);

    if (charts.ponctualite) charts.ponctualite.destroy();

    charts.ponctualite = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['À l\'heure', 'Avance', 'Grande avance', 'Retard', 'Grand retard'],
            datasets: [{
                label: 'Nombre de départs',
                data: [aLheure, avance, grandeAvance, retard, grandRetard],
                backgroundColor: ['#28a745', '#17a2b8', '#20c997', '#ffc107', '#dc3545'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 }
                }
            }
        }
    });
}

// Mettre à jour le tableau des courses
function updateCoursesTable() {
    const filterLigne = document.getElementById('filter-ligne').value;
    const filterSens = document.getElementById('filter-sens').value;
    const filterStatut = document.getElementById('filter-statut').value;

    let filteredData = dataBilanCourse.filter(row => {
        if (filterLigne && row['Ligne'] !== filterLigne) return false;
        if (filterSens && row['Sens'] !== filterSens) return false;
        
        if (filterStatut === 'realise' && parseInt(row['Nb courses datées - Réalisé - Total']) !== 1) return false;
        if (filterStatut === 'incomplet' && parseInt(row['Nb courses datées - Réalisé - Dt incomplète']) !== 1) return false;
        if (filterStatut === 'non-realise' && parseInt(row['Nb courses datées - Réalisé - Total']) !== 0) return false;
        
        return true;
    });

    const tbody = document.getElementById('tbody-courses');
    tbody.innerHTML = '';

    filteredData.slice(0, 100).forEach(row => {
        const realise = parseInt(row['Nb courses datées - Réalisé - Total']) === 1;
        const incomplet = parseInt(row['Nb courses datées - Réalisé - Dt incomplète']) === 1;
        
        let statutBadge = '';
        if (realise && !incomplet) {
            statutBadge = '<span class="badge badge-success">Réalisé</span>';
        } else if (realise && incomplet) {
            statutBadge = '<span class="badge badge-warning">Incomplet</span>';
        } else {
            statutBadge = '<span class="badge badge-danger">Non réalisé</span>';
        }

        const ponctualite = row['Nombre de dessertes commerciales - Réalisé par rapport aux points horaires théoriques - Ponctualité voyageur'] || '0%';
        const arrets = row['Nombre de dessertes commerciales - Réalisé - Desservi'] || '0';
        const distance = row['Distance (kilomètre) - Réalisé - Total'] || '0';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${row['Course']}</td>
            <td>${row['Heure début course']}</td>
            <td>${row['Ligne']}</td>
            <td>${row['Sens']}</td>
            <td>${statutBadge}</td>
            <td>${ponctualite}</td>
            <td>${arrets}</td>
            <td>${distance} km</td>
        `;
        tr.onclick = () => showCourseDetail(row);
        tbody.appendChild(tr);
    });
}

// Afficher le détail d'une course
function showCourseDetail(courseRow) {
    const courseId = courseRow['Course'];
    const arrets = dataBilanArret.filter(row => row['Course'] === courseId);

    let detailHTML = `
        <h4>Détails de la course ${courseId}</h4>
        <div style="margin-bottom: 15px;">
            <strong>Ligne:</strong> ${courseRow['Ligne']} | 
            <strong>Sens:</strong> ${courseRow['Sens']} | 
            <strong>Départ:</strong> ${courseRow['Heure début course']}
        </div>
    `;

    if (arrets.length > 0) {
        detailHTML += '<div class="timeline">';
        arrets.forEach(arret => {
            const heureTheo = arret['Date heure d\'exploitation - Théorique - Départ'] || 
                            arret['Date heure d\'exploitation - Théorique - Arrivée'] || '';
            const heureReelle = arret['Date heure d\'exploitation - Réalisé - Départ'] || 
                              arret['Date heure d\'exploitation - Réalisé - Arrivée'] || '';
            
            let cssClass = 'timeline-item';
            let status = '';
            if (!heureReelle && heureTheo) {
                cssClass += ' missed';
                status = '<span class="badge badge-danger">Non desservi</span>';
            } else if (heureReelle) {
                cssClass += ' ontime';
                status = '<span class="badge badge-success">Desservi</span>';
            }

            detailHTML += `
                <div class="${cssClass}">
                    <h5>${arret['Arrêt libCrt'] || arret['Point d\'arrêt libCrt']} ${status}</h5>
                    <div class="time">
                        ${heureTheo ? `<strong>Théorique:</strong> ${heureTheo}<br>` : ''}
                        ${heureReelle ? `<strong>Réel:</strong> ${heureReelle}` : '<em>Non desservi</em>'}
                    </div>
                </div>
            `;
        });
        detailHTML += '</div>';
    } else {
        detailHTML += '<p><em>Aucune donnée d\'arrêt disponible pour cette course.</em></p>';
    }

    const detailDiv = document.getElementById('course-detail');
    detailDiv.innerHTML = detailHTML;
    detailDiv.style.display = 'block';
    detailDiv.scrollIntoView({ behavior: 'smooth' });
}

// Mettre à jour la timeline des arrêts
function updateArretsTimeline() {
    const filterLigne = document.getElementById('filter-arret-ligne').value;
    const filterCourse = document.getElementById('filter-course').value;

    let filteredArrets = dataBilanArret;
    if (filterLigne) {
        filteredArrets = filteredArrets.filter(row => row['Ligne'] === filterLigne);
    }
    if (filterCourse) {
        filteredArrets = filteredArrets.filter(row => row['Course'] === filterCourse);
    }

    const timelineDiv = document.getElementById('arrets-timeline');
    
    if (filteredArrets.length === 0) {
        timelineDiv.innerHTML = '<div class="alert alert-info">Aucun arrêt à afficher. Veuillez charger le fichier "Bilan réalisation de desserte arrêt".</div>';
        return;
    }

    let html = '<div class="timeline">';
    filteredArrets.slice(0, 50).forEach(arret => {
        const heureTheo = arret['Date heure d\'exploitation - Théorique - Départ'] || 
                        arret['Date heure d\'exploitation - Théorique - Arrivée'] || '';
        const heureReelle = arret['Date heure d\'exploitation - Réalisé - Départ'] || 
                          arret['Date heure d\'exploitation - Réalisé - Arrivée'] || '';
        
        let cssClass = 'timeline-item';
        let status = '';
        if (!heureReelle && heureTheo) {
            cssClass += ' missed';
            status = '<span class="badge badge-danger">Non desservi</span>';
        } else if (heureReelle) {
            cssClass += ' ontime';
            status = '<span class="badge badge-success">Desservi</span>';
        }

        html += `
            <div class="${cssClass}">
                <h5>${arret['Arrêt libCrt'] || arret['Point d\'arrêt libCrt']} ${status}</h5>
                <div class="time">
                    <strong>Course:</strong> ${arret['Course']}<br>
                    ${heureTheo ? `<strong>Théorique:</strong> ${heureTheo}<br>` : ''}
                    ${heureReelle ? `<strong>Réel:</strong> ${heureReelle}` : '<em>Non desservi</em>'}
                </div>
            </div>
        `;
    });
    html += '</div>';

    timelineDiv.innerHTML = html;
}

// Changer d'onglet
function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(tabName).classList.add('active');
}
