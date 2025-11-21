/* ===================== Data & Config ===================== */

// Students list (edit as needed)
const students = [
  { name: "Abinaya.P", regno: "CST001", type: "Day Scholar", parent: "9876543210" },
  { name: "Abirami.MP", regno: "CST002", type: "Hosteller", parent: "9123456780" },
  { name: "Alahari Priyanka", regno: "CST003", type: "Hosteller", parent: "9345678901" },
  { name: "Amreen Fathima", regno: "CST004", type: "Day Scholar", parent: "9988776655" },
  { name: "Anusha.R", regno: "CST005", type: "Hosteller", parent: "9090909090" },
  { name: "Billi Mythri", regno: "CST006", type: "Day Scholar", parent: "9345098765" },
  { name: "Chahana.M", regno: "CST007", type: "Hosteller", parent: "9765432109" },
  { name: "Devika.M", regno: "CST008", type: "Day Scholar", parent: "9678453120" },
  { name: "Harini.S", regno: "CST009", type: "Hosteller", parent: "9876501234" },
  { name: "Lakshmi.N", regno: "CST010", type: "Day Scholar", parent: "9123409876" }
];

// College coordinate used for geolocation (edit to your college)
const collegeLocation = { lat: 11.358124, lon: 77.945047 };
const allowedRadiusMeters = 500; // allowed radius

// attendanceData persisted in localStorage
let attendanceData = JSON.parse(localStorage.getItem("attendanceData")) || [];

/* ===================== UI Refs ===================== */

const studentSelect = document.getElementById("studentSelect");
const studentInfo = document.getElementById("studentInfo");
const locationMessage = document.getElementById("locationMessage");

const loginSelection = document.getElementById("homeCard");
const studentLoginSection = document.getElementById("studentLoginSection");
const studentSection = document.getElementById("studentSection");
const teacherLoginSection = document.getElementById("teacherLoginSection");
const teacherSection = document.getElementById("teacherSection");

const markBtn = document.getElementById("markAttendanceBtn");
const tbody = document.querySelector("#reportTable tbody");
const summary = document.getElementById("summary");

const fromDateEl = document.getElementById("fromDate");
const toDateEl = document.getElementById("toDate");

/* ===================== Device ID (kept, but not used to prevent student marking) ===================== */
let deviceId = localStorage.getItem("deviceId");
if(!deviceId){
  deviceId = "device-" + Math.random().toString(36).slice(2,11);
  localStorage.setItem("deviceId", deviceId);
}

/* ===================== Populate students dropdown ===================== */
function populateStudents(){
  studentSelect.innerHTML = `<option value="">-- Select Student --</option>`;
  students.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s.regno;
    opt.textContent = `${s.name} (${s.regno})`;
    studentSelect.appendChild(opt);
  });
}
populateStudents();

/* ===================== Navigation events ===================== */

document.getElementById("studentLoginBtn").onclick = () => {
  loginSelection.style.display = "none";
  studentLoginSection.style.display = "block";
};

document.getElementById("teacherLoginBtn").onclick = () => {
  loginSelection.style.display = "none";
  teacherLoginSection.style.display = "block";
};

document.getElementById("backToHome1").onclick =
document.getElementById("backToHome2").onclick = () => {
  loginSelection.style.display = "block";
  studentLoginSection.style.display = "none";
  teacherLoginSection.style.display = "none";
  studentSection.style.display = "none";
  teacherSection.style.display = "none";
};

/* ===================== Geolocation watch ===================== */

let locationAllowed = false;

if(navigator.geolocation){
  navigator.geolocation.watchPosition(
    pos => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      const dist = getDistance(lat, lon, collegeLocation.lat, collegeLocation.lon);

      if(dist <= allowedRadiusMeters){
        locationAllowed = true;
        locationMessage.textContent = "✅ You are within college range. You can mark attendance.";
        locationMessage.style.color = "green";
      } else {
        locationAllowed = false;
        locationMessage.textContent = "❌ You are outside the college range. Cannot mark attendance.";
        locationMessage.style.color = "var(--danger)";
      }
    },
    err => {
      locationMessage.textContent = "⚠️ Unable to get location. Make sure location is enabled.";
      locationMessage.style.color = "";
      locationAllowed = false;
    },
    { enableHighAccuracy: true, maximumAge: 10000, timeout: 60000 }
  );
} else {
  locationMessage.textContent = "⚠️ Geolocation not supported by your browser.";
  locationMessage.style.color = "";
  locationAllowed = false;
}

/* Haversine distance */
function getDistance(lat1, lon1, lat2, lon2){
  const R = 6371e3;
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2 - lat1) * Math.PI/180;
  const Δλ = (lon2 - lon1) * Math.PI/180;
  const a = Math.sin(Δφ/2)**2 + Math.cos(φ1)*Math.cos(φ2)*Math.sin(Δλ/2)**2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

/* ===================== Student Login & Marking ===================== */

document.getElementById("studentLoginConfirm").onclick = () => {
  const reg = studentSelect.value;
  if(!reg) return alert("Please select your name");

  const currentStudent = students.find(s => s.regno === reg);
  if(!currentStudent) return alert("Student not found");

  // show student section
  studentLoginSection.style.display = "none";
  studentSection.style.display = "block";
  studentInfo.textContent = `${currentStudent.name} (${currentStudent.regno}) - ${currentStudent.type}`;

  // store current student on the section element for later
  studentSection.dataset.currentRegno = currentStudent.regno;
};

markBtn.onclick = () => {
  const reg = studentSection.dataset.currentRegno;
  if(!reg) return alert("No student logged in. Please login again.");

  if(!locationAllowed) return alert("❌ You are not within the allowed college range.");

  const today = new Date().toLocaleDateString("en-GB");

  // Prevent same student marking more than once per day
  const already = attendanceData.find(a => a.regno === reg && a.date === today);
  if(already) return alert("❌ You have already marked attendance today.");

  const statusEl = document.querySelector('input[name="status"]:checked');
  if(!statusEl) return alert("Please select Present or Absent");

  const student = students.find(s => s.regno === reg);

  const record = {
    date: today,
    name: student.name,
    regno: student.regno,
    status: statusEl.value,
    type: student.type,
    parent: student.parent,
    deviceId: deviceId
  };

  attendanceData.push(record);
  localStorage.setItem("attendanceData", JSON.stringify(attendanceData));
  alert("✅ Attendance marked successfully!");

  // optionally hide student section and return to home
  location.reload();
};

/* ===================== Teacher Login & Dashboard ===================== */

document.getElementById("teacherLoginConfirm").onclick = () => {
  const pass = document.getElementById("teacherPassword").value;
  if(pass === "teacher123"){
    teacherLoginSection.style.display = "none";
    teacherSection.style.display = "block";
    // default view: today's combined list (marked + default absent)
    const today = new Date().toLocaleDateString("en-GB");
    const list = generateFullListForDate(today);
    renderTable(list);
    showSummary(list, true);
  } else {
    alert("Incorrect password");
  }
};

document.getElementById("todayBtn").onclick = () => {
  const today = new Date().toLocaleDateString("en-GB");
  fromDateEl.value = "";
  toDateEl.value = "";
  const list = generateFullListForDate(today);
  renderTable(list);
  showSummary(list, true);
};

/* ===================== Generate full list (marked + defaults) ===================== */

function generateFullListForDate(dateStr){
  const out = students.map(stu => {
    const rec = attendanceData.find(a => a.regno === stu.regno && a.date === dateStr);
    if(rec) return rec;
    return {
      date: dateStr,
      name: stu.name,
      regno: stu.regno,
      status: "Absent",
      type: stu.type,
      parent: stu.parent
    };
  });
  return out;
}

/* ===================== Filter (date range) ===================== */

document.getElementById("filterBtn").onclick = () => {
  const from = fromDateEl.value;
  const to = toDateEl.value;
  if(!from || !to) return alert("Please select both From and To dates");

  const start = new Date(from);
  const end = new Date(to);
  if(start > end) return alert("From date cannot be after To date");

  const aggregated = [];
  let anySubmissionFound = false;

  for(let d = new Date(start); d <= end; d.setDate(d.getDate()+1)){
    const dateStr = d.toLocaleDateString("en-GB");
    // for each date generate full list
    const dailyList = generateFullListForDate(dateStr);
    aggregated.push(...dailyList);

    // detect if any actual submission exists that day
    if(attendanceData.some(a => a.date === dateStr)) anySubmissionFound = true;
  }

  // If none actually submitted in the selected date range, show short message in summary,
  // but still render full default-absent list so teacher can see whole class.
  renderTable(aggregated);
  showSummary(aggregated, anySubmissionFound);
};

/* ===================== Render Table & Summary ===================== */

function renderTable(list){
  tbody.innerHTML = "";
  list.forEach(r => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${r.date}</td>
      <td>${r.name}</td>
      <td>${r.regno}</td>
      <td>${r.type}</td>
      <td class="${r.status === "Present" ? "present" : "absent"}">${r.status}</td>
    `;
    tbody.appendChild(row);
  });
}

function showSummary(list, anyRealSubmission){
  const totalStudents = students.length;
  // count present per unique date? For simplicity, count present rows in list divided by number of dates present in list
  // But to keep user-friendly: show counts over the current list
  const presentCount = list.filter(r => r.status === "Present").length;
  const absentCount = list.length - presentCount;

  // If list contains multiple dates, presentCount/absentCount reflect aggregated rows.
  let note = "";
  if(!anyRealSubmission){
    note = " — Note: no actual submissions found in this date range; students are shown as default Absent.";
  }

  summary.innerHTML = `Rows: ${list.length} • Present: ${presentCount} • Absent (including defaults): ${absentCount}${note}`;
}

/* ===================== CSV Download & Clear ===================== */

document.getElementById("downloadCsvBtn").onclick = () => {
  // build CSV for currently rendered table rows
  const rows = Array.from(tbody.querySelectorAll("tr")).map(tr => {
    return Array.from(tr.querySelectorAll("td")).map(td => `"${td.textContent.replace(/"/g,'""')}"`).join(",");
  });

  if(rows.length === 0) return alert("No data to download");

  const header = `"Date","Name","Register No","Type","Status"\n`;
  const csv = header + rows.join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `attendance_export_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();

  URL.revokeObjectURL(url);
};

document.getElementById("clearDataBtn").onclick = () => {
  if(!confirm("Are you sure you want to clear ALL attendance data? This cannot be undone.")) return;
  attendanceData = [];
  localStorage.removeItem("attendanceData");
  tbody.innerHTML = "";
  summary.innerHTML = "";
  alert("All attendance data cleared.");
};

/* ===================== Logout Buttons ===================== */

document.getElementById("logoutStudent").onclick = () => location.reload();
document.getElementById("logoutTeacher").onclick = () => location.reload();
