// Konfigurasi Firebase
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  databaseURL: "YOUR_DB_URL",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MSG_ID",
  appId: "YOUR_APP_ID"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// Form input driver
document.getElementById("driverForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const namaDriver = document.getElementById("namaDriver").value.trim();
  const plat = document.getElementById("plat").value.trim();
  const jenisBarang = document.getElementById("jenisBarang").value.trim();

  if (!namaDriver || !plat || !jenisBarang) {
    alert("Semua field wajib diisi!");
    return;
  }

  const timestamp = Date.now();

 db.ref("antrian").push({
  namaDriver,
  plat,
  jenisBarang,
  status: "Menunggu",
  dock: "",
  estimasiJam: "",
  timestamp
});

