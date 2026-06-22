<script src="dashboard.js"></script>
async function loadAttendance() {
  const email = localStorage.getItem("userEmail");

  try {
    const res = await fetch(`http://localhost:5000/api/attendance/${email}`);
    const data = await res.json();

    console.log("Attendance:", data);

    displayAttendance(data);

  } catch (err) {
    console.error(err);
  }
}
function displayAttendance(data) {
  const container = document.getElementById("attendanceContainer");

  container.innerHTML = "";

  data.forEach(item => {
    const div = document.createElement("div");

    div.innerHTML = `
      <h3>${item.subject}</h3>
      <p>${item.percentage}%</p>
    `;

    container.appendChild(div);
  });
}