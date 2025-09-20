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

// Pantau panggilan terakhir
db.ref("lastCall").on("value", snapshot => {
  const callData = snapshot.val();
  if (callData) {
    document.getElementById("monitorQueueNumber").innerText = "Antrian ke-" + callData.queueNumber;
    document.getElementById("monitorDriverName").innerText = "Nama Driver: " + (callData.namaDriver || "");
    document.getElementById("monitorDriverPlat").innerText = "No Plat: " + (callData.plat || "");
    document.getElementById("monitorDock").innerText = "Dock: " + callData.dock;
    document.getElementById("monitorCallModal").style.display = "flex";

    // Panggilan suara 3 kali
    const message = `Antrian nomor ${callData.queueNumber}. Atas nama ${callData.namaDriver}. Dengan nomor kendaraan ${callData.plat}. Silakan menuju ${callData.dock}`;
    let repeatCount = 0;

    function speakMessage() {
      if (repeatCount < 3) {
        const utterance = new SpeechSynthesisUtterance(message);
        utterance.lang = "id-ID";
        utterance.onend = () => {
          repeatCount++;
          setTimeout(speakMessage, 1000);
        };
        speechSynthesis.speak(utterance);
      } else {
        setTimeout(() => {
          document.getElementById("monitorCallModal").style.display = "none";
        }, 1000);
      }
    }
    speakMessage();
  }
});
