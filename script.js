let selectedLat = null;
let selectedLng = null;
let map;

// Icons
const redIcon = new L.Icon({
    iconUrl: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
    iconSize: [32, 32]
});

const greenIcon = new L.Icon({
    iconUrl: 'https://maps.google.com/mapfiles/ms/icons/green-dot.png',
    iconSize: [32, 32]
});

const yellowIcon = new L.Icon({
    iconUrl: 'https://maps.google.com/mapfiles/ms/icons/yellow-dot.png',
    iconSize: [32, 32]
});

window.onload = function () {

    map = L.map('map').setView([22.5726, 88.3639], 10);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    setTimeout(() => {
        map.invalidateSize();
    }, 500);

    map.on('click', function (e) {
        selectedLat = e.latlng.lat;
        selectedLng = e.latlng.lng;

        L.marker([selectedLat, selectedLng]).addTo(map)
            .bindPopup("Selected Location").openPopup();
    });

    loadSavedMarkers();
    loadReports();
};

// FORM
function goToReport() {
    document.getElementById("output").innerHTML = `
        <h2>📍 Report Incident</h2>

        <input id="location" placeholder="Enter location"><br>

        <select id="type">
            <option value="">Select Type</option>
            <option value="Flood">Flood</option>
            <option value="Earthquake">Earthquake</option>
        </select><br>

        <select id="severity">
            <option value="">Select Severity</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
        </select><br>

        <textarea id="desc" placeholder="Describe the situation"></textarea><br>

        <button onclick="submitReport()">Submit</button>
    `;
}

// SAVE REPORT
function submitReport() {
    let loc = document.getElementById("location").value;
    let desc = document.getElementById("desc").value;
    let type = document.getElementById("type").value;
    let severity = document.getElementById("severity").value;

    if (!loc || !desc || !type || !severity) {
        alert("Fill all fields!");
        return;
    }

    if (selectedLat === null || selectedLng === null) {
        alert("Click on map!");
        return;
    }

    let report = { location: loc, description: desc, type, severity, lat: selectedLat, lng: selectedLng };

    let reports = JSON.parse(localStorage.getItem("reports")) || [];
    reports.push(report);
    localStorage.setItem("reports", JSON.stringify(reports));

    addMarker(report);

    document.getElementById("output").innerHTML = `<h3>✅ Saved</h3>`;
    loadReports();
}

// MARKER COLOR
function addMarker(report) {
    let icon = report.severity === "High" ? redIcon :
               report.severity === "Medium" ? yellowIcon : greenIcon;

    L.marker([report.lat, report.lng], { icon })
        .addTo(map)
        .bindPopup(`<b>${report.type}</b><br>${report.description}<br>${report.severity}`);
}

// LOAD MARKERS
function loadSavedMarkers() {
    let reports = JSON.parse(localStorage.getItem("reports")) || [];
    reports.forEach(addMarker);
}

// DASHBOARD
function loadReports() {
    let reports = JSON.parse(localStorage.getItem("reports")) || [];

    let html = "<h2>📋 All Reports</h2>";

    reports.forEach((r, i) => {
        html += `
            <div class="reportItem">
                <b>${r.type} (${r.severity})</b>
                <p>${r.location}</p>
                <p>${r.description}</p>
                <button onclick="goToLocation(${r.lat}, ${r.lng})">View</button>
                <button onclick="deleteReport(${i})">Delete</button>
            </div>
        `;
    });

    document.getElementById("reportList").innerHTML = html;
}

// VIEW LOCATION
function goToLocation(lat, lng) {
    map.setView([lat, lng], 13);
}

// DELETE
function deleteReport(index) {
    let reports = JSON.parse(localStorage.getItem("reports")) || [];
    reports.splice(index, 1);
    localStorage.setItem("reports", JSON.stringify(reports));
    location.reload();
}

// 🚨 ALERT SYSTEM (UPDATED)
function showAlert() {
    let reports = JSON.parse(localStorage.getItem("reports")) || [];
    let alerts = reports.filter(r => r.severity === "High");

    let html = "<h2>⚠️ Alerts</h2>";

    if (alerts.length === 0) {
        html += "<p>No active alerts</p>";
    } else {
        alerts.forEach(a => {
            html += `
                <div class="reportItem">
                    <b>${a.type} (HIGH)</b>
                    <p>${a.location}</p>
                    <p>${a.description}</p>
                </div>
            `;
        });
    }

    document.getElementById("output").innerHTML = html;
}