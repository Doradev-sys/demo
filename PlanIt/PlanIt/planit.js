const cells = document.querySelectorAll(".cell");
const stored = document.getElementById("stored");
const sound = document.getElementById("reminderSound");

let taskColors = {};
let reminders = [];
let lastTask = "";

// Unlock audio after first user interaction
let soundUnlocked = false;
function unlockAudio() {
    if (!soundUnlocked) {
        sound.play().then(()=>sound.pause()).catch(()=>{});
        sound.currentTime = 0;
        soundUnlocked = true;
        console.log("Audio unlocked ✅");
    }
}
document.body.addEventListener("click", unlockAudio, { once: true });

// Generate random readable color
function generateColor(){
    const r = Math.floor(Math.random()*200+40);
    const g = Math.floor(Math.random()*200+40);
    const b = Math.floor(Math.random()*200+40);
    return `rgb(${r},${g},${b})`;
}

// Cell input handler
cells.forEach(cell => {
    cell.addEventListener("change", ()=>{
        unlockAudio();
        const text = cell.value.trim();
        if (!text) return;
        lastTask = text;
        if (!taskColors[text]) taskColors[text] = generateColor();
        cell.style.backgroundColor = taskColors[text];
    });
});

// Set reminder for last edited task
function setReminder(){
    const date = document.getElementById("remDate").value;
    const time = document.getElementById("remTime").value;

    if (!lastTask) { alert("Type a task in a table cell first."); return; }
    if (!date || !time) { alert("Select date and time."); return; }

    const dt = new Date(date + " " + time);
    if (dt < new Date()) { alert("Please select a future time."); return; }

    // Create reminder box
    const box = document.createElement("div");
    box.className = "reminderBox";
    box.style.backgroundColor = taskColors[lastTask];
    box.innerHTML = `${lastTask}<div class="remLine">${date} ${time}</div>`;
    stored.appendChild(box);

    // Schedule reminder
    reminders.push({ task: lastTask, datetime: dt, box: box, triggered: false });
    scheduleReminder(reminders[reminders.length - 1]);

    alert("Reminder saved!");
}

// Schedule sound 2 sec before alert
function scheduleReminder(rem) {
    const now = new Date();
    const diffSound = rem.datetime - now - 2000; // 2 sec before
    if(diffSound <= 0){
        // If less than 2 sec left, play immediately
        sound.play().catch(()=>console.log("Sound blocked"));
        setTimeout(()=>showAlert(rem), Math.max(0, rem.datetime - new Date()));
    } else {
        setTimeout(()=>{
            sound.play().catch(()=>console.log("Sound blocked"));
            setTimeout(()=>showAlert(rem), 2000);
        }, diffSound);
    }
}

// Show alert and cross out box
function showAlert(rem) {
    alert("🔔 Reminder: " + rem.task);
    rem.box.style.textDecoration = "line-through";
    rem.box.style.opacity = "0.6";
}

// Add buttons to existing list items
window.onload = function() {
    document.querySelectorAll("#myUL li").forEach(li => addButtons(li));
}

// Create new list item
function newElement() {
    const input = document.getElementById("myInput");
    const value = input.value.trim();
    if (!value) { alert("You must write something!"); return; }

    const li = document.createElement("li");
    li.textContent = value;

    addButtons(li);
    document.getElementById("myUL").appendChild(li);
    input.value = "";
}

// Function to add YES/NO/CLOSE buttons
function addButtons(li) {
    // CLOSE
    const closeBtn = document.createElement("span");
    closeBtn.className = "close";
    closeBtn.textContent = "×";
    closeBtn.onclick = () => li.remove();
    li.appendChild(closeBtn);


    // NO
    const noBtn = document.createElement("button");
    noBtn.className = "noBtn";
    noBtn.textContent = "NO";
    noBtn.onclick = () => {
        li.style.background = "#fa4335ff";
        li.style.color = "white";
    }
    li.appendChild(noBtn);
    // YES
    const yesBtn = document.createElement("button");
    yesBtn.className = "yesBtn";
    yesBtn.textContent = "YES";
    yesBtn.onclick = () => {
        li.style.background = "#4CAF50";
        li.style.color = "white";
        
    }
    li.appendChild(yesBtn);

    
}
