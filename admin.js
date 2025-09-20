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

let selectedQueueId = null;

// Tampilkan antrian di Admin
db.ref("antrian").on("value", snapshot => {
  const data = snapshot.val();
  const list = document.getElementById("queueList");
  list.innerHTML = "";

  if (data) {
    const entries = Object.entries(data).sort((a, b) => a[1].timestamp - b[1].timestamp);

    entries.forEach(([id, item], index) => {
      const div = document.createElement("div");
      div.className = "queue-item";
      div.innerHTML = `
        <div>
          <strong>Antrian #${index + 1}</strong><br>
          ${item.namaDriver} (${item.plat})<br>
          Barang: ${item.jenisBarang}<br>
          Status: ${item.status}<br>
          Dock: 
          <select id="dock-${id}">
            <option value="">- Pilih Dock -</option>
            <option value="Gudang Utama" ${item.dock === "Gudang Utama" ? "selected" : ""}>Gudang Utama</option>
            <option value="Gudang Telur" ${item.dock === "Gudang Telur" ? "selected" : ""}>Gudang Telur</option>
            <option value="Gudang Hanggar" ${item.dock === "Gudang Hanggar" ? "selected" : ""}>Gudang Hanggar</option>
          </select>
        </div>
        <div class="queue-actions">
          <button class="call-btn" onclick="callQueue('${id}')">📢 Panggil</button>
          <button class="done-btn" onclick="completeQueue('${id}')">✅ Selesai</button>
        </div>
      `;
      list.appendChild(div);
    });
  } else {
    list.innerHTML = "<p>Belum ada antrian.</p>";
  }
});

// === Popup Konfirmasi Selesai ===
function completeQueue(id) {
  selectedQueueId = id;
  document.getElementById("confirmModal").style.display = "flex";
}
document.getElementById("confirmYes").onclick = function() {
  if (selectedQueueId) {
    db.ref("antrian/" + selectedQueueId).update({ status: "Selesai" });
  }
  closeConfirmModal();
};
document.getElementById("confirmNo").onclick = closeConfirmModal;
function closeConfirmModal() {
  document.getElementById("confirmModal").style.display = "none";
  selectedQueueId = null;
}

// === Popup Konfirmasi Panggil ===
function callQueue(id) {
  selectedQueueId = id;
  document.getElementById("callModal").style.display = "flex";
}
document.getElementById("callYes").onclick = function() {
  if (selectedQueueId) {
    const dock = document.getElementById("dock-" + selectedQueueId).value;
    db.ref("antrian/" + selectedQueueId).update({
      status: "Sedang Bongkar",
      dock: dock
    });

    // Ambil data driver
    db.ref("antrian/" + selectedQueueId).once("value", snapshot => {
      const data = snapshot.val();
      if (data) {
        db.ref("antrian").once("value", allSnap => {
          const entries = Object.entries(allSnap.val() || {}).sort((a, b) => a[1].timestamp - b[1].timestamp);
          const queueNumber = entries.findIndex(([id]) => id === selectedQueueId) + 1;

          // Simpan panggilan ke Firebase
          db.ref("lastCall").set({
            queueNumber,
            namaDriver: data.namaDriver,
            plat: data.plat,
            dock: dock,
            timestamp: Date.now()
          });

          // Tampilkan di modal admin
          document.getElementById("callQueueNumber").innerText = "Antrian ke-" + queueNumber;
          document.getElementById("callDriverName").innerText = "Nama Driver: " + (data.namaDriver || "");
          document.getElementById("callDriverPlat").innerText = "No Plat: " + (data.plat || "");
          document.getElementById("callDock").innerText = "Dock: " + dock;
          document.getElementById("callVisualModal").style.display = "flex";

          // Panggilan suara 3 kali
          const message = `Antrian nomor ${queueNumber}. Atas nama ${data.namaDriver}. Dengan nomor kendaraan ${data.plat}. Silakan menuju ${dock}`;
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
              setTimeout(closeCallVisual, 1000);
            }
          }
          speakMessage();
        });
      }
    });
  }
  closeCallModal();
};
document.getElementById("callNo").onclick = closeCallModal;
function closeCallModal() {
  document.getElementById("callModal").style.display = "none";
  selectedQueueId = null;
}
function closeCallVisual() {
  document.getElementById("callVisualModal").style.display = "none";
}

// === Export CSV per tanggal ===
function exportToCSV() {
  const startDate = document.getElementById("startDate").value;
  const endDate = document.getElementById("endDate").value;

  db.ref("antrian").once("value", snapshot => {
    const data = snapshot.val();
    if (!data) return alert("Tidak ada data untuk diexport.");

    let csv = "Tanggal,Jam,Nama Driver,Plat,Jenis Barang,Status,Dock\n";
    Object.values(data).forEach(item => {
      const tgl = new Date(item.timestamp);
      const dateStr = tgl.toISOString().split("T")[0];
      const timeStr = tgl.toTimeString().split(" ")[0];

      if (
        (!startDate || dateStr >= startDate) &&
        (!endDate || dateStr <= endDate)
      ) {
        csv += `${dateStr},${timeStr},${item.namaDriver},${item.plat},${item.jenisBarang},${item.status},${item.dock}\n`;
      }
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `antrian-${Date.now()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  });
}
