
function toProperCase(str) {
  return str.replace(/\w\S*/g, function(txt) {
    return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
  });
}

function saveReferral() {
  const name = document.getElementById("name").value.trim();
  const date = document.getElementById("date").value;
  const position = document.getElementById("position").value.trim();
  const status = document.getElementById("status").value.trim();

  if (!name || !date || !status || !position) {
    alert("Please fill out all fields.");
    return;
  }

  const referral = { date, position, status };
  localStorage.setItem(name.toLowerCase(), JSON.stringify(referral));
  updateDropdown();
  alert("Referral saved!");
  displayResult(toProperCase(name), referral);
}

function loadReferral() {
  const dropdown = document.getElementById("savedNames");
  const name = dropdown.value;

  if (!name) {
    alert("Select a name to load.");
    return;
  }

  const data = localStorage.getItem(name.toLowerCase());
  if (!data) {
    alert("No referral found for this name.");
    return;
  }

  const referral = JSON.parse(data);
  document.getElementById("name").value = toProperCase(name);
  document.getElementById("date").value = referral.date;
  document.getElementById("position").value = referral.position || '';
  document.getElementById("status").value = referral.status;
  displayResult(toProperCase(name), referral);
}

function updateStatus() {
  const name = document.getElementById("name").value.trim();
  const status = document.getElementById("status").value.trim();
  const key = name.toLowerCase();
  const data = localStorage.getItem(key);

  if (!data) {
    alert("No referral found. Use Save first.");
    return;
  }

  const referral = JSON.parse(data);
  referral.status = status;
  localStorage.setItem(key, JSON.stringify(referral));
  alert("Status updated!");
  displayResult(toProperCase(name), referral);
  updateDropdown();
}

function deleteReferral() {
  const name = document.getElementById("name").value.trim().toLowerCase();
  if (!localStorage.getItem(name)) {
    alert("No referral found to delete.");
    return;
  }

  if (confirm("Are you sure you want to delete " + toProperCase(name) + "?")) {
    localStorage.removeItem(name);
    alert("Referral deleted.");
    updateDropdown();
    clearFields();
  }
}

function clearFields() {
  document.getElementById("name").value = '';
  document.getElementById("date").value = '';
  document.getElementById("position").value = '';
  document.getElementById("status").value = '';
  document.getElementById("result").style.display = 'none';
  document.getElementById("result").innerHTML = '';
}

function displayResult(name, referral) {
  const resultBox = document.getElementById("result");
  resultBox.style.display = "block";
  resultBox.innerHTML = `
    <strong>Name:</strong> ${name}<br>
    <strong>Date Referred:</strong> ${referral.date}<br>
    <strong>Position:</strong> ${referral.position}<br>
    <strong>Status:</strong> ${referral.status}
  `;
}

function updateDropdown() {
  const dropdown = document.getElementById("savedNames");
  dropdown.innerHTML = "<option value=''>-- Select a candidate --</option>";
  Object.keys(localStorage).forEach(key => {
    const label = toProperCase(key);
    dropdown.innerHTML += `<option value="${key}">${label}</option>`;
  });
}

window.onload = updateDropdown;
