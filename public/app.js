const firebaseConfig = {
  apiKey: "AIzaSyC7T3ET_x6i4vP4wM3D9a404X8tm8UY-RU",
  authDomain: "scrolling-project.firebaseapp.com",
  projectId: "scrolling-project",
  storageBucket: "scrolling-project.firebasestorage.app",
  messagingSenderId: "467014039041",
  appId: "1:467014039041:web:60157cf89d85db8b493200"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const serverTimestamp = firebase.firestore.FieldValue.serverTimestamp;


const postsEl       = document.getElementById("posts");
const emptyMsgEl    = document.getElementById("empty-msg");
const frameLeftEl   = document.getElementById("frame-left");
const frameRightEl  = document.getElementById("frame-right");

const openModalBtn  = document.getElementById("open-modal-btn");
const modalOverlay  = document.getElementById("modal-overlay");
const messageInput  = document.getElementById("message-input");
const charCounter   = document.getElementById("char-counter");
const modalError    = document.getElementById("modal-error");
const submitBtn     = document.getElementById("submit-btn");
const cancelBtn     = document.getElementById("cancel-btn");


const COOKIE_NAME = "lastPostWindow";

function currentWindowStart(now = new Date()) {
  const start = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    17, 0, 0, 0
  );
  if (now < start) {
    start.setDate(start.getDate() - 1);
  }
  return start;
}

function currentWindowEnd(now = new Date()) {
  const end = currentWindowStart(now);
  end.setDate(end.getDate() + 1);
  return end;
}

function getCookie(name) {
  const match = document.cookie.match(
    new RegExp("(?:^|; )" + name + "=([^;]*)")
  );
  return match ? decodeURIComponent(match[1]) : null;
}

function setCookie(name, value, expiresDate) {
  document.cookie =
    name + "=" + encodeURIComponent(value) +
    "; expires=" + expiresDate.toUTCString() +
    "; path=/; SameSite=Lax";
}

function hasPostedThisWindow() {
  const cookieVal = getCookie(COOKIE_NAME);
  if (!cookieVal) return false;
  return Number(cookieVal) === currentWindowStart().getTime();
}

function markPostedThisWindow() {
  setCookie(
    COOKIE_NAME,
    String(currentWindowStart().getTime()),
    currentWindowEnd()
  );
}


function formatTimestamp(ts) {
  if (!ts || typeof ts.toDate !== "function") return "";
  const d = ts.toDate();

  const m = d.getMonth() + 1;
  const day = d.getDate();
  const yr = String(d.getFullYear()).slice(-2);

  let hr = d.getHours();
  const min = String(d.getMinutes()).padStart(2, "0");
  const ampm = hr >= 12 ? "pm" : "am";
  hr = hr % 12;
  if (hr === 0) hr = 12;

  return `${m}/${day}/${yr} ${hr}:${min}${ampm}`;
}

db.collection("posts")
  .orderBy("createdAt", "desc")
  .onSnapshot(
    (snapshot) => {
      postsEl.innerHTML = "";

      if (snapshot.empty) {
        if (emptyMsgEl) emptyMsgEl.hidden = false;
        return;
      }
      if (emptyMsgEl) emptyMsgEl.hidden = true;

      snapshot.forEach((doc) => {
        const data = doc.data();

        const article = document.createElement("article");
        article.className = "post";

        const timeEl = document.createElement("span");
        timeEl.className = "post-time";
        timeEl.textContent = formatTimestamp(data.createdAt);

        const msgEl = document.createElement("p");
        msgEl.className = "post-message";
        msgEl.textContent = data.message || "";

        article.appendChild(timeEl);
        article.appendChild(msgEl);
        postsEl.appendChild(article);
      });
    },
    (err) => {
      console.error("Failed to load posts:", err);
    }
  );


const renderedDecorationIds = new Set();

function buildDecorationEl(data) {
  const el = document.createElement("img");
  el.className = "decoration";
  el.src = `sprites/${data.type}-${data.spriteIndex}.png`;
  el.alt = "";
  el.style.left = data.xPercent + "%";
  el.style.top  = data.yPercent + "%";
  return el;
}

db.collection("decorations").onSnapshot(
  (snapshot) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type !== "added") return;
      if (renderedDecorationIds.has(change.doc.id)) return;

      const data = change.doc.data();
      const el = buildDecorationEl(data);

      if (data.side === "left") {
        frameLeftEl.appendChild(el);
      } else {
        frameRightEl.appendChild(el);
      }

      renderedDecorationIds.add(change.doc.id);
    });
  },
  (err) => {
    console.error("Failed to load decorations:", err);
  }
);


function openModal() {
  modalError.textContent = "";
  messageInput.value = "";
  updateCharCounter();
  modalOverlay.hidden = false;
  setTimeout(() => messageInput.focus(), 0);
}

function closeModal() {
  modalOverlay.hidden = true;
}

function updateCharCounter() {
  charCounter.textContent = `${messageInput.value.length} / 1000`;
}

openModalBtn.addEventListener("click", openModal);
cancelBtn.addEventListener("click", closeModal);

modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modalOverlay.hidden) closeModal();
});

messageInput.addEventListener("input", updateCharCounter);


function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomColor() {
  return "#" + Math.floor(Math.random() * 0xFFFFFF)
                   .toString(16)
                   .padStart(6, "0");
}

function generateDecorations(postId) {
  const count = randomInt(1, 10);
  const decorations = [];

  for (let i = 0; i < count; i++) {
    decorations.push({
      postId: postId,
      type: Math.random() < 0.5 ? "tree" : "stone",
      spriteIndex: randomInt(1, 3),
      color: randomColor(),
      side: Math.random() < 0.5 ? "left" : "right",
      xPercent: randomInt(0, 100),
      yPercent: randomInt(0, 100),
      createdAt: serverTimestamp()
    });
  }

  return decorations;
}


submitBtn.addEventListener("click", async () => {
  modalError.textContent = "";

  const message = messageInput.value.trim();
  if (message.length === 0) {
    modalError.textContent = "Message can't be empty.";
    return;
  }
  if (message.length > 1000) {
    modalError.textContent = "Message is too long (1000 chars max).";
    return;
  }

  if (hasPostedThisWindow()) {
    modalError.textContent =
      "That's great. But you've used up your posting abilities for a teeny bit. Come back after 5:00PM and you'll get another chance!";
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Posting...";

  try {
    const postRef = await db.collection("posts").add({
      message: message,
      createdAt: serverTimestamp()
    });

    const decorations = generateDecorations(postRef.id);
    const batch = db.batch();
    decorations.forEach((d) => {
      const docRef = db.collection("decorations").doc();
      batch.set(docRef, d);
    });
    await batch.commit();

    markPostedThisWindow();
    closeModal();
  } catch (err) {
    console.error("Failed to post:", err);
    modalError.textContent = "Something went wrong. Please try again.";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Post";
  }
});
